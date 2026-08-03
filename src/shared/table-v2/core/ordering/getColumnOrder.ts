import { Column, RowData } from "@tanstack/react-table"

export const getColumnOrder = <TData extends RowData>(columns: Column<TData>[]) => {
  // omit columns that cannot be reordered
  return columns.filter((column) => column.getCanReorder()).map((column) => column.id)
}
