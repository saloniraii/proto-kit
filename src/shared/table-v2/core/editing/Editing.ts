import { Cell, Column, Row, RowData, Table, TableFeature } from "@tanstack/react-table"
import { getTableStore } from "../store"

export const Editing: TableFeature<any> = {
  createColumn: <TData extends RowData>(column: Column<TData>, table: Table<TData>) => {
    column.getCanEdit = () => {
      return table.options.enableColumnEditing && column.columnDef.enableEditing !== false
    }
  },

  createCell: <TData extends RowData, TValue>(
    cell: Cell<TData, TValue>,
    _column: Column<TData>,
    _row: Row<TData>,
    table: Table<TData>,
  ) => {
    cell.getIsEditing = () => {
      const editingState = getTableStore(table.id, "editing")?.getState()
      return editingState?.cellEditingIds.has(cell.id) ?? false
    }
  },
}
