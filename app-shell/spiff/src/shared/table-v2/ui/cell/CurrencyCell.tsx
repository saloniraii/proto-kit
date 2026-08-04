import React from "react"
import { CellContext, RowData } from "@tanstack/react-table"
import classNames from "classnames"
import { isNil } from "lodash"
import { CurrencyValue, formatAmountAndCurrencyCode } from "utilities/currencyUtilities"
import { FormatterOptions } from "utilities/standardFormatter"
import styles from "./CurrencyCell.module.scss"

export type Value = Maybe<CurrencyValue>
type CurrencyCellProps<TData extends RowData> = CellContext<TData, Value> & CurrencyCellValueProps

export const CurrencyCell = <TData extends RowData>({
  column,
  compact,
  formatterOptions,
  getValue,
  row,
}: CurrencyCellProps<TData>) => {
  const rowData = row.original
  // use the currency code from this row as default if available
  const defaultCurrencyCode =
    rowData && typeof rowData === "object" && "currencyCode" in rowData && rowData.currencyCode
      ? String(rowData.currencyCode)
      : undefined

  return (
    <CurrencyCellValue
      compact={compact}
      formatterOptions={{ currencyCode: defaultCurrencyCode, ...formatterOptions }}
      textOverflow={column.columnDef.textOverflow}
      value={getValue()}
    />
  )
}

type CurrencyCellValueProps = {
  compact?: boolean
  formatterOptions?: FormatterOptions
  textOverflow?: "clip" | "ellipsis"
}

export const CurrencyCellValue = ({
  compact,
  formatterOptions,
  textOverflow,
  value,
}: CurrencyCellValueProps & { value: Value }) => {
  if (isNil(value)) return null

  const formattedValue = formatAmountAndCurrencyCode(value, {
    currencyCode: "USD", // fallback
    ...formatterOptions,
  })

  const amount = value !== null ? formattedValue.amount ?? "NaN" : null
  const currencyCode = isNil(formattedValue.amount) ? undefined : formattedValue.currencyCode

  return (
    <div
      className={classNames(styles.currencyCell, textOverflow, compact && styles.compact)}
      title={`${currencyCode} ${amount}`}
    >
      <span className={styles.code} data-cy="currency-cell-currency">
        {currencyCode}
      </span>

      <span className={textOverflow} data-cy="currency-cell-value">
        {amount}
      </span>
    </div>
  )
}

CurrencyCell.Value = CurrencyCellValue
