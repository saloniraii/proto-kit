import { ColumnSort } from "@tanstack/react-table"
import { SortDirectionEnum, SortType } from "types"

/**
 * Converts the table sorting state to the expected format used by queries.
 */
export const getSortTypeFromColumnSort = (sorting: ColumnSort[]): SortType[] => {
  return sorting.map(({ id, desc }) => ({
    column: id,
    direction: desc ? SortDirectionEnum.Desc : SortDirectionEnum.Asc,
  }))
}
