import { useCallback, useRef } from "react"
import { RowData, Table } from "@tanstack/react-table"
import { Range, defaultRangeExtractor, useVirtualizer } from "@tanstack/react-virtual"
import { isEqual, without } from "lodash"
import { observeElementRect } from "./observeElementRect"

export function useColumnVirtualizer<TData extends RowData>(
  table: Table<TData>,
  onChange: (columnIds: string[]) => void,
) {
  const { columnVirtualizerOptions, getScrollElement, indexColumnSize, rowCheckboxColumnSize } =
    table.options

  // unlike columns, headers are automatically re-arrenged when pinning
  const headers = table.getLeafHeaders()

  const scrollPaddingStart = table.getLeftTotalSize()
  const scrollPaddingEnd = table.getRightTotalSize() + rowCheckboxColumnSize + indexColumnSize

  const prevRange = useRef<string[]>([])
  const notifyColumnRangeChange = useCallback(
    (range: number[]) => {
      const columnRange = range.map((index) => headers[index].column).map((column) => column.id)
      // avoid unnecessary calls if range didn't change
      if (isEqual(prevRange.current, columnRange)) return
      prevRange.current = columnRange
      onChange(columnRange)
    },
    [headers, onChange],
  )

  return useVirtualizer({
    count: headers.length,
    estimateSize: (index) => headers[index].getSize(),
    getScrollElement,
    // This function should be memoized to prevent unnecessary re-renders.
    // https://github.com/TanStack/virtual/blob/main/docs/api/virtualizer.md#getitemkey
    getItemKey: useCallback((index) => headers[index].id, [headers]),
    horizontal: true,
    observeElementRect,
    rangeExtractor: useCallback(
      (range: Range) => {
        const defaultRange = defaultRangeExtractor(range)
        const pinnedIndexes = headers.flatMap(({ column }, i) => (column.getIsPinned() ? [i] : []))
        // do not notify while virtualizer is initializing
        if (range.startIndex !== 0 || range.endIndex !== 0) {
          notifyColumnRangeChange([...defaultRange, ...pinnedIndexes])
        }
        // exclude pinned indexes
        return without(defaultRange, ...pinnedIndexes)
      },
      [headers, notifyColumnRangeChange],
    ),
    scrollPaddingEnd,
    scrollPaddingStart,
    ...columnVirtualizerOptions,
  })
}
