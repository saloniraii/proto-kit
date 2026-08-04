import { compact } from "lodash"
import {
  standardCurrency,
  standardDate,
  standardPercent,
  standardNumber,
  standardTime,
} from "utilities/standardFormatter"

export const columnFormatter = (column: any) => {
  const { format, scale } = column

  switch (format) {
    case "CURRENCY":
      return currencyFormatter
    case "DATE":
      return dateFormatter
    case "DATETIME":
      return dateTimeFormatter
    case "NORMALIZED_PERCENT":
      return normalizedPercentFormatter(scale)
    case "NUMBER":
      return numberFormatter(scale)
    case "PERCENT":
      return percentFormatter(scale)
    default:
      return stringFormatter
  }
}

const dateFormatter = (value: Maybe<string>) => {
  if (value === null || value === undefined) {
    return "-"
  }
  return standardDate(value)
}

const dateTimeFormatter = (value: Maybe<string>) => {
  if (value === null || value === undefined) {
    return "-"
  }
  return standardTime(value)
}

const currencyFormatter = (value: Maybe<string>) => {
  if (value === null || value === undefined) {
    return "-"
  }
  return standardCurrency(value)
}

const normalizedPercentFormatter = (scale: any) => (value: Maybe<number>) => {
  if (value === null || value === undefined) {
    return "-"
  }
  return standardPercent(value / 100.0, scale)
}

const numberFormatter = (scale: any) => (value: Maybe<number>) => {
  if (value === null || value === undefined) {
    return "-"
  }

  return standardNumber(value, scale)
}

const percentFormatter = (scale: any) => (value: Maybe<number>) => {
  if (value === null || value === undefined) {
    return "-"
  }
  return standardPercent(value, scale)
}

const stringFormatter = (value: any) => {
  if (typeof value === "object") {
    return "-"
  }

  if (value === true) {
    return "Yes"
  }

  if (value === false) {
    return "No"
  }

  if (Array.isArray(value)) {
    return compact(value).join(", ")
  }

  return value
}
