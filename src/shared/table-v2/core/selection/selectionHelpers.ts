import { RowData, Table } from "@tanstack/react-table"
import { clamp, range, sortBy } from "lodash"
import { Index } from "../../types"
import { NavigationKey, RangeSelectionMode } from "./types"

/** Find the DOM element corresponding with a cell Index */
export const findCellElementByIndex = (index: Index, tableElement: HTMLElement | null) => {
  return tableElement?.querySelector<HTMLDivElement>(
    `[role="gridcell"][aria-rowindex="${index[0]}"][aria-colindex="${index[1]}"]`,
  )
}

/** Which cell should be focused by this keypress? */
export const getNextIndex = (
  index: Index | null,
  key: string,
  { columnCount, rowCount }: { columnCount: number; rowCount: number },
): Index | null => {
  if (!index) return null

  const [rowIndex, columnIndex] = index

  switch (key) {
    case "ArrowUp":
      return [Math.max(rowIndex - 1, 0), columnIndex]
    case "ArrowDown":
      return [Math.min(rowIndex + 1, rowCount - 1), columnIndex]
    case "ArrowLeft":
      return [rowIndex, Math.max(columnIndex - 1, 0)]
    case "ArrowRight":
      return [rowIndex, Math.min(columnIndex + 1, columnCount - 1)]
    case "PageUp":
      return [Math.max(rowIndex - 10, 0), columnIndex]
    case "PageDown":
      return [Math.min(rowIndex + 10, rowCount - 1), columnIndex]
    case "Home":
      return [rowIndex, 0]
    case "End":
      return [rowIndex, columnCount - 1]
    default: {
      console.warn("Unhandled keypress in getNextIndex", key)
      return index
    }
  }
}

/** Get scroll delta if the pointer is near the edge of the table, while dragging. */
export const getScrollIfNearEdge = (
  e: Pick<MouseEvent, "clientX" | "clientY">,
  scrollRect: Pick<DOMRect, "top" | "right" | "bottom" | "left">,
  { restrictAxis, threshold = 20 }: { restrictAxis?: "x" | "y"; threshold?: number },
) => {
  const { top, right, bottom, left } = scrollRect
  const { clientX, clientY } = e

  const x = clamp(clientX, left + threshold, right - threshold)
  const y = clamp(clientY, top + threshold, bottom - threshold)

  const dx = restrictAxis === "y" ? 0 : (clientX - x) * SCROLL_SPEED_FACTOR
  const dy = restrictAxis === "x" ? 0 : (clientY - y) * SCROLL_SPEED_FACTOR

  return [dx, dy] as const
}

/** Calculates the dimensions of the table not covered by sticky elements. */
export const getScrollRect = <TData extends RowData>(table: Table<TData>) => {
  const { getScrollElement, indexColumnSize, rowCheckboxColumnSize } = table.options

  const scrollElement = getScrollElement()

  if (!scrollElement) return

  const topOffset = table.getHeaderTotalSize()
  const bottomOffset = table.getFooterTotalSize()
  const leftOffset = rowCheckboxColumnSize + indexColumnSize + table.getLeftTotalSize()
  const rightOffset = table.getRightTotalSize()

  const x = scrollElement.offsetLeft + leftOffset
  const y = scrollElement.offsetTop + topOffset
  const width = scrollElement.clientWidth - leftOffset - rightOffset
  const height = scrollElement.clientHeight - topOffset - bottomOffset

  return new DOMRect(x, y, width, height)
}

/** Calculates rectangular set of Indexes based on navigation and focus index */
export const getSelectedCells = (
  focusIndex: Index | null,
  navigationIndex: Index | null,
  mode: RangeSelectionMode | null,
): Index[] => {
  if (!focusIndex) return []
  if (!navigationIndex) return [focusIndex]

  const selectedCells: Index[] = []
  const [rowStart, rowEnd] = sortBy([navigationIndex[0], focusIndex[0]])
  const [colStart, colEnd] = sortBy([navigationIndex[1], focusIndex[1]])

  if (mode === "row") {
    return range(rowStart, rowEnd + 1).map((rowIndex) => [rowIndex, Infinity])
  }

  for (let rowIndex = rowStart; rowIndex <= rowEnd; rowIndex++) {
    for (let colIndex = colStart; colIndex <= colEnd; colIndex++) {
      selectedCells.push([rowIndex, colIndex])
    }
  }

  return selectedCells
}

/** Should the keypress be handled by navigation */
export const isNavigationKey = (key: string): key is NavigationKey =>
  ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End", "PageUp", "PageDown"].includes(
    key,
  )

/** Return Index from element by parsing aria-colindex and aria-rowindex attributes */
export const getCellIndex = (element: Maybe<EventTarget | Element>): Index | null => {
  if (!(element instanceof Element)) return null
  const rowIndex = getRowIndex(element)
  const columnIndex = getColumnIndex(element)
  return rowIndex !== null && columnIndex !== null ? [rowIndex, columnIndex] : null
}

/** Return row index from element by parsing aria-rowindex attributes */
export const getRowIndex = (element: Maybe<EventTarget | Element>): number | null => {
  if (!(element instanceof Element)) return null
  const ariaRowIndex = element.closest("[aria-rowindex]")?.getAttribute("aria-rowindex")
  return ariaRowIndex ? +ariaRowIndex : null
}

/** Return column index from element by parsing aria-colindex attributes */
export const getColumnIndex = (element: Maybe<EventTarget | Element>): number | null => {
  if (!(element instanceof Element)) return null
  const ariaColIndex = element.closest("[aria-colindex]")?.getAttribute("aria-colindex")
  return ariaColIndex ? +ariaColIndex : null
}

// This makes the scroll speed more reasonable when using rAF to scroll smoothly
const SCROLL_SPEED_FACTOR = 0.15
