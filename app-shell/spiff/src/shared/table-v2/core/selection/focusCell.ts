import { RefObject } from "react"
import { Index } from "shared/table-v2/types"
import { findCellElementByIndex } from "./selectionHelpers"

export const focusCell = (tableRef: RefObject<HTMLElement>, index: Index) => {
  const cellElement = findCellElementByIndex(index, tableRef.current)

  // If unable to focus the cell, at least keep focus _in_ the table
  if (!cellElement) {
    tableRef.current?.focus({ preventScroll: true })
  }

  cellElement?.focus({ preventScroll: true })
}
