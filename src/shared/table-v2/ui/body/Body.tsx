import React, { MouseEvent, SyntheticEvent } from "react"
import { RowData, Row as RowType, flexRender } from "@tanstack/react-table"
import { VirtualItem } from "@tanstack/react-virtual"
import { isEqual, isFunction, range } from "lodash"
import { getVirtualOffset, useSelectionStore } from "shared/table-v2/core"
import { Cell, Row, RowGroup } from "../common"

export type BodyProps<TData extends RowData> = {
  enableSelection?: boolean
  endIndex: number
  height: number
  isResizingColumn: false | string
  measureRow: (node: Element | null) => void
  onRowPressed?: (row: RowType<TData>, event: SyntheticEvent<HTMLElement>) => void
  rows: RowType<TData>[]
  startIndex: number
  virtualRows: VirtualItem[]
}

export const Body = React.memo(
  <TData extends RowData>({
    enableSelection,
    endIndex,
    height,
    measureRow,
    onRowPressed,
    rows,
    startIndex,
    virtualRows,
  }: BodyProps<TData>) => {
    const [paddingTop, paddingBottom] = getVirtualOffset(virtualRows, height)
    const focusIndex = useSelectionStore((state) => state.focusIndex)

    return (
      <RowGroup
        data-cy="table-body-row-group"
        data-testid="table-body-row-group"
        style={{ height: "var(--body-height)", paddingBottom, paddingTop }}
      >
        {virtualRows.map((virtualRow) => {
          const row = rows[virtualRow.index]
          const cells = row.getVisibleCells()
          return (
            <Row
              key={virtualRow.index}
              aria-rowindex={virtualRow.index}
              // the 'data-index' attribute is required to measure element
              data-index={virtualRow.index}
              data-row-id={row.id}
              onPressed={
                onRowPressed
                  ? (event: MouseEvent<HTMLDivElement>) => onRowPressed(row, event)
                  : undefined
              }
              ref={measureRow}
              style={{ height: virtualRow.size }}
            >
              {range(startIndex, endIndex).map((columnIndex) => {
                const cell = cells[columnIndex]
                const columnDef = cell.column.columnDef
                const cellClassName = columnDef.cellClassName
                const isFocused = isEqual(focusIndex, cell.getIndex())

                return (
                  <Cell
                    key={cell.id}
                    aria-colindex={columnIndex}
                    aria-rowindex={virtualRow.index}
                    aria-selected={isFocused}
                    className={isFunction(cellClassName) ? cellClassName(cell) : cellClassName}
                    columnDef={columnDef}
                    role="gridcell"
                    style={{ width: cell.column.getSize() }}
                    tabIndex={enableSelection ? 0 : undefined}
                  >
                    {flexRender(columnDef.cell, cell.getContext())}
                  </Cell>
                )
              })}
            </Row>
          )
        })}
      </RowGroup>
    )
  },
  /**
   * Memoize table body during column resizing to prevent any re-renders except for data changes.
   * This solution is inspired by @tanstack/table's example but without mounting a different component:
   * https://tanstack.com/table/latest/docs/framework/react/examples/column-resizing-performant
   */
  (prev, next) => (next.isResizingColumn ? prev.rows === next.rows : next === prev),
)
