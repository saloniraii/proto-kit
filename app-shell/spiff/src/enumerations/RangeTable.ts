// The ID column is included so the correct row can be updated
const ID_COLUMN = { key: "id", displayKey: "id" }
const NAME_COLUMN = { key: "name", displayKey: "Name" } as const
const LOWER_BOUND_COLUMN = { key: "lowerBound", displayKey: "Lower Bound" }
const UPPER_BOUND_COLUMN = { key: "upperBound", displayKey: "Upper Bound" }
export const REQUIRED_COLUMNS = [ID_COLUMN, NAME_COLUMN, LOWER_BOUND_COLUMN, UPPER_BOUND_COLUMN]
export const REQUIRED_HEADERS = REQUIRED_COLUMNS.map((col) => col.displayKey)
export const REQUIRED_VALUE = NAME_COLUMN.displayKey
export const HIDDEN_COLUMN_INDEXES = [0]
export const UNEDITABLE_COL_INDEXES = [1, 2, 3]

export const RangeTable = {
  ID_COLUMN,
  NAME_COLUMN,
  LOWER_BOUND_COLUMN,
  UPPER_BOUND_COLUMN,
  HIDDEN_COLUMN_INDEXES,
  UNEDITABLE_COL_INDEXES,
  REQUIRED_COLUMNS,
  REQUIRED_HEADERS,
  REQUIRED_VALUE,
}
