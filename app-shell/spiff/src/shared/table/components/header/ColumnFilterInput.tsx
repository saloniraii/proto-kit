import React, { useRef, useState } from "react"
import { ColumnInstance, Filters } from "react-table"
import * as Popover from "design_system/lib/popover"
import FilterIcon from "shared/icons/shopping/filter.svg?react"
import { useTranslation } from "src/i18n"
import { StopEventPropagationWrapper } from "utilities/StopEventPropagationWrapper"
import styles from "./ColumnFilterInput.module.scss"

type ColumnFilterInputProps<D extends object = {}> = {
  column: ColumnInstance<D>
  onClose: () => void
  onFilterChange: (updater: Filters<{}> | ((filters: Filters<{}>) => Filters<{}>)) => void
}

export const ColumnFilterInput = <D extends object = {}>({
  onFilterChange,
  onClose,
  column,
}: ColumnFilterInputProps<D>) => {
  const { t: tCommon } = useTranslation("common")
  const [value, setValue] = useState<string>(column.filterValue || "")
  const inputRef = useRef<HTMLInputElement>(null)
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setValue(event.target.value)
  }

  const handleSubmit = () => {
    onFilterChange([{ id: column.id, value }])
    onClose()
  }

  return (
    <Popover.Root open>
      <StopEventPropagationWrapper>
        <Popover.Anchor style={{ bottom: 0, left: -24, position: "absolute", width: "100%" }} />
        <Popover.Content
          align="start"
          className={styles.filterCard}
          data-cy="column-filter-input"
          id="column-filter"
          onOpenAutoFocus={() =>
            // We don't like having the setTimeout here,
            // but it's the only way we've found to get the autofocus on the input working
            setTimeout(() => {
              inputRef?.current?.focus()
            }, 0)
          }
          onPointerDownOutside={onClose}
          side="bottom"
        >
          <FilterIcon color="grey400" size="small" />
          <form className={styles.form} onSubmit={handleSubmit}>
            <input
              className={styles.filterInput}
              onChange={handleChange}
              placeholder="Enter Value"
              ref={inputRef}
              type="input"
              value={value}
            />
            <button
              className={styles.applyButton}
              data-cy="column-filter-apply-button"
              type="submit"
            >
              {tCommon("Apply")}
            </button>
          </form>
        </Popover.Content>
      </StopEventPropagationWrapper>
    </Popover.Root>
  )
}
