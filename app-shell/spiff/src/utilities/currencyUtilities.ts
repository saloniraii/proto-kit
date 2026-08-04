import { gql } from "@apollo/client"
import currencyCodeData from "currency-codes"
import { isEmpty, isNaN, isNil, toNumber } from "lodash"
import _find from "lodash/find"
import _omit from "lodash/omit"
import { client } from "./apollo"
import { FormatterOptions } from "./standardFormatter"

const currencyCodeRegex = /^-*([A-Z]{3})\s*(\w*)\s*/i
const currencyFormulaRegex = /currency\([-0-9,.]+,.*"([A-Z]{3})"\)/i
const digitOnlyRegex = /[^-0-9.]/gi

const currencySymbols: { [key: string]: string } = {
  AED: "د.إ",
  AMD: "֏",
  ARS: "Arg$",
  CHF: "₣", // https://en.wikipedia.org/wiki/Swiss_franc#cite_note-10
  COP: "Col$",
  CZK: "Kč",
  DKK: "kr",
  KES: "Ksh",
  NOK: "kr",
  PLN: "zł",
  SEK: "kr",
  SGD: "S$",
  THB: "฿",
}

/* eslint-disable camelcase */
export type AmountAndCurrency = {
  amount: number | string
  currencyCode?: Maybe<string>
  // This is necessary until all currency objects are delivered to the front-end with
  // this key camelcased
  currency_code?: string
}

export function isAmountAndCurrency(value: CurrencyValue | null): value is AmountAndCurrency {
  return (value as AmountAndCurrency)?.amount !== undefined
}

export type NullableAmountAndCurrency = {
  amount: number | string | null
  currencyCode?: string | null
  currency_code?: string | null
}

type ParsedAmountAndCurrency = {
  amount: number | null
  currencyCode: Maybe<string>
}

type FormattedAmountAndCurrency = {
  amount: string | undefined
  currencyCode: string | undefined
}

type CurrencyFormatterOptions = {
  currency?: string
  fractionDigits?: number
  precision?: number
}

export type CurrencyValue = number | string | AmountAndCurrency

export const getNumberAmount = (amount?: string | number) => {
  if (!amount && amount != 0) return null

  if (typeof amount === "number") return amount

  const digitsOnly = amount.replace(digitOnlyRegex, "")

  return digitsOnly ? Number.parseFloat(digitsOnly) : null
}

export const parseCurrencyCode = (value: string) => {
  const matchCurrencyFormula = value.match(currencyFormulaRegex)?.[1]?.toUpperCase()
  const currencyCodeMatches = value.match(currencyCodeRegex)

  const matchCurrencyCode = currencyCodeMatches?.[1]?.toUpperCase()
  const matchCurrencyCodePossibleAmount = currencyCodeMatches?.[2]?.toUpperCase()

  const possibleCurrencyCode =
    !isNaN(Number(matchCurrencyCodePossibleAmount)) || isEmpty(matchCurrencyCodePossibleAmount)
      ? matchCurrencyCode
      : undefined

  return matchCurrencyFormula || possibleCurrencyCode || null
}

export const parseAmountAndCurrencyCode = (
  value: Maybe<CurrencyValue>,
  currency?: Maybe<string>,
): ParsedAmountAndCurrency => {
  const currencyCode = currency && isPossibleCurrency(currency) ? currency : null

  if (typeof value === "number") {
    return {
      amount: value,
      currencyCode,
    }
  }

  if (typeof value == "string") {
    return {
      amount: getNumberAmount(value),
      currencyCode: parseCurrencyCode(value) || currencyCode,
    }
  }

  const maybeCurrencyCode = value?.currencyCode || value?.currency_code

  return {
    amount: getNumberAmount(value?.amount),
    currencyCode: isPossibleCurrency(maybeCurrencyCode) ? maybeCurrencyCode : currencyCode,
  }
}

/**
 * Format a currency amount and return the number with the currency symbol.
 */
export const formatCurrencyAmount = ({
  options,
  showSymbol = false,
  value,
}: {
  options?: FormatterOptions
  showSymbol?: boolean
  value?: CurrencyValue | null
}): FormattedAmountAndCurrency => {
  const { amount, currencyCode, options: formatterOptions } = createFormatterObject(value, options)
  const formatter = new Intl.NumberFormat([...navigator.languages], formatterOptions)

  const formattedAmount = formatter
    .formatToParts(amount ?? 0)
    .filter((part) => (showSymbol ? true : part.type !== "currency"))
    .map((part) => part.value)
    .join("")
    .trim()

  return {
    amount: isNil(amount) ? undefined : formattedAmount,
    currencyCode: currencyCode ?? undefined,
  }
}

/**
 * Format a currency amount and return the code and number separately.
 */
export const formatAmountAndCurrencyCode = (
  value?: CurrencyValue | null,
  options?: FormatterOptions,
): FormattedAmountAndCurrency => {
  const { amount, currencyCode, options: formatterOptions } = createFormatterObject(value, options)
  const formatter = new Intl.NumberFormat([...navigator.languages], formatterOptions)

  const formattedAmount = formatter
    .formatToParts(amount ?? 0)
    .filter((part) => part.type !== "currency")
    .map((part) => part.value)
    .join("")
    .trim()

  return {
    amount: isNil(amount) ? undefined : formattedAmount,
    currencyCode: currencyCode ?? undefined,
  }
}

export const isPossibleCurrency = (currency?: string) =>
  currency?.length === 3 && isNaN(toNumber(currency))

/**
 * Resolves currency and optional precision from a value (e.g. API cell value).
 * Supports both currencyCode and currency_code. Defaults to USD when missing or invalid.
 */
export const getCurrencyFormatterOptionsFromValue = (
  value: unknown,
  scale?: Maybe<number>,
): { currency: string; precision?: number } => {
  const obj = value as Record<string, unknown> | null | undefined
  const valueCurrency =
    value &&
    typeof value === "object" &&
    "amount" in value &&
    ("currencyCode" in value || "currency_code" in value)
      ? (obj?.currencyCode as string | undefined) ??
        // eslint-disable-next-line camelcase -- API returns snake_case
        (obj as { currency_code?: string } | null | undefined)?.currency_code
      : undefined
  const currency = valueCurrency && isPossibleCurrency(valueCurrency) ? valueCurrency : "USD"
  const precision = !isNil(scale) ? scale : undefined
  return { currency, ...(precision !== undefined && { precision }) }
}

// This helper creates an object that can be used for formatting purposes.
// It accepts a value (string, number or object) and optional options and
// returns a digits-only amount, currency code and options object that can be
// passed to `Intl.NumberFormat` with default values
// NOTE: you should probably use createMaybeCurrencyFormatter object unless you
// want to opt out of the default behavior where numbers with no currency codes
// are not formatted like a currency.
export const createCurrencyFormatterObject = (
  value: Maybe<CurrencyValue>,
  options: FormatterOptions & CurrencyFormatterOptions = {},
): {
  amount: number | null
  currencyCode: Maybe<string>
  options: FormatterOptions
} => {
  const { currency: _fallbackCurrency, fractionDigits, precision, ...rest } = options
  const { amount, currencyCode } = parseAmountAndCurrencyCode(
    value,
    options.currency ?? options.currencyCode,
  )

  const generalFractionDigits = fractionDigits ?? precision

  const cacheResult = client.readQuery({
    query: gql`
      query ROOT_QUERY {
        currentCompany {
          id
          displayCurrencyAsIso
        }
      }
    `,
  })

  const currencyDisplay =
    cacheResult && cacheResult.currentCompany?.displayCurrencyAsIso ? "code" : "symbol"

  return {
    amount,
    currencyCode,
    options: {
      currency: currencyCode || undefined,
      currencyDisplay,
      fractionDigits: generalFractionDigits,
      maximumFractionDigits: generalFractionDigits,
      minimumFractionDigits: generalFractionDigits,
      style: "currency",
      ...rest,
    },
  }
}

// This helper creates an object used to build a NumberFormatter. It expects a
// currency option, and will return an object for building a currency formatter
// if one is provided. Otherwise it will strip out all currency-related options
// and return an object for building a bare number formatter.
export const createFormatterObject = (value: Maybe<CurrencyValue>, options = {}) => {
  const currencyFormatterObj = createCurrencyFormatterObject(value, options)
  const isValidCurrency =
    !!currencyFormatterObj.currencyCode && currencyFormatterObj.currencyCode !== "NUM"

  if (isValidCurrency) {
    return currencyFormatterObj
  }
  const CURRENCY_KEYS = [
    "currencyCode",
    "options.currency",
    "options.currencyDisplay",
    "options.style",
  ]
  return _omit(currencyFormatterObj, CURRENCY_KEYS)
}

// This helper gets the currency symbol based on the currency passed to it.
// It defaults to `USD` and has backup methods for the browsers that do not
// support formatToParts.
export const getCurrencySymbol = (currencyCode?: string | null) => {
  const currency = currencyCode || "USD"
  const formatterOptions =
    currency === "NUM" || currency.length !== 3 ? {} : { currency, style: "currency" }

  const formatter = new Intl.NumberFormat([...navigator.languages], formatterOptions)

  // Uses the `formatToParts` method on `Intl.NumberFormat` to return the currency
  // symbol. It formats a 1 into currency ($1.00) and uses the `formatoParts` array
  // and returns the `value` key from currency type.
  // Fallback for IE and Safari is provided using the `format` method and
  // regex to find the currency symbol.
  const symbol = formatter.formatToParts
    ? _find(formatter.formatToParts(1), { type: "currency" })?.value || ""
    : formatter
        .format(1)
        .replace(/[0-9,.]/gi, "")
        .trim()

  // This ternary extends support to cover currency symbols listed in `currencySymbols`
  return symbol === currency ? currencySymbols[currency] || symbol : symbol
}

// This helper gets the currency name for the currency code passed to it.
// For example, "Euro" will be returned for the currency code "EUR"
// If no name is found for the provided currency code, `null` will be returned
export const getCurrencyNameByCode = (currencyCode: string): string | null => {
  const currencyData = currencyCodeData.data.find(({ code }) => code === currencyCode)
  return currencyData?.currency || null
}
