import React from "react"
import classNames from "classnames"
import { isNil } from "lodash"
import { CellProps } from "react-table"
import {
  AmountAndCurrency,
  CurrencyValue,
  formatCurrencyAmount,
  isAmountAndCurrency,
} from "utilities/currencyUtilities"
import { memoBy } from "utilities/memoBy"
import { FormatterOptions } from "utilities/standardFormatter"
import { Cell } from "./Cell"
import styles from "./CurrencyCell.module.scss"

type CurrencyCellProps<D extends object = {}> = CellProps<D, CurrencyValue | null> & {
  compact?: boolean
  formatterOptions?: FormatterOptions
  onChange?: (value: string) => string
  parseInput?: (input: string) => string | number | AmountAndCurrency
  parseValue?: (value: Maybe<CurrencyValue>) => string
  renderValue?: (parsedAmount: string) => React.ReactNode
}

export const CurrencyCell = memoBy(
  <D extends object = {}>({
    cell,
    renderValue = String,
    formatterOptions,
    compact = false,
    onChange,
    parseInput: customParseInput,
    parseValue: customParseValue,
    showSymbol = false,
    ...props
  }: CurrencyCellProps<D>) => {
    const { amount, currencyCode } = formatCurrencyAmount({
      options: {
        currency: "USD", // behaves as fallback currency
        ...formatterOptions,
      },
      showSymbol,
      value: cell.value,
    })

    const parsedAmount = amount ?? "NaN"
    const parsedCurrencyCode = isNil(amount) ? undefined : currencyCode

    const parseValue = isAmountAndCurrency(cell.value)
      ? (value: CurrencyValue | null) => (value as AmountAndCurrency)?.amount?.toString()
      : undefined

    const parseInput: (input: string) => CurrencyValue = isAmountAndCurrency(cell.value)
      ? (input) => ({ ...(cell.value as AmountAndCurrency), amount: input }) as CurrencyValue
      : Number

    return (
      <Cell {...props} cell={cell} justify="spaceBetween" wrap="nowrap">
        {cell.isEditing ? (
          <Cell.Input
            cell={cell}
            onChange={onChange}
            parseInput={customParseInput || parseInput}
            parseValue={customParseValue || parseValue}
          />
        ) : (
          <>
            {!showSymbol && (
              <span
                className={classNames(styles.code, { [styles.compact]: compact })}
                data-cy="currency-cell-currency"
              >
                {parsedCurrencyCode}
              </span>
            )}
            <span
              className={styles.value}
              data-cy="currency-cell-value"
              title={`${parsedCurrencyCode} ${parsedAmount}`}
            >
              {renderValue(parsedAmount)}
            </span>
          </>
        )}
      </Cell>
    )
  },
)
