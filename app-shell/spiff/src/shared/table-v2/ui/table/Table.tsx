import React, { useEffect } from "react"
import { RowData, Table as TableInstance, TableOptions } from "@tanstack/react-table"
import classNames from "classnames"
import { useTable } from "shared/table-v2"
import {
  getLeftColumnRange,
  getRightColumnRange,
  getVirtualOffset,
  getVirtualRange,
  useKeyboardEventManager,
  usePointerEventManager,
  useSelection,
  useTableStores,
  useVirtualization,
} from "shared/table-v2/core"
import { TableCanvas } from "../canvas"
import { ContextMenu } from "../context_menu"
import { DragDropContext, DragDropManager } from "../dnd"
import { IndexColumn } from "../index_column"
import { RowCheckboxColumn } from "../row_checkbox_column"
import { EmptyState } from "./EmptyState"
import { InfiniteScroll } from "./InfiniteScroll"
import { LoadingBar } from "./LoadingBar"
import { TableInstanceProvider, useTableInstance } from "./TableInstanceContext"
import { TableSlice } from "./TableSlice"
import styles from "./Table.module.scss"

type TableProps<TData extends RowData> = Partial<TableOptions<TData>> &
  TableUIProps & {
    /** Called with the table instance once it is created. */
    onTableReady?: (table: TableInstance<TData>) => void
  }

export const Table = <TData extends RowData>({
  className,
  emptyStateText,
  loading,
  onTableReady,
  selectAllStateOverride,
  ...options
}: TableProps<TData>) => {
  const table = useTable(options)
  const store = useTableStores((state) => state.stores[table.id])

  useEffect(() => {
    onTableReady?.(table)
  }, [onTableReady, table])

  /**
   * Wait until store is initialized and persistence state is loaded.
   */
  if (!store || !table.getIsStateLoaded()) {
    return null
  }

  return (
    <TableInstanceProvider value={table}>
      <TableUI
        className={className}
        emptyStateText={emptyStateText}
        loading={loading}
        selectAllStateOverride={selectAllStateOverride}
      />
    </TableInstanceProvider>
  )
}

type TableUIProps = {
  className?: string
  emptyStateText?: string
  loading?: boolean
  selectAllStateOverride?: "all" | "some" | "none"
}

const TableUI = ({ className, emptyStateText, loading, selectAllStateOverride }: TableUIProps) => {
  const table = useTableInstance()

  const { indexColumnSize, onRowPressed, rowCheckboxColumnSize } = table.options

  const rowCount = table.getRowCount()
  const isEmpty = !rowCount

  const { getScrollElement } = table.options

  const { columnVirtualizer, getRectForIndex, rowVirtualizer, scrollToIndex } =
    useVirtualization(table)

  const { beginDrag, endDrag, extend, navigate, restoreFocus, updateDrag } = useSelection(table, {
    scrollToIndex,
  })

  const { onKeyDown } = useKeyboardEventManager(table, { extend, navigate, restoreFocus })
  usePointerEventManager(table, { beginDrag, endDrag, updateDrag })

  const [paddingLeft, paddingRight] = getVirtualOffset(
    columnVirtualizer.getVirtualItems(),
    columnVirtualizer.getTotalSize(),
  )

  const visibleColumnIds = table
    .getVisibleLeafColumns()
    .map((col) => col.id)
    .join()

  const columnSizing = table.getState().columnSizing

  useEffect(() => {
    table.updateFlexSizing()
  }, [table, visibleColumnIds, columnSizing])

  // reset scrollTop when data is empty
  useEffect(() => {
    if (isEmpty) {
      const scrollElement = getScrollElement()
      if (scrollElement) scrollElement.scrollTop = 0
    }
  }, [getScrollElement, isEmpty])

  return (
    <DragDropContext>
      <div
        className={classNames(
          styles.table,
          getScrollElement() === table.tableRef.current && styles.scrollable,
          table.options.enableDividers && styles.dividers,
          isEmpty && styles.empty,
          className,
        )}
        data-cy="table"
        onKeyDown={onKeyDown}
        ref={table.tableRef}
        role="grid"
        style={{
          "--body-height": !isEmpty
            ? `${rowVirtualizer.getTotalSize()}px`
            : "calc(var(--table-height) - var(--footer-height) - var(--header-height))",
          "--body-width": `${columnVirtualizer.getTotalSize()}px`,
          "--footer-height": `${table.getFooterTotalSize()}px`,
          "--header-height": `${table.getHeaderTotalSize()}px`,
          "--index-column-size": `${indexColumnSize}px`,
          "--row-checkbox-column-size": `${rowCheckboxColumnSize}px`,
          "--table-height": `${getScrollElement()?.clientHeight}px`,
          "--table-width": `${getScrollElement()?.clientWidth}px`,
          scrollPaddingBottom: table.getFooterTotalSize(),
          scrollPaddingLeft: table.getLeftTotalSize() + rowCheckboxColumnSize + indexColumnSize,
          scrollPaddingRight: table.getRightTotalSize(),
        }}
        tabIndex={-1}
      >
        <TableCanvas
          cachedColumns={columnVirtualizer.measurementsCache}
          cachedRows={rowVirtualizer.measurementsCache}
          enableFooter={table.options.enableFooter}
          enableIndexColumn={table.options.enableIndexColumn}
          enableRowCheckboxSelection={table.options.enableRowCheckboxSelection}
          pinnedLeftCount={table.getLeftVisibleLeafColumns().length}
          pinnedRightCount={table.getRightVisibleLeafColumns().length}
          rowCount={rowCount}
        />

        {loading ? <LoadingBar /> : isEmpty && <EmptyState text={emptyStateText} />}

        {table.options.enableRowCheckboxSelection && (
          <RowCheckboxColumn
            enableFooter={table.options.enableFooter}
            enableSubRowSelection={table.options.enableSubRowSelection ?? true}
            height={rowVirtualizer.getTotalSize()}
            isAllRowsSelected={
              selectAllStateOverride !== undefined
                ? selectAllStateOverride === "all"
                : table.getIsAllRowsSelected()
            }
            isSomeRowsSelected={
              selectAllStateOverride !== undefined
                ? selectAllStateOverride === "some"
                : table.getIsSomeRowsSelected()
            }
            onToggleAllRowsSelected={
              table.options.getToggleAllRowsSelectedHandler
                ? table.options.getToggleAllRowsSelectedHandler(table)
                : table.getToggleAllRowsSelectedHandler()
            }
            rowSelectionOptions={table.options.rowSelectionOptions}
            rows={table.getRowModel().rows}
            virtualRows={rowVirtualizer.getVirtualItems()}
          />
        )}

        {table.options.enableIndexColumn && (
          <IndexColumn
            enableContextMenu={table.options.enableContextMenu}
            enableFooter={table.options.enableFooter}
            enableRowIndexSelection={!table.options.enableRowCheckboxSelection}
            getColumnsAfter={table.getAllOrderedLeafColumns}
            height={rowVirtualizer.getTotalSize()}
            rowCount={rowCount}
            rows={table.getRowModel().rows}
            setColumnVisibility={table.setColumnVisibility}
            virtualRows={rowVirtualizer.getVirtualItems()}
          />
        )}

        {/** Left */}
        <TableSlice
          enableColumnEditing={table.options.enableColumnEditing}
          enableColumnHighlighting={table.options.enableColumnHighlighting}
          enableContextMenu={table.options.enableContextMenu}
          enableFooter={table.options.enableFooter}
          enableSelection={table.options.enableSelection}
          footerGroups={table.getFooterGroups()}
          getRectForIndex={getRectForIndex}
          headerGroups={table.getHeaderGroups()}
          height={rowVirtualizer.getTotalSize()}
          isPinned="left"
          isResizingColumn={table.getState().columnSizingInfo.isResizingColumn}
          measureColumn={columnVirtualizer.measureElement}
          measureRow={rowVirtualizer.measureElement}
          onRowPressed={onRowPressed}
          rows={table.getRowModel().rows}
          setColumnVisibility={table.setColumnVisibility}
          virtualRows={rowVirtualizer.getVirtualItems()}
          {...getLeftColumnRange(table)}
        />

        {/** Center */}
        <TableSlice
          enableColumnEditing={table.options.enableColumnEditing}
          enableColumnHighlighting={table.options.enableColumnHighlighting}
          enableContextMenu={table.options.enableContextMenu}
          enableFooter={table.options.enableFooter}
          enableSelection={table.options.enableSelection}
          footerGroups={table.getFooterGroups()}
          getRectForIndex={getRectForIndex}
          headerGroups={table.getHeaderGroups()}
          height={rowVirtualizer.getTotalSize()}
          isResizingColumn={table.getState().columnSizingInfo.isResizingColumn}
          measureColumn={columnVirtualizer.measureElement}
          measureRow={rowVirtualizer.measureElement}
          onRowPressed={onRowPressed}
          paddingLeft={paddingLeft - table.getLeftTotalSize()}
          paddingRight={paddingRight - table.getRightTotalSize()}
          rows={table.getRowModel().rows}
          setColumnVisibility={table.setColumnVisibility}
          virtualRows={rowVirtualizer.getVirtualItems()}
          {...getVirtualRange(columnVirtualizer.getVirtualItems())}
        />

        {/** Right */}
        <TableSlice
          enableColumnEditing={table.options.enableColumnEditing}
          enableColumnHighlighting={table.options.enableColumnHighlighting}
          enableContextMenu={table.options.enableContextMenu}
          enableFooter={table.options.enableFooter}
          enableSelection={table.options.enableSelection}
          footerGroups={table.getFooterGroups()}
          getRectForIndex={getRectForIndex}
          headerGroups={table.getHeaderGroups()}
          height={rowVirtualizer.getTotalSize()}
          isPinned="right"
          isResizingColumn={table.getState().columnSizingInfo.isResizingColumn}
          measureColumn={columnVirtualizer.measureElement}
          measureRow={rowVirtualizer.measureElement}
          onRowPressed={onRowPressed}
          rows={table.getRowModel().rows}
          setColumnVisibility={table.setColumnVisibility}
          virtualRows={rowVirtualizer.getVirtualItems()}
          {...getRightColumnRange(table)}
        />

        {table.options.enableInfiniteScrollPagination && <InfiniteScroll loading={loading} />}

        {table.options.enableColumnReordering && (
          <DragDropManager
            allColumns={table.getAllOrderedLeafColumns()}
            moveColumn={table.moveColumn}
          />
        )}

        {table.options.enableContextMenu && <ContextMenu />}
      </div>
    </DragDropContext>
  )
}
