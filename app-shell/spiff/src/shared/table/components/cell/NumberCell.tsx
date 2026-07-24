import React from "react"
import { set } from "lodash"
import { CellProps } from "react-table"
import { AmountAndCurrency } from "utilities/currencyUtilities"
import { memoBy } from "utilities/memoBy"
import { Cell } from "./Cell"
import { extractNumber } from "./NumberCell.helpers"

export type Value = Maybe<number | AmountAndCurrency>

type NumberCellProps<D extends object, Value> = CellProps<D, Value> & {
  formatValue?: (value: number | null) => string
  parseInput?: (value: string) => number | string | null
  parseValue?: (value: number | null) => string
}

export const NumberCell = memoBy(
  <D extends object = {}, V extends Value = number>({
    cell,
    formatValue = (value) => (value === null ? "" : String(value)),
    parseInput = (input) => (input === "" ? null : Number(input)),
    parseValue = (value) => (value === null ? "" : String(value)),
    value,
    ...props
  }: NumberCellProps<D, V>) => {
    const formattedValue = formatValue(extractNumber(cell.value))

    return (
      <Cell {...props} cell={cell}>
        {cell.isEditing ? (
          <Cell.Input
            cell={cell}
            parseInput={(input) =>
              // For some reason TS can't infer the return type here
              (cell.value && typeof cell.value === "object"
                ? set(cell.value, "amount", parseInput(input))
                : parseInput(input)) as V
            }
            parseValue={(value) => parseValue(extractNumber(value))}
            type="number"
          />
        ) : (
          <div title={formattedValue}>{formattedValue}</div>
        )}
      </Cell>
    )
  },
)
