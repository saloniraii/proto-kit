import { Column, RowData, Table, TableFeature } from "@tanstack/react-table"

export const ColumnHighlighting: TableFeature<any> = {
  createColumn: <TData extends RowData>(column: Column<TData>, table: Table<TData>) => {
    column.getCanHighlight = () => {
      return table.options.enableColumnHighlighting && column.columnDef.enableHighlighting !== false
    }
  },
}
