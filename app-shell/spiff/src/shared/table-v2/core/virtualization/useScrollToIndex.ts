import { useCallback } from "react"
import { RowData, Table } from "@tanstack/react-table"
import { ScrollToOptions, Virtualizer } from "@tanstack/react-virtual"
import { useGetLatest } from "utilities/useGetLatest"

type ScrollOptions = ScrollToOptions & {
  /** @default "if-needed" */
  /**
   * Whether or not it should only scroll if the element is hidden (or partially hidden).
   * @default "if-needed"
   */
  scrollMode?: "always" | "if-needed"
}

export type ScrollToIndex = (
  rowIndex?: number,
  columnIndex?: number,
  options?: ScrollOptions,
) => void

export function useScrollToIndex<TData extends RowData>(
  columnVirtualizer: Virtualizer<HTMLElement, Element>,
  rowVirtualizer: Virtualizer<HTMLElement, Element>,
  table: Table<TData>,
): ScrollToIndex {
  const getHeaders = useGetLatest(table.getLeafHeaders())

  return useCallback(
    (rowIndex, columnIndex, options) => {
      if (rowIndex !== undefined) {
        scrollTo(rowVirtualizer, "aria-rowindex", rowIndex, options)
      }

      if (columnIndex !== undefined) {
        const column = getHeaders()[columnIndex]?.column
        // only scroll horizontally to unpinned columns (pinned columns are always visible!)
        if (!column?.getIsPinned()) {
          scrollTo(columnVirtualizer, "aria-colindex", columnIndex, options)
        }
      }
    },
    [columnVirtualizer, getHeaders, rowVirtualizer],
  )
}

const scrollTo = (
  virtualizer: Virtualizer<HTMLElement, Element>,
  attr: string,
  index: number,
  options?: ScrollOptions,
) => {
  const scrollElement = virtualizer.options.getScrollElement()

  const element = scrollElement?.querySelector(`[${attr}="${index}"]`)

  if (options?.scrollMode === "if-needed" && element) {
    element.scrollIntoView()
  } else {
    virtualizer.scrollToIndex(index, options)
  }
}
