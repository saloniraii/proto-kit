import { VirtualizerOptions } from "@tanstack/react-virtual"

export type VirtualizerRange = {
  /** Column ids. */
  columns: string[]
  /** Row indexes. */
  rows: number[]
}

type TableVirtualizerOptions = Pick<
  VirtualizerOptions<HTMLElement, Element>,
  "debug" | "onChange" | "overscan" | "paddingEnd" | "paddingStart"
>

export interface VirtualizationOptions {
  /** Additional options to provide to the column virtualizer. */
  columnVirtualizerOptions?: TableVirtualizerOptions
  /**
   * Static row size or function that passed the index of each item should estimate the actual size for each row.
   * @default 44
   */
  estimateRowSize: number | ((index: number) => number)
  /**
   * By default, the table container is the scrollable element. Use this function to provide a custom
   * scroll element. It may return `null` if the element is not available yet.
   */
  getScrollElement: () => HTMLElement | null
  /**
   * If provided, this function will be called when the column or row virtualizer range changes.
   * This function should be memoized to prevent unnecessary calls.
   */
  onVirtualizerRangeChange?: (range: VirtualizerRange) => void
  /** Additional options to provide to the row virtualizer. */
  rowVirtualizerOptions?: TableVirtualizerOptions
}
