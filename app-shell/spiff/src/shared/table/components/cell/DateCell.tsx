import React, { HTMLAttributes, useEffect, useMemo, useState } from "react"
import classnames from "classnames"
import moment from "moment"
import { CellProps } from "react-table"
import { DatePicker } from "shared/form_fields/date_picker/DatePicker"
import { memoBy } from "utilities/memoBy"
import { standardDate, standardDateTime } from "utilities/standardFormatter"
import { Cell } from "./Cell"
import { handleChange, handleKeyDown, handleSubmit } from "./DateCell.helpers"
import styles from "./DateCell.module.scss"

type DateCellProps<D extends object = {}> = CellProps<D, string | null> & {
  className?: string
  formatDisplay?: (value: string | null) => string
  includeTime?: boolean
  maxDate?: Date | null
  minDate?: Date | null
  parseInput?: (value: string | null) => any
}

type DatePickerInputProps = HTMLAttributes<HTMLInputElement>

const DatePickerInput = React.forwardRef<HTMLInputElement, DatePickerInputProps>(
  ({ className, ...props }, ref) => {
    return <input className={classnames(styles.input, className)} ref={ref} {...props} />
  },
)

export const DateCell = memoBy(
  <D extends object = {}>({
    cell,
    className,
    includeTime,
    formatDisplay,
    parseInput,
    placeholderValue = "",
    minDate,
    maxDate,
    ...props
  }: DateCellProps<D>) => {
    const [value, setValue] = useState(cell.value)

    /**
     * Update the state value when cell.value changes. Otherwise it can get stale
     * if the props change
     */
    useEffect(() => {
      setValue(cell.value)
    }, [cell.value])

    // The Cell component well return null if cell.value is null
    // This prevented placeholderValue from handling null values
    // Here I am overwriting the cell value passed to the Cell Component
    // If no placeholderValue is provided, the DatePicker/Time components will not be rendered
    const defaultFormatter = includeTime ? standardDateTime : standardDate
    const formatter = formatDisplay || defaultFormatter
    const displayValue = cell.value ? formatter(cell.value) : placeholderValue

    const momentValue = useMemo(() => moment(displayValue), [displayValue])

    const { onValueChange, onCancelEditing, focus } = cell

    return (
      <Cell cell={{ ...cell, value: displayValue }} {...props}>
        {cell.editMode === "normal" ? (
          <DatePicker
            autoFocus
            customInput={<DatePickerInput {...cell.getAlignmentProps?.()} />}
            dateFormat={includeTime ? "dd MMM yyyy h:mm a" : "dd MMM yyyy"}
            maxDate={maxDate}
            minDate={minDate}
            onCalendarClose={() => handleSubmit({ onValueChange, parseInput, value })}
            onChange={(e) => handleChange({ value: e.value, setValue })}
            onKeyDown={(e) => handleKeyDown({ onCancelEditing, focus, e })}
            selected={momentValue.isValid() ? momentValue : null}
            showTimeInput={includeTime}
            wrapperClassName={classnames(styles.wrapper, className)}
          />
        ) : cell.editMode === "quick" ? (
          <Cell.Input cell={cell} className={className} parseInput={parseInput} />
        ) : cell.value ? (
          <time dateTime={cell.value}>{displayValue}</time>
        ) : (
          <div>{displayValue}</div>
        )}
      </Cell>
    )
  },
)
