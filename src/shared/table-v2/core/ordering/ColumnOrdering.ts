import { Column, RowData, Table, TableFeature } from "@tanstack/react-table"
import { insert, moveItem } from "utilities/arrayUtilities"
import { getColumnOrder } from "./getColumnOrder"

/** Extends @tanstack's ColumnOrdering API to provide additional methods */
export const ColumnOrdering: TableFeature<any> = {
  createTable: <TData extends RowData>(table: Table<TData>) => {
    table.moveColumn = (columnId, index) => {
      const columnOrder = getColumnOrder(table.getAllOrderedLeafColumns())
      const updatedColumnOrder = columnOrder.includes(columnId)
        ? moveItem(columnOrder, columnId, index)
        : insert(columnOrder, index, columnId)
      table.setColumnOrder(updatedColumnOrder)
    }

    table.moveColumnAfter = (columnId, afterColumnId) => {
      const columnOrder = getColumnOrder(table.getAllOrderedLeafColumns())
      const index = columnOrder.indexOf(afterColumnId)
      if (index !== -1) {
        table.moveColumn(columnId, index + 1)
      }
    }
  },

  createColumn: <TData extends RowData>(column: Column<TData, unknown>, table: Table<TData>) => {
    column.getCanReorder = () => {
      return (
        table.options.enableColumnReordering &&
        column.columnDef.enableReordering !== false &&
        !column.getIsPinned()
      )
    }
  },
}
