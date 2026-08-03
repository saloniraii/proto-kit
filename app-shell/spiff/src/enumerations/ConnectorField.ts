import { enumTypes } from "enumerations/helpers"

const dataTypes = {
  BOOLEAN: "BOOLEAN",
  DOUBLE: "DOUBLE",
  INTEGER: "INTEGER",
  STRING: "STRING",
}

const formats = {
  CURRENCY: "CURRENCY",
  DATE: "DATE",
  DATETIME: "DATETIME",
  ENUMERATION: "ENUMERATION",
  NORMALIZED_PERCENT: "NORMALIZED_PERCENT",
  NUMBER: "NUMBER",
  PERCENT: "PERCENT",
  SKIP: "SKIP",
  TIME: "TIME",
} as const

type FormatKeys = keyof typeof formats
export type FormatValues = (typeof formats)[FormatKeys]

export const ConnectorField = {
  dataTypes: enumTypes(dataTypes),
  formats: enumTypes(formats),
}
