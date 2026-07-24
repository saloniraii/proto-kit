import React from "react"
import { remove } from "lodash"
import {
  Column,
  ColumnInstance,
  ColumnWithLooseAccessor,
  Hooks,
  IdType,
  Meta,
  Row,
} from "react-table"
import { ColumnHeader } from ".."
import { IndexCell } from "../components/cell/IndexCell"

export const INDEX_COLUMN_ID = "index"
export const INDEX_COLUMN_WIDTH = 40
export const INDEX_COLUMN: ColumnWithLooseAccessor<any> & { id: string } = {
  align: "center",
  Cell: IndexCell,
  disableContextMenu: true,
  disableEditing: true,
  disableFilters: true,
  disableFreeze: true,
  disableHiding: true,
  disableGlobalFilter: true,
  disableGroupBy: true,
  disableResizing: true,
  disableSortBy: true,
  enableRowSelection: true,
  Header: (props) => (
    <ColumnHeader disableTooltip {...props}>
      #
    </ColumnHeader>
  ),
  id: INDEX_COLUMN_ID,
  isIndex: true,
  pinned: true,
  width: INDEX_COLUMN_WIDTH,
}

export type UseIndexColumnColumnOptions = Partial<{
  isIndex: boolean
}>

export const useIndexColumn = <D extends object>(hooks: Hooks<D>) => {
  hooks.visibleColumns.push(visibleColumns)
  hooks.prepareRow.push(prepareRow)
}

useIndexColumn.pluginName = "useIndexColumn"

const visibleColumns = <D extends object>(allColumns: ColumnInstance<D>[]): Array<Column<D>> => {
  const [indexColumn] = remove(allColumns, { isIndex: true })

  return [indexColumn || { ...INDEX_COLUMN }, ...allColumns]
}

function prepareRow<D extends object>(row: Row<D>, { instance }: Meta<D>) {
  const { allColumns } = instance

  const indexColumn = allColumns.find((column) => column.isIndex)

  if (indexColumn) {
    const value = (row.original as Record<IdType<D>, any>)[indexColumn.id] ?? row.currentIndex + 1
    row.values[indexColumn.id] = value

    /**
     * This is a hack to make sure that the index column renders the value we just set above. The
     * library has already built `cell.render` in its own internal `prepareRow` and bound the previous
     * value to that function, which is `undefined` for the first render.
     *
     * See: https://github.com/TanStack/table/blob/v7/src/hooks/useTable.js#L427-L432
     */
    const cell = row.cells.find((cell) => cell.column.id === indexColumn.id)
    if (cell) {
      const originalRender = cell.render
      cell.render = (type, userProps = {}) => originalRender(type, { value, ...userProps })
      cell.value = value
    }
  }
}
