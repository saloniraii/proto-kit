import _find from "lodash/find"
import { conformToMask } from "react-text-mask"
import createNumberMask from "text-mask-addons/dist/createNumberMask"
import { Formats } from "enumerations/externalFields"
import { getCurrencySymbol } from "utilities/currencyUtilities"

export const getMask = (format: string, currencyCode?: string, precision?: Maybe<number>) => {
  const prefix = getCurrencySymbol(currencyCode)

  switch (format) {
    case Formats.CURRENCY:
      return createNumberMask({ prefix, allowDecimal: true, allowNegative: true })
    case Formats.NORMALIZED_PERCENT:
      return createNumberMask({
        prefix: "",
        suffix: "%",
        allowDecimal: true,
        allowNegative: true,
        decimalLimit: 8,
      })
    case Formats.CURRENCY_V2:
      return createNumberMask({
        prefix: "",
        allowDecimal: true,
        allowNegative: true,
        decimalLimit: precision || 2,
      })
    default:
      return false
  }
}

export const maskValue = (value: string | number, format: string, precision?: Maybe<number>) => {
  if (value === "$" || !value) return ""
  const mask = getMask(format, undefined, precision)

  if (mask) {
    return conformToMask(value.toString(), mask).conformedValue
  }
  return value
}

export const unmaskValue = (value: string, format: Maybe<string>, currencyCode?: string) => {
  const prefix = getCurrencySymbol(currencyCode)

  switch (format) {
    case Formats.CURRENCY:
      return value.replace(prefix, "").replace(/[,]/g, "")
    case Formats.CURRENCY_V2:
      return value.replace(/[,]/g, "")
    case Formats.NORMALIZED_PERCENT:
      return value.replace(/%/g, "").replace(/[,]/g, "")
    case Formats.PERCENT:
      return Number(value.replace(/%/g, "").replace(/[,]/g, "")) / 100
    default:
      return value
  }
}
