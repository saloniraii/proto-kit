import { SortingRule } from "react-table"
import { SortDirectionEnum, SortType } from "types"

export const convertSortToSortBy = <D extends object = {}>(sort: SortType[]): SortingRule<D>[] => {
  return sort.map(({ column, direction }) => ({
    id: column,
    desc: direction === SortDirectionEnum.Desc,
  }))
}

export const convertSortByToSort = (sortBy: SortingRule<any>[]) => {
  return sortBy.map(({ id, desc }) => ({
    column: id,
    direction: desc ? SortDirectionEnum.Desc : SortDirectionEnum.Asc,
  }))
}

export const convertSelectedRowIdsToArray = (selectedRowIds: Record<string, boolean>) => {
  return Object.keys(selectedRowIds)
    .filter((id) => selectedRowIds[id])
    .map((id) => id)
}
