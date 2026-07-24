import React from "react"
import { CellProps } from "react-table"
import { memoBy } from "utilities/memoBy"
import { Cell } from "./Cell"
import { formatTextValue } from "./TextCell.helpers"
import styles from "./TextCell.module.scss"

export type TextCellProps<D extends object = {}> = CellProps<D, Maybe<string>> & {
  formatValue?: (value: Maybe<string>) => string
  parseInput?: (value: string) => any
  parseValue?: (value: any | null) => string
}

export const TextCell = memoBy(
  <D extends object = {}>({
    cell,
    formatValue = (value) => formatTextValue(value),
    parseInput = (input) => (input === null ? "" : input),
    parseValue,
    ...props
  }: TextCellProps<D>) => {
    // The Cell component well return null if cell.value is null
    // This prevented formatValue from handling null values
    // Here I am overwriting the cell value passed to the Cell Component
    // If no formatValue is provided, the non-editing div component will not be rendered
    const displayValue = formatValue(cell.value)

    return (
      <Cell {...props} cell={{ ...cell, value: displayValue }}>
        {cell.isEditing ? (
          <Cell.Input cell={cell} parseInput={parseInput} parseValue={parseValue} />
        ) : (
          <div className={styles.value} title={displayValue}>
            {displayValue}
          </div>
        )}
      </Cell>
    )
  },
)
