import { createRef } from "react"
import { Cell, Column, Row, RowData, Table, TableFeature, memo } from "@tanstack/react-table"
import { compact, partition, takeRightWhile, takeWhile } from "lodash"
import { getMemoOptions } from "./core"

export const SpiffTable: TableFeature<any> = {
  createTable: <TData extends RowData>(table: Table<TData>): void => {
    table.id = table.options.tableId

    table.tableRef = createRef<HTMLDivElement>()

    table.getCell = (id) => {
      const [rowId, columnId] = id.split("_")
      const row = table.getRowModel().rowsById[rowId]
      const cellsByColumnId = row?._getAllCellsByColumnId()
      return cellsByColumnId?.[columnId]
    }

    table.getCellByIndex = (index) => {
      const [rowIndex, columnIndex] = index
      const row = table.getRowModel().rows[rowIndex]
      return row?.getVisibleCells()[columnIndex]
    }

    table.getFooterTotalSize = memo(
      () => [table.getFooterGroups()],
      (footerGroups) => footerGroups.length * table.options.footerHeight,
      getMemoOptions(table.options, "debugTable", "getFooterTotalSize"),
    )

    table.getHeaderTotalSize = memo(
      () => [table.getHeaderGroups()],
      (headerGroups) => headerGroups.length * table.options.headerHeight,
      getMemoOptions(table.options, "debugTable", "getHeaderTotalSize"),
    )

    table.getAllOrderedLeafColumns = memo(
      () => [
        table.getCenterLeafColumns(),
        table.getState().columnOrder,
        table.getState().columnPinning,
      ],
      (centerColumns, columnOrder, columnPinning) => {
        const leftColumns = compact(columnPinning.left?.map(table.getColumn))
        const rightColumns = compact(columnPinning.right?.map(table.getColumn))

        // place columns that are not in `state.columnOrder` at the end
        const [ordered, tail] = partition(centerColumns, (column) => column.id in columnOrder)

        return [
          ...leftColumns,
          ...ordered.sort((a, b) => columnOrder.indexOf(a.id) - columnOrder.indexOf(b.id)),
          ...tail,
          ...rightColumns,
        ]
      },
      getMemoOptions(table.options, "debugColumns", "getAllOrderedLeafColumns"),
    )

    table.setColumns = (updater) => table.options.onColumnsChange?.(updater)
  },

  createColumn: <TData extends RowData>(column: Column<TData>, table: Table<TData>): void => {
    column.getColumnsAfter = memo(
      () => [table.getAllOrderedLeafColumns()],
      (allColumns) => {
        return takeRightWhile(allColumns, ({ id }) => id !== column.id)
      },
      getMemoOptions(table.options, "debugColumns", "getColumnsAfter"),
    )

    column.getColumnsBefore = memo(
      () => [table.getAllOrderedLeafColumns()],
      (allColumns) => {
        return takeWhile(allColumns, ({ id }) => id !== column.id)
      },
      getMemoOptions(table.options, "debugColumns", "getColumnsBefore"),
    )

    column.getIsSelected = () => {
      return table.options.meta?.selectedColumnId === column.id
    }

    column.getLabel = () => {
      const { header, label } = column.columnDef
      if (label) return typeof label === "function" ? label(column, table) : label
      return typeof header === "string" ? header : column.id
    }
  },

  createCell: <TData extends RowData>(
    cell: Cell<TData, unknown>,
    column: Column<TData>,
    row: Row<TData>,
  ): void => {
    cell.getIndex = () => [row.index, column.getIndex()]
  },
}
