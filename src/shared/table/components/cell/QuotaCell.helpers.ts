import { numOption, pctOption } from "shared/hooks/useCurrencyCodeOptions"
import {
  NullableAmountAndCurrency,
  formatAmountAndCurrencyCode,
  AmountAndCurrency,
} from "utilities/currencyUtilities"
import { FormatterOptions } from "utilities/standardFormatter"

export const isCurrency = (value: NullableAmountAndCurrency) => {
  const currencyCode = value.currencyCode || value.currency_code
  const nonCurrencyValues = [pctOption.value, numOption.value]
  return currencyCode && !nonCurrencyValues.includes(currencyCode)
}

export const formatNonCurrency = (
  value: NullableAmountAndCurrency,
  formatterOptions: FormatterOptions,
) => {
  const { amount, currencyCode } = value
  const formatter = new Intl.NumberFormat([...navigator.languages], formatterOptions)

  const parsedAmount = amount ? parseFloat(amount.toString()) : 0
  const formattedAmount = formatter
    .formatToParts(parsedAmount)
    .filter((part) => part.type !== "currency")
    .map((part) => part.value)
    .join("")
    .trim()

  return { amount: formattedAmount, currencyCode: currencyCode || value.currency_code }
}

const formatQuotaOptions = {
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
}

export const formatQuota = (value: NullableAmountAndCurrency | null | undefined) => {
  if (value === null || value === undefined || value.amount === null || value.amount === undefined)
    return { amount: null, currencyCode: null }

  return isCurrency(value)
    ? formatAmountAndCurrencyCode(value as AmountAndCurrency, formatQuotaOptions)
    : formatNonCurrency(value, formatQuotaOptions)
}

export const parseValue = (value: NullableAmountAndCurrency | null) => {
  return (value as NullableAmountAndCurrency)?.amount?.toString() || ""
}
