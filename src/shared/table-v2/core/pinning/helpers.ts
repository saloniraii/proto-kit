import { RowData, Table } from "@tanstack/react-table"

export const getLeftColumnRange = <TData extends RowData>(table: Table<TData>) => {
  return { startIndex: 0, endIndex: table.getLeftVisibleLeafColumns().length }
}

export const getRightColumnRange = <TData extends RowData>(table: Table<TData>) => {
  const totalColumnCount = table.getVisibleLeafColumns().length
  const rightColumnCount = table.getRightVisibleLeafColumns().length
  return { startIndex: totalColumnCount - rightColumnCount, endIndex: totalColumnCount }
}
