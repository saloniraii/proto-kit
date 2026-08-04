import { useCallback, useMemo, useRef } from "react"
import { RowData, Table } from "@tanstack/react-table"
import { Range, defaultRangeExtractor, useVirtualizer } from "@tanstack/react-virtual"
import { isEqual } from "lodash"
import { observeElementRect } from "./observeElementRect"

export function useRowVirtualizer<TData extends RowData>(
  table: Table<TData>,
  onChange: (rowIndexes: number[]) => void,
) {
  const { estimateRowSize, getScrollElement, rowVirtualizerOptions } = table.options

  const rows = table.getRowModel().rows

  const scrollPaddingEnd = table.getHeaderTotalSize() + table.getFooterTotalSize()

  const estimateSize = useMemo(
    () => (typeof estimateRowSize === "function" ? estimateRowSize : () => estimateRowSize),
    [estimateRowSize],
  )

  const prevRange = useRef<number[]>([])
  const notifyRowRangeChange = useCallback(
    (range: number[]) => {
      // avoid unnecessary calls if range didn't change
      if (isEqual(prevRange.current, range)) return
      prevRange.current = range
      onChange(range)
    },
    [onChange],
  )

  return useVirtualizer({
    count: rows.length,
    estimateSize,
    getScrollElement,
    observeElementRect,
    rangeExtractor: useCallback(
      (range: Range) => {
        const rowIndexes = defaultRangeExtractor(range)
        notifyRowRangeChange(rowIndexes)
        return rowIndexes
      },
      [notifyRowRangeChange],
    ),
    scrollPaddingEnd,
    ...rowVirtualizerOptions,
  })
}
