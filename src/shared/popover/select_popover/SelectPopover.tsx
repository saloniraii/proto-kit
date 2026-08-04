import React, { ReactNode, useEffect, useState } from "react"
import classNames from "classnames"
import { Close } from "design_system/lib/popover"
import { EllipsisText } from "shared/ellipsis_text/EllipsisText"
import { ToggleSlider } from "shared/form_fields/ToggleSlider"
import { SelectOption } from "shared/form_fields/types"
import ChevronBottomIcon from "shared/icons/arrows/chevron-bottom.svg?react"
import { Popover } from "shared/popover/Popover"
import { useFilterKeyboardNav } from "./SelectPopover.hooks"
import styles from "./SelectPopover.module.scss"

type SelectPopoverProps<TOption extends SelectOption = SelectOption> = {
  allLabel: string
  noOptionsText: string
  onSelect: (selectedId: ID | null) => void
  onToggle?: React.Dispatch<React.SetStateAction<boolean>>
  options: TOption[]
  renderOption?: (option: TOption) => ReactNode
  search?: Maybe<string>
  searchPlaceholder: string
  selectedOptionValue?: Maybe<ID>
  toggleState?: boolean
  toggleText?: Maybe<string>
}

export const SelectPopover = <TOption extends SelectOption = SelectOption>({
  allLabel,
  noOptionsText,
  onSelect,
  options,
  renderOption,
  searchPlaceholder,
  selectedOptionValue,
  onToggle,
  toggleState = false,
  toggleText,
}: SelectPopoverProps<TOption>) => {
  const [search, setSearch] = useState("")

  const filteredOptions = search.length
    ? options.filter((option) => String(option.label).toLowerCase().includes(search.toLowerCase()))
    : options

  const { highlightedIndex, onSearchKeyDown, resetHighlight, setOptionRef } = useFilterKeyboardNav(
    filteredOptions.length,
  )

  const selectedOption = options.find(({ value }) => value === selectedOptionValue)
  const selectedLabel: string = selectedOption?.label ?? allLabel

  // This resets the filter to all plans if the selected plan
  // is archived and then show archived is toggled off
  useEffect(() => {
    if (!selectedOption) {
      onSelect(null)
    }
  }, [onSelect, selectedOption])

  return (
    <Popover
      align="end"
      ariaLabel={selectedLabel}
      menuClassName={styles.selectPopoverMenu}
      onClose={() => {
        setSearch("")
        resetHighlight()
      }}
      side="bottom"
      theme="light"
      triggerClassName={styles.selectPopoverTrigger}
      triggerContent={
        <>
          <span className={styles.selectPopoverTriggerLabel}>{selectedLabel}</span>
          <ChevronBottomIcon color="grey500" />
        </>
      }
    >
      <div className={styles.selectPopoverSearch}>
        <input
          autoFocus
          className={styles.selectPopoverSearchInput}
          onChange={(e) => {
            setSearch(e.target.value)
            resetHighlight()
          }}
          onKeyDown={onSearchKeyDown}
          placeholder={searchPlaceholder}
          type="text"
          value={search}
        />
      </div>
      <div className={styles.selectPopoverList} data-cy="select-popover-options">
        {filteredOptions.map((option, index) => (
          <Close key={String(option.value ?? "blank")} asChild>
            <button
              className={classNames(styles.selectPopoverOption, {
                [styles.selectPopoverOptionHighlighted]: index === highlightedIndex,
                [styles.selectPopoverOptionSelected]: option.value === selectedOptionValue,
              })}
              data-cy="select-popover-option"
              onClick={() => onSelect(option.value ?? null)}
              ref={setOptionRef(index)}
              type="button"
            >
              {renderOption ? renderOption(option) : <EllipsisText>{option.label}</EllipsisText>}
            </button>
          </Close>
        ))}
        {filteredOptions.length === 0 && (
          <div className={styles.selectPopoverEmpty}>{noOptionsText}</div>
        )}
      </div>
      {onToggle && (
        <div className={styles.selectPopoverFooter} data-cy="select-popover-toggle">
          <span className={styles.selectPopoverFooterLabel}>{toggleText}</span>
          <ToggleSlider
            height={20}
            isChecked={toggleState}
            onToggleChange={() => onToggle((prev) => !prev)}
            toggleChangeTimeout={0}
            width={36}
          />
        </div>
      )}
    </Popover>
  )
}
