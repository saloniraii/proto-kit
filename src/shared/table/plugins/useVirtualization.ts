import { useCallback, useEffect, useRef } from "react"
import {
  defaultRangeExtractor,
  Range,
  ScrollToOptions,
  useVirtualizer,
  Virtualizer,
} from "@tanstack/react-virtual"
import { isEqual } from "lodash"
import { actions, Hooks, TableInstance, useGetLatest } from "react-table"
import { useUpdateEffect } from "shared/hooks"
import { useDebouncedValue } from "shared/pagination/hooks"
import { getVerticalScrollElement } from "../components/body/bodyHelpers"
import { useVerticalScrollMargin } from "../components/body/bodyHooks"
import { focusCell } from "./selectionHelpers"

export interface UseVirtualizationOptions {
  /**
   * Use a custom scroll element for virtalized rows. Pass a function that returns
   * an HTML Element or the string `"nearest"` to recursively find the nearest
   * scrollable ancestor.
   *
   * @default undefined The table element itself
   *
   * @description
   * NOTE: The table header *will not be sticky* by default if you use a custom
   * scroll element. This is a limitation of how sticky elements interact with
   * our chosen overflow properties. However *you can work around this* by
   * applying `overflow: visible` to the outer table element if you're ok
   * with the scroll container also being responsible for horizontal scrolling.
   */
  getVerticalScrollElement?: "nearest" | (() => HTMLElement | null)
  onColumnRangeChange?: (columnIds: ID[], range: { endIndex: number; startIndex: number }) => void
}

export interface UseVirtualizationInstanceProps extends UseVirtualizationOptions {
  /** @private */
  columnVirtualizer: Maybe<Virtualizer<HTMLElement, Element>>
  /** @default tableRef */
  horizontalScrollElement: HTMLElement | null
  registerScrollElement: (element: HTMLElement | null) => void
  registerVirtualizer: (
    virtualizer: Virtualizer<HTMLElement, Element> | null,
    type: "column" | "row",
  ) => void
  /** @private */
  rowVirtualizer: Maybe<Virtualizer<HTMLElement, Element>>
  /** Scrolls a cell into view */
  scrollToIndex: (index: [number, number], options?: ScrollToOptions) => void
  /** @default tableRef */
  verticalScrollElement: HTMLElement | null
}

actions.registerVirtualizer = "registerVirtualizer"

export const useVirtualization = <D extends object>(hooks: Hooks<D>) => {
  hooks.useInstance.push(useInstance)
}

useVirtualization.pluginName = "useVirtualization"

const useInstance = <D extends object>(instance: TableInstance<D>) => {
  const getInstance = useGetLatest(instance)

  const isReady = isVirtualizerReady(instance.rowVirtualizer)

  const scrollToIndex: UseVirtualizationInstanceProps["scrollToIndex"] = useCallback(
    ([rowIndex, columnIndex], options) => {
      const { columnVirtualizer, rowVirtualizer, horizontalScrollElement } = getInstance()

      if (!isReady) return

      const rowOffset = rowVirtualizer?.getOffsetForIndex(rowIndex, options?.align)?.[0]
      const columnOffset = columnVirtualizer?.getOffsetForIndex(columnIndex, options?.align)?.[0]

      if (import.meta.env.DEV && !horizontalScrollElement) {
        console.warn("You are calling scrollToIndex, but no scrollElement is available.")
      }

      horizontalScrollElement?.scrollTo({
        top: rowOffset || 0,
        left: columnOffset || 0,
        behavior: options?.behavior,
      })
    },
    [getInstance, isReady],
  )

  const registerScrollElement: UseVirtualizationInstanceProps["registerScrollElement"] =
    useCallback(
      (element) => {
        const instance = getInstance()
        instance.horizontalScrollElement = element
        instance.verticalScrollElement = getVerticalScrollElement(instance, element)
      },
      [getInstance],
    )

  const registerVirtualizer: UseVirtualizationInstanceProps["registerVirtualizer"] = (
    virtualizer,
    type,
  ) => {
    if (type === "column") instance.columnVirtualizer = virtualizer
    else if (type === "row") instance.rowVirtualizer = virtualizer
  }

  instance.registerScrollElement = registerScrollElement
  instance.registerVirtualizer = registerVirtualizer
  instance.scrollToIndex = scrollToIndex
}

/** TODO: Focusable cells are only possible with useSelection. Consider moving this */
export const useAutoFocusCell = <D extends object>(
  {
    autoFocusCell,
    scrollToColumn,
    scrollToRow,
  }: {
    autoFocusCell?: [number, number]
    scrollToColumn?: number
    scrollToRow?: number
  },
  { getState, horizontalScrollElement, scrollToIndex }: TableInstance<D>,
) => {
  useEffect(() => {
    if (autoFocusCell) {
      const scrollOptions: ScrollToOptions = { align: "center" }
      const frameRequest = focusCell(
        autoFocusCell,
        horizontalScrollElement,
        scrollToIndex,
        scrollOptions,
      )

      if (frameRequest) {
        return () => cancelAnimationFrame(frameRequest)
      }
    }
  }, [autoFocusCell, horizontalScrollElement, scrollToIndex])

  useEffect(() => {
    if (scrollToRow !== undefined || scrollToColumn !== undefined) {
      const [rowIndex = 0, columnIndex = 0] = getState().anchorIndex || []
      scrollToIndex([scrollToRow ?? rowIndex, scrollToColumn ?? columnIndex], {
        align: "center",
      })
    }
  }, [getState, scrollToColumn, scrollToIndex, scrollToRow])
}

const isVirtualizerReady = (virtualizer: Maybe<Virtualizer<HTMLElement, Element>>) => {
  return !!(virtualizer && virtualizer.getTotalSize())
}

/**
 * Initialize the column virtualizer. Intended to be called from the Table component.
 *
 * @example
 * const Table = ({ instance }) => {
 *   const tableRef = useRef(null)
 *   const columnVirtualizer = useTableColumnVirtualizer(instance, tableRef.current)
 *   return (
 *     <table ref={tableRef}>
 *       {children}
 *     </table>
 *   )
 * }
 */
export const useTableColumnVirtualizer = <D extends object>(
  instance: TableInstance<D>,
  tableRef: HTMLDivElement | null,
) => {
  const { onColumnRangeChange, visibleColumns } = instance
  const { anchorIndex } = instance.getState()
  const [_, columnIndex] = anchorIndex || []

  const previousRange = useRef<string[]>([])
  const notifyColumnRangeChange = useCallback(
    (range: number[]) => {
      if (onColumnRangeChange) {
        const startIndex = range.at(0) ?? 0
        const endIndex = range.at(-1) ?? startIndex
        const columns = visibleColumns.slice(startIndex, endIndex)
        const columnIds = columns.map((column) => column.id)
        if (!isEqual(previousRange.current, columnIds)) {
          onColumnRangeChange(columnIds, { startIndex, endIndex })
          previousRange.current = columnIds
        }
      }
    },
    [onColumnRangeChange, visibleColumns],
  )

  const rangeExtractor = useCallback(
    (range: Range) => {
      const defaultRange = defaultRangeExtractor(range)
      const result = new Set(defaultRange)
      visibleColumns.forEach(
        (col, index) => (col.isFrozen || index === columnIndex) && result.add(index),
      )
      const sortedResult = Array.from(result).sort((a, b) => a - b)
      notifyColumnRangeChange(sortedResult)
      return sortedResult
    },
    [columnIndex, notifyColumnRangeChange, visibleColumns],
  )

  const columnVirtualizer = useVirtualizer<HTMLElement, Element>({
    horizontal: true,
    count: visibleColumns.length,
    getScrollElement: () => tableRef,
    estimateSize: (index) => visibleColumns[index].totalWidth,
    overscan: 5,
    rangeExtractor,
  })

  if (instance.shouldVirtualizeColumns) instance.registerVirtualizer(columnVirtualizer, "column")

  const columnResizing = useDebouncedValue(instance.state.columnResizing, 400)
  useEffect(() => {
    columnVirtualizer.measure()
  }, [columnVirtualizer, columnResizing])

  return columnVirtualizer
}

/**
 * Initialize the table's row virtualizer.
 *
 * @param instance The table instance
 * @param tableRef The table's outermost div element
 * @param bodyProps Props and derived counts from the table body
 */
export const useTableRowVirtualizer = <D extends object>(
  instance: TableInstance<D>,
  tableRef: HTMLDivElement | null,
  {
    emptyRowCount,
    rowCount,
    rowHeight,
  }: { emptyRowCount: number; rowCount: number; rowHeight: number },
) => {
  const isEmpty = rowCount === 0
  const { _actualFooterHeight, anchorIndex } = instance.getState()
  const [rowIndex] = anchorIndex || []

  const rangeExtractor = useCallback(
    (range: Range) => {
      const defaultRange = defaultRangeExtractor(range)
      const result = new Set(defaultRange)

      if (rowIndex != null && rowIndex < rowCount) result.add(rowIndex)

      return Array.from(result).sort((a, b) => a - b)
    },
    [rowIndex, rowCount],
  )

  const rowVirtualizer = useVirtualizer<HTMLElement, Element>({
    count: isEmpty ? emptyRowCount : rowCount,
    getScrollElement: () => getVerticalScrollElement(instance, tableRef),
    estimateSize: () => rowHeight,
    scrollPaddingEnd: rowHeight + (_actualFooterHeight || rowHeight),
    scrollMargin: useVerticalScrollMargin(instance, tableRef),
    rangeExtractor,
  })

  instance.registerVirtualizer(rowVirtualizer, "row")

  useUpdateEffect(() => {
    rowVirtualizer.measure()
  }, [rowHeight, rowVirtualizer])

  return rowVirtualizer
}
