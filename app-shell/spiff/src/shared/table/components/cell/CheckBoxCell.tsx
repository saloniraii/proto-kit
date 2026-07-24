import React, { ChangeEvent, KeyboardEvent, useEffect, useRef, useState } from "react"
import { Cell as CellType } from "react-table"
import { Checkbox } from "shared/form_fields/checkbox/Checkbox"
import { memoBy } from "utilities/memoBy"
import { Cell } from "./Cell"
import styles from "./BooleanCell.module.scss"

type CheckBoxCellProps<D extends object = {}> = {
  autoFocus?: boolean
  cell: CellType<D>
  /** Optionally react to changes */
  onChange?: (checked: boolean) => void
  parseInput?: (value: boolean) => any
  parseValue?: (value: any) => boolean
  submitOnChange?: boolean
  /**
   * Control the input's tabIndex. Set it to `0` to make it a tab stop
   * @default -1
   */
  tabIndex?: number
}

const DEFAULT_PARSE_VALUE = (value: any) => Boolean(value)

export const CheckBoxCell = memoBy(
  <D extends object = {}>({
    cell,
    autoFocus = false,
    onChange,
    parseInput,
    parseValue = DEFAULT_PARSE_VALUE,
    submitOnChange = true,
    tabIndex = -1, // Let the cell element be the only tab stop
    ...props
  }: CheckBoxCellProps<D>) => {
    const [checked, setChecked] = useState(parseValue(cell.value))

    useEffect(() => {
      setChecked(parseValue(cell.value))
    }, [cell.value, parseValue])

    /**
     * Indicate whether or not the component is unmounting due to cell.onValueChange
     * being fired on "Enter"/"Escape" press. In these cases we don't want to fire another save on blur.
     */
    const unmounting = useRef(false)

    const handleSubmit = (value = checked) => {
      cell.onValueChange(parseInput ? parseInput(value) : value)
    }

    const handleCancel = () => {
      cell.onCancelEditing()
    }

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Escape" || e.key === "Enter") {
        e.key === "Escape" ? handleCancel() : handleSubmit()
        unmounting.current = true
        cell.focus?.()
      }
    }

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
      const parsedValue = parseValue(e.target.checked)
      setChecked(parsedValue)
      if (submitOnChange) handleSubmit(parsedValue)
      onChange?.(parsedValue)
    }

    return (
      <Cell {...props} cell={cell}>
        <div className={styles.checkbox}>
          <Checkbox
            autoFocus={autoFocus}
            checked={checked}
            facadeClassName={styles.checkbox}
            inputClassName={styles.checkboxInput}
            mode="edit"
            onBlur={() => !unmounting.current && handleSubmit()}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            tabIndex={tabIndex}
            theme="purple"
          />
        </div>
      </Cell>
    )
  },
)
