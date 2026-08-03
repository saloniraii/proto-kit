import { useCallback, useEffect, useRef, useState } from "react"
import { RowData, Table } from "@tanstack/react-table"
import { VirtualItem } from "@tanstack/react-virtual"
import { debounce, first, isEqual, last } from "lodash"
import { VirtualizerRange } from "./types"
import { useColumnVirtualizer } from "./useColumnVirtualizer"
import { useRowVirtualizer } from "./useRowVirtualizer"
import { useScrollToIndex } from "./useScrollToIndex"

export function useVirtualization<TData extends RowData>(table: Table<TData>) {
  const { onVirtualizerRangeChange } = table.options

  const [columnRange, setColumnRange] = useState<string[] | null>(null)
  const [rowRange, setRowRange] = useState<number[] | null>(null)

  // eslint-disable-next-line react-hooks/exhaustive-deps -- callback is debounced
  const notifyRangeChange = useCallback(
    debounce((range: VirtualizerRange) => onVirtualizerRangeChange?.(range), 100),
    [onVirtualizerRangeChange],
  )

  const prevRange = useRef<VirtualizerRange | null>(null)
  useEffect(() => {
    if (!columnRange) return

    const range = { columns: columnRange, rows: rowRange ?? [] }

    // avoid unnecessary calls if range didn't change
    if (!isEqual(range, prevRange.current)) {
      prevRange.current = range
      // don't notify if row range is defined but empty
      if (rowRange?.length !== 0) notifyRangeChange(range)
    }
  }, [columnRange, notifyRangeChange, rowRange])

  // cancel any pending calls on unmount
  useEffect(() => notifyRangeChange.cancel, [notifyRangeChange])

  const columnVirtualizer = useColumnVirtualizer(table, setColumnRange)
  const rowVirtualizer = useRowVirtualizer(table, setRowRange)

  const topOffset = table.getHeaderTotalSize()

  // unlike columns, headers are automatically re-arrenged when pinning
  const headers = table.getLeafHeaders()

  const getRectForIndex = useCallback(
    (rowIndex: number, columnIndex: number) => {
      // get start relative to the container (left, center or right)
      const x = headers[columnIndex]?.getStart()
      const width = columnVirtualizer.measurementsCache[columnIndex]?.size
      const { size: height, start: y } = rowVirtualizer.measurementsCache[rowIndex] || {}
      return new DOMRect(x, y + topOffset, width, height)
    },
    [columnVirtualizer.measurementsCache, headers, rowVirtualizer.measurementsCache, topOffset],
  )

  const scrollToIndex = useScrollToIndex(columnVirtualizer, rowVirtualizer, table)

  return { columnVirtualizer, getRectForIndex, rowVirtualizer, scrollToIndex }
}

/**
 * Returns the offset before and after the virtualized items.
 */
export const getVirtualOffset = (virtualItems: VirtualItem[], totalSize: number) => {
  const start = first(virtualItems)?.start || 0
  const end = totalSize - (last(virtualItems)?.end || 0)
  return [start, end]
}

/**
 * Returns the first and last indexes of the virtualized items.
 */
export const getVirtualRange = (virtualItems: VirtualItem[]) => {
  const { 0: first, length, [length - 1]: last } = virtualItems
  return { startIndex: first?.index || 0, endIndex: (last?.index ?? -1) + 1 }
}
