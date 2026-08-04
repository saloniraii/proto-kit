import { useEffect, useRef, useState } from "react"
import {
  getCoreRowModel,
  getExpandedRowModel,
  getFilteredRowModel,
  getGroupedRowModel,
  RowData,
  Table,
  TableOptions,
  useReactTable,
} from "@tanstack/react-table"
import { uniqueId } from "lodash"
import { SpiffTable } from "./SpiffTable"
import {
  Clipboard,
  ColumnFlexSizing,
  ColumnHighlighting,
  ColumnOrdering,
  Editing,
  Persistence,
  initializeTableStore,
} from "./core"
import { validateOptions } from "./validateOptions"

export function useTable<TData extends RowData>(
  options: Partial<TableOptions<TData>>,
): Table<TData> {
  const [columns, setColumns] = useState(options.columns || [])
  const prevOptionsColumns = useRef(options.columns)

  if (options.columns !== prevOptionsColumns.current) {
    prevOptionsColumns.current = options.columns
    setColumns(options.columns || [])
  }

  const defaultOptions: TableOptions<TData> = {
    _features: [
      SpiffTable,
      Clipboard,
      ColumnFlexSizing,
      ColumnHighlighting,
      ColumnOrdering,
      Editing,
      Persistence,
    ],
    columnResizeMode: "onEnd",
    columns: [],
    data: [],
    enableColumnEditing: false,
    enableColumnFilters: false,
    enableColumnHighlighting: false,
    enableColumnPinning: false,
    enableColumnReordering: false,
    enableColumnResizing: false,
    enableContextMenu: false,
    enableCopy: false,
    enableDividers: false,
    enableExpanding: false,
    enableFilters: false,
    enableFooter: false,
    enableGlobalFilter: false,
    enableGrouping: false,
    enableHiding: false,
    enableIndexColumn: false,
    enableInfiniteScrollPagination: false,
    enableMultiRemove: false,
    enableMultiRowSelection: false,
    enableMultiSort: false,
    enablePersistence: false,
    enableRowCheckboxSelection: false,
    enableRowPinning: false,
    enableRowSelection: false,
    enableSelection: false,
    enableSorting: false,
    enableSortingRemoval: false,
    enableSubRowSelection: false,
    estimateRowSize: 44,
    footerHeight: 44,
    getContextMenuOptions: (context) => context.defaultOptions,
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getGroupedRowModel: getGroupedRowModel(),
    getScrollElement: () => table.tableRef.current,
    headerHeight: 44,
    indexColumnSize: 54,
    onColumnsChange: setColumns,
    rowCheckboxColumnSize: 50,
    tableId: uniqueId("Table-"),
  }

  const resolvedOptions = resolveOptions({ ...defaultOptions, ...options, columns })

  const table = useReactTable(resolvedOptions)

  // load async table state if needed
  useEffect(() => table.loadState(), [table])

  // creates a new table store
  useEffect(() => {
    const destroy = initializeTableStore(table)
    return () => destroy()
  }, [table])

  const tableElement = table.tableRef.current

  useEffect(() => {
    if (!tableElement) return
    table.updateFlexSizing()
  }, [table, tableElement])

  return table
}

const DEBUG_LEVEL = import.meta.env.PUBLIC_TABLE_DEBUG_LEVEL

const resolveOptions = <TData extends RowData>(options: TableOptions<TData>) => {
  // debugging is only available in development mode: https://tanstack.com/table/latest/docs/api/core/table
  if (DEBUG_LEVEL) options[DEBUG_LEVEL] = true

  if (!options.enableFooter) options.footerHeight = 0
  if (!options.enableIndexColumn) options.indexColumnSize = 0
  if (!options.enableRowCheckboxSelection) options.rowCheckboxColumnSize = 0

  validateOptions(options)

  return options
}
