import React, { SyntheticEvent } from "react"
import { isFunction } from "lodash"
import { Row as ReactTableRow, TableBodyProps, TableInstance } from "react-table"
import { useAutoFocusCell, useTableRowVirtualizer } from "shared/table/plugins/useVirtualization"
import { InfiniteLoaderTrigger } from "utilities/InfiniteLoaderTrigger"
import { defaultRowHeight } from "../../plugins/useRowDensity"
import { useTableContext, useTableRef } from "../Table"
import { BodyWrapper } from "./BodyWrapper"
import { EmptyStateRowList } from "./EmptyStateRowList"
import { LoadingRow } from "./LoadingRow"
import { Row, RowProps } from "./Row"
import { getRowCount, getRowStyle } from "./bodyHelpers"
import styles from "./Body.module.scss"

type StaticBodyProps = { onLoadNext?: never }

type PaginatedBodyProps = {
  hasNext?: boolean
  /** Number of skeleton loader rows rendered on the first load. */
  initialLoadingRowCount?: number
  /** Load pages on init until user can scroll */
  onLoadNext: () => Promise<void> | void
  rowHeight: number
}

export type BodyProps<D extends object = {}> = TableBodyProps<D> &
  Pick<TableInstance<D>, "rows" | "prepareRow"> & {
    autoFocusCell?: [number, number]
    className?: string
    emptyRowCount?: number
    loading?: boolean
    /** Number of skeleton loader rows rendered while `loading`. */
    loadingRowCount?: number
    onRowPressed?: (row: ReactTableRow<D>, event: SyntheticEvent<HTMLElement>) => void
    rowClassName?: string | ((row: ReactTableRow<D>) => string)
    rowHeight?: number
    rowRenderer?: (props: RowProps<D> & { key: string }) => JSX.Element
    scrollToColumn?: number
    scrollToRow?: number
  } & (StaticBodyProps | PaginatedBodyProps)

export const Body = <D extends object = {}>(props: BodyProps<D>) => {
  const {
    autoFocusCell,
    className,
    instance,
    loadingRowCount = 5,
    emptyRowCount = loadingRowCount,
    loading,
    prepareRow,
    rowClassName,
    onRowPressed,
    role,
    rowHeight = defaultRowHeight,
    rowRenderer: RowRenderer = Row,
    rows,
    scrollToColumn,
    scrollToRow,
    style,
  } = props

  const columnVirtualizer = useTableContext().columnVirtualizer

  const rowCount = getRowCount(props)
  const isEmpty = rowCount === 0
  const tableRef = useTableRef()
  const rowVirtualizer = useTableRowVirtualizer(instance, tableRef, {
    emptyRowCount,
    rowCount,
    rowHeight,
  })
  const { scrollMargin } = rowVirtualizer.options

  useAutoFocusCell({ autoFocusCell, scrollToColumn, scrollToRow }, instance)

  const isInfiniteLoader = !!props.onLoadNext

  return (
    <BodyWrapper
      className={className}
      innerHeight={rowVirtualizer.getTotalSize()}
      innerWidth={columnVirtualizer?.getTotalSize()}
      role={role}
      style={style}
    >
      {isEmpty ? (
        <EmptyStateRowList
          headers={instance.visibleColumns}
          rowCount={emptyRowCount}
          rowHeight={rowHeight}
        />
      ) : (
        rowVirtualizer.getVirtualItems().map((virtualRow) => {
          const row = rows[virtualRow.index]
          const top = virtualRow.start - scrollMargin
          return row ? (
            <RowRenderer
              key={row.id}
              className={isFunction(rowClassName) ? rowClassName(row) : rowClassName}
              columnVirtualizer={columnVirtualizer}
              height={rowHeight}
              index={row.currentIndex}
              onPressed={onRowPressed}
              prepareRow={prepareRow}
              row={row}
              top={top}
            />
          ) : (
            <LoadingRow
              key={virtualRow.index}
              headers={instance.visibleColumns}
              index={virtualRow.index}
              style={getRowStyle({ height: rowHeight, top })}
            />
          )
        })
      )}
      {isInfiniteLoader && props.hasNext && (
        <InfiniteLoaderTrigger
          className={styles.infiniteLoaderTrigger}
          hasNext={props.hasNext}
          loading={loading}
          onLoadNext={props.onLoadNext}
          style={{ top: rows.length * rowHeight - (scrollMargin ?? 0) }}
        />
      )}
    </BodyWrapper>
  )
}
