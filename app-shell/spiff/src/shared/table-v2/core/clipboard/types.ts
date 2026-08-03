import { Cell, RowData } from "@tanstack/react-table"
import { RangeSelectionMode, SelectionState } from "../selection"

export interface ClipboardOptions {
  /** Enables/disables copy action. */
  enableCopy: boolean | ((selectionMode: RangeSelectionMode | null) => boolean)
}

export interface ClipboardColumnDef<TData extends RowData, TValue = unknown> {
  /** Optional callback to format the cell value when copying to clipboard. */
  toClipboardFn?: (cell: Cell<TData, TValue>) => string
}

export interface ClipboardInstance {
  /** Copies selection to the system clipboard. */
  // TODO: Unfortunately we can't access the store outside a context. Remove this argument
  // once we move state to a global store.
  copyToClipboard: (selectionState: SelectionState) => void
  /** Returns whether or not copy is enabled. */
  getCanCopy: (selectionMode: RangeSelectionMode | null) => boolean
}

export interface ClipboardCell {
  /**
   * Returns the clipboard value for the cell, using `columnDef.toClipboardFn` if provided,
   * otherwise `toString`.
   */
  getClipboardValue: () => string
}
