import React from "react"
import { CellProps } from "react-table"
import { NullableAmountAndCurrency } from "utilities/currencyUtilities"
import { Cell } from "./Cell"
import { formatQuota, parseValue } from "./QuotaCell.helpers"
import styles from "./CurrencyCell.module.scss"

type CurrencyCellProps<D extends object = {}> = CellProps<D, NullableAmountAndCurrency> & {
  defaultCurrency?: string
}

// memoby has specific list of dep it checks
export const QuotaCell = <D extends object = {}>({
  cell,
  defaultCurrency = "USD",
  ...props
}: CurrencyCellProps<D>) => {
  const { amount, currencyCode } = formatQuota(cell.value)

  const parseInput: (input: string) => NullableAmountAndCurrency = (input) => {
    const isEmpty = input === ""
    return {
      ...cell.value,
      currency_code: isEmpty ? null : cell.value.currency_code || defaultCurrency,
      amount: isEmpty ? null : parseFloat(input),
    }
  }

  return (
    <Cell {...props} cell={cell} justify="spaceBetween" wrap="nowrap">
      {cell.isEditing ? (
        <Cell.Input cell={cell} parseInput={parseInput} parseValue={parseValue} type="number" />
      ) : (
        <>
          <span className={styles.code}>{currencyCode}</span>
          <span className={styles.value} title={`${currencyCode} ${amount}`}>
            {amount}
          </span>
        </>
      )}
    </Cell>
  )
}
