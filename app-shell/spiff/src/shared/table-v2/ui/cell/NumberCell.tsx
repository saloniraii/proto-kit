import React from "react"
import { CellContext, RowData } from "@tanstack/react-table"
import { isNil, toNumber } from "lodash"
import { AmountAndCurrency } from "utilities/currencyUtilities"
import styles from "./NumberCell.module.scss"

export type Value = Maybe<number | AmountAndCurrency>
type NumberCellProps<TData extends RowData> = CellContext<TData, Value> & NumberCellValueProps

export const NumberCell = <TData extends RowData>({ format, getValue }: NumberCellProps<TData>) => (
  <NumberCellValue format={format} value={getValue()} />
)

type NumberCellValueProps = {
  format?: (value: number) => string
}

const NumberCellValue = ({ format = String, value }: NumberCellValueProps & { value: Value }) => {
  if (isNil(value)) return null

  const formattedValue = format(extractNumber(value))

  return (
    <span className={styles.numberCell} title={formattedValue}>
      {formattedValue}
    </span>
  )
}
const extractNumber = (value: number | AmountAndCurrency) =>
  typeof value === "object" ? toNumber(value.amount) : value

NumberCell.Value = NumberCellValue
