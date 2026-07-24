import { isObject } from "lodash"
import moment from "moment-timezone"
import { ColumnFormatEnum, DataFormatEnum, Statement } from "types"
import {
  createFormatterObject,
  CurrencyValue,
  getCurrencySymbol,
} from "utilities/currencyUtilities"

export type FormatterOptions = Intl.NumberFormatOptions & {
  amount?: number
  currencyCode?: Maybe<string>
  fractionDigits?: number
  precision?: Maybe<number>
}

export const coerceNumber = (number: string): number => {
  return Number.parseFloat(
    // allow numbers, +-, . and e- (scientific notation)
    typeof number == "string" ? number.replace(/([^\d.+-][^(?!<=e)(+\-)])/g, "") : number,
  )
}

export const formatValueByType = (
  value: any,
  format?: ColumnFormatEnum | DataFormatEnum | null,
  options?: FormatterOptions,
) => {
  if (value === null || value === undefined || value === "") return ""
  const valueAsString = `${getValue(value)}`

  switch (format) {
    case DataFormatEnum.Currency:
      return standardCurrency(value, options)
    case DataFormatEnum.NormalizedPercent:
      return standardNormalizedPercent(coerceNumber(valueAsString), options?.precision)
    case DataFormatEnum.Percent:
      return standardPercent(coerceNumber(valueAsString), options?.precision)
    case DataFormatEnum.Date:
      return standardDate(valueAsString)
    case DataFormatEnum.Datetime:
      return standardDateTime(value)
    case ColumnFormatEnum.Number:
    case DataFormatEnum.Integer:
      return standardNumber(value, options?.precision)
    case DataFormatEnum.String:
      return valueAsString
    default:
      return value
  }
}

export const formatUnknownValue = (
  value: any,
  dataFormat: DataFormatEnum | null,
  opts?: FormatterOptions,
) => {
  // Currency values
  let options = opts
  let result = value
  if (typeof value === "object" && value !== null) {
    // shim until keys aren't camelcased like graphql
    dataFormat = dataFormat || DataFormatEnum.Currency
    options = { ...opts, currency: value.currency_code }
    result = value.amount
  }

  // Boolean values
  if (typeof value === "boolean") {
    result = value.toString()
  }

  // Format
  return formatValueByType(result, dataFormat, options)
}

export const standardBooleanOnOff = (boolean: boolean | null) => (boolean ? "On" : "Off")

export const standardBooleanYesNo = (boolean: boolean | null) => (boolean ? "Yes" : "No")

export const standardCurrency = (value: Maybe<CurrencyValue>, options?: FormatterOptions) => {
  const { amount, options: formatterOptions } = createFormatterObject(value ?? 0, options)
  if (formatterOptions?.currency === "NUM")
    return standardNumber(amount ?? 0, formatterOptions?.fractionDigits)

  const formatter = new Intl.NumberFormat([...navigator.languages], formatterOptions)

  const { currency, currencyDisplay } = formatter.resolvedOptions()
  const codeFormatted = formatter.format(amount || 0)
  if (currencyDisplay === "symbol") {
    const symbol = getCurrencySymbol(currency)
    const regex = new RegExp(`${currency}\\s*`, "i")
    return codeFormatted.replace(regex, symbol)
  }
  return codeFormatted
}

export const selectCurrencyFromStatement = (statement: Statement) => {
  return (
    statement?.user?.preferredCurrencyCode ||
    statement?.currencyCode ||
    statement?.user?.company?.corporateCurrencyCode
  )
}

export const standardDate = (date?: string | Date | null) => {
  if (!date) return ""

  // The date format is now getting saved on the actual Overwrite model as "date(\"2020-01-01\")" as of this comment rather than
  // just "2020-01-01" because the AST was getting parsed as a subtraction formula. This strips the value of the formula text.
  const parsedDate = typeof date === "string" ? date?.replace('date("', "").replace('")', "") : date

  if (!parsedDate || !moment(parsedDate).isValid()) return ""

  // Moment's month method is zero based, so May is 4 here instead of 5
  const isMay = moment(parsedDate).month() === 4

  // We use this check to remove the `.` since May wouldn't be abbreviated
  return moment(parsedDate).format(`DD MMM${isMay ? "" : "."} YYYY`)
}

export const standardDateRange = (startDate: string, endDate: string) =>
  `${standardDate(startDate)} - ${standardDate(endDate)}`

export const standardDateTime = (
  date: string | number | Date | null,
  format = "DD MMM YYYY, h:mm A",
) => moment(date).format(format)

export const standardDateTimeWithCompanyZoneOffset = (
  date: string | number | Date | null,
  targetZone: string,
) => {
  const momentObject = moment(date).tz(targetZone)
  const [companyOffset, _] = momentObject.format("Z").split(":")
  const companyZone = momentObject.format("z")
  const formattedString = momentObject.format("D MMMM YYYY @ h:mm A")
  return `${formattedString} GMT${companyOffset} (${companyZone})`
}

export const standardNumber = (number: string | number, precision?: Maybe<number>) => {
  return toFixed(coerceNumber(String(number)), precision ?? 2)
}

export const standardPercent = (number: string | number, precision?: Maybe<number>) => {
  return `${standardNumber(toPercentage(coerceNumber(String(number))), precision ?? 2)}%`
}

export const standardNormalizedPercent = (number: string | number, precision?: Maybe<number>) => {
  return `${standardNumber(String(coerceNumber(String(number))), precision ?? 2)}%`
}

export const standardPresence = (value: null | string) => {
  if (value == null || value === "") return "(None)"

  return value
}

export const standardTablePresence = ({
  value,
  zeroIsEmpty = true,
}: {
  value: any
  zeroIsEmpty?: boolean
}) => {
  if (value == null || (value === 0 && zeroIsEmpty)) {
    return "-"
  }

  return value
}

export const standardTime = (time: string) => moment(time).format("MM/DD/YYYY - hh:mm")

// private

/**
 * a more precise toFixed rounder, it uses Euler's number
 * because Javascript handles it more predictably than floating multiplication / divison
 * so we get more accurate results
 * https://stackoverflow.com/questions/10015027/javascript-tofixed-not-rounding/43998255#43998255
 */

export const toFixed = (num: number | string, precision: number) => {
  const exponenciated = Math.round(Number(`${toDecimalNotation(num)}e${precision}`))
  const divided = Number(`${exponenciated}e${-precision}`)

  return Number(divided).toFixed(precision)
}

/** Convert scientific notation to decimal notation */
export const toDecimalNotation = (num: number | string) => {
  return `${num}`.replace(/(-?)(\d*)\.?(\d*)e([+-]\d+)/, (_, sign, n1, n2, exponent) => {
    return exponent < 0
      ? `${sign}0.${Array(1 - exponent - n1.length).join("0")}${n1}${n2}`
      : `${sign}${n1}${n2}${Array(exponent - n2.length + 1).join("0")}`
  })
}

/** Convert scientific notation or decimal number to percentage */
export const toPercentage = (num: number | string) => {
  if (!String(num).includes("e")) return Number(num) * 100
  return Number(
    `${num}`.replace(
      /(.*)e([+-]\d+)/,
      (_, number, exponent) => `${number}e${Number(exponent) + 2}`,
    ),
  )
}

export const getValue = (value: Object | string) => {
  if (isObject(value) && "amount" in value) return value.amount
  return value
}
