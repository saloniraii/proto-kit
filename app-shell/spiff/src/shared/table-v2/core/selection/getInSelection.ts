import { isEqual } from "lodash"
import { getColumnIndex, getRowIndex } from "./selectionHelpers"
import { SelectionState } from "./selectionStore"

/** Returns true if the event's target is inside the selection */
export const getInSelection = (target: Element | null, selectionState: SelectionState) => {
  const { selectedCells, mode } = selectionState

  const columnIndex = getColumnIndex(target)
  const rowIndex = getRowIndex(target)

  switch (mode) {
    case "row":
      return rowIndex !== null && selectedCells.some((index) => index[0] === rowIndex)
    default:
      if (rowIndex === null || columnIndex === null) return false
      return selectedCells.some((index) => isEqual(index, [rowIndex, columnIndex]))
  }
}
