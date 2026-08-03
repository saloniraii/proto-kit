import { ColumnState } from "ag-grid-community"
import { isNil } from "lodash"
import { ColumnFilterType } from "shared/tables/ag-grid/types"

export type ColumnSortDetails = {
  sort: "asc" | "desc"
  sortIndex: Maybe<number>
}

/**
 * Converts column filter type to ag-grid filter values.
 * @param type - boolean | "date" | "number" | "set" | "text
 */
export const columnFilterType = (type: ColumnFilterType): boolean | string => {
  if (typeof type === "boolean") return type
  switch (type) {
    case "date":
      return "agDateColumnFilter"
    case "number":
      return "agNumberColumnFilter"
    case "set":
      return "agSetColumnFilter"
    case "text":
      return "agTextColumnFilter"
    default:
      return false
  }
}

export const getSortMap = (columns: Array<ColumnState>) => {
  return columns.reduce<Record<string, ColumnSortDetails>>((sortMap, column) => {
    if (!isNil(column.sort)) {
      return { ...sortMap, [column.colId]: { sort: column.sort, sortIndex: column.sortIndex } }
    }

    return sortMap
  }, {})
}
