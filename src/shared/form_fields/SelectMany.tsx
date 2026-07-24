import React, { useState, FC } from "react"
import classNames from "classnames"
import { Button } from "design_system/Button"
import { Fade } from "shared/animations/Fade"
import { ReactSelect } from "shared/form_fields/ReactSelect"
import { findOptionByValue } from "shared/form_fields/helpers"
import PlusCompactIcon from "shared/icons/basic/plus-compact.svg?react"
import TrashIcon from "shared/icons/basic/trash.svg?react"
import { useTranslation } from "src/i18n"
import { remove } from "utilities/arrayUtilities"

type SelectManyProps = {
  activeItemClass?: string
  addItemText?: string
  allowDuplicates?: boolean
  className?: string
  emptyValue?: any
  mode: ViewMode
  onAdd?: (emptyValue: any) => void
  onChange?: (values: any[]) => void
  onItemClick?: (value: any) => void
  onRemove?: (index: number) => void
  onSelect?: (value: any, index: number) => void
  options: { label: string; value: any }[]
  renderItem?: (props: {
    deleteButton: JSX.Element | null
    handleChange: (value: any, index: number) => void
    handleItemClick: (value: any) => void
    handleRemove: (index: any) => void
    index: number
    selector: JSX.Element
    value: any
  }) => JSX.Element
  values: any[]
}

/**
 * Multi-select but with many ReactSelect components instead of the `isMulti`
 * option. `onChange` is the simplest event handler, otherwise `onAdd`,
 * `onRemove`, and `onSelect` can be used.
 *
 * @param props.allowDuplicates - Values are unique by default and cannot be
 * reselected, setting this to true will allow selecting the same value more
 * than once.
 * @param props.renderItem - This is a function that will return the deleteButton, index,
 * selector and value props to the parent so they can be used to build a custom select many
 * interface that will be rendered for each row. This prop is optional and if ommitted
 * the default ReactSelect and delete button will be shown.
 */
export const SelectMany: FC<SelectManyProps> = ({
  activeItemClass = "",
  addItemText = "",
  allowDuplicates = false,
  className,
  emptyValue = null,
  mode = "edit",
  onAdd,
  onChange,
  onItemClick,
  onRemove,
  onSelect,
  options,
  renderItem,
  values,
}) => {
  const [activeValue, setActiveValue] = useState(null)
  const { t } = useTranslation("shared", { keyPrefix: "form_fields" })

  const handleAdd = () => {
    const newValues = [...values, emptyValue]

    onAdd?.(emptyValue)
    onChange?.(newValues)
  }

  const handleChange = (value: any, index: number) => {
    const newValues = [...values]
    newValues[index] = value

    onSelect?.(value, index)
    onChange?.(newValues)
  }

  const handleItemClick = (value: any) => {
    onItemClick?.(value)
    setActiveValue(value)
  }

  const handleRemove = (index: number) => {
    let newValues = [...values]
    newValues = remove(newValues, index)

    onRemove?.(index)
    onChange?.(newValues)
  }

  return (
    <div className={classNames("select-many", className, mode)}>
      <ul className="select-many-rows">
        {values.map((value, index) => {
          // Remove options that have already been selected if duplicates are not allowed
          const filteredOptions = allowDuplicates
            ? options
            : options.filter((option) => value === option.value || !values.includes(option.value))
          const optionValue = findOptionByValue(options, value)
          const isActive = value === activeValue

          const selector =
            mode === "edit" ? (
              <ReactSelect
                className="form-select"
                onChange={(e) => handleChange(e.target.value, index)}
                options={filteredOptions}
                placeholder={t("Select...")}
                value={optionValue}
              />
            ) : (
              <button
                className="select-many-show"
                onClick={() => handleItemClick(value)}
                type="button"
              >
                <span className={classNames("name", { [activeItemClass]: isActive })}>
                  {optionValue?.[0].label}
                </span>
              </button>
            )

          const deleteButton =
            mode === "edit" ? (
              <Fade transitionDuration={300} transitionLeave={false}>
                <button
                  key="delete"
                  className="remove"
                  onClick={() => handleRemove(index)}
                  type="button"
                >
                  <TrashIcon color="grey400" />
                </button>
              </Fade>
            ) : null

          return (
            <li key={JSON.stringify({ value, index })} className="select-many-row">
              {renderItem ? (
                renderItem({
                  value,
                  index,
                  selector,
                  deleteButton,
                  handleRemove,
                  handleChange,
                  handleItemClick,
                })
              ) : (
                <div className="select-many-card">
                  {selector}
                  {deleteButton}
                </div>
              )}
            </li>
          )
        })}
      </ul>
      <Fade transitionDuration={300} transitionLeave={false}>
        {mode === "edit" && (
          <Button
            key="add"
            className="add-item"
            onClick={handleAdd}
            priority="tertiary"
            trailingIcon={PlusCompactIcon}
            type="button"
          >
            {addItemText}
          </Button>
        )}
      </Fade>
    </div>
  )
}
