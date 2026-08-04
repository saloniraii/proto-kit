// The ID column is included so the correct row can be updated
const ID_COLUMN = { key: "id", displayKey: "id" }
const LOOKUP_VALUE_COLUMN = { key: "lookupValue", displayKey: "Lookup Value" } as const
export const REQUIRED_COLUMNS = [ID_COLUMN, LOOKUP_VALUE_COLUMN]
export const REQUIRED_HEADERS = REQUIRED_COLUMNS.map((col) => col.displayKey)
export const HIDDEN_COLUMN_INDEXES = [0]
export const UNEDITABLE_COL_INDEXES = [1]
export const REQUIRED_VALUE = LOOKUP_VALUE_COLUMN.displayKey

export const LookupTable = {
  ID_COLUMN,
  LOOKUP_VALUE_COLUMN,
  HIDDEN_COLUMN_INDEXES,
  UNEDITABLE_COL_INDEXES,
  REQUIRED_COLUMNS,
  REQUIRED_HEADERS,
  REQUIRED_VALUE,
}
