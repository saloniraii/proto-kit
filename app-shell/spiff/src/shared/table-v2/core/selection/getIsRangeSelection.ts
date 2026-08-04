import { SelectionState } from "./selectionStore"

/** Returns true if multiple cells are selected */
export const getIsRangeSelection = (selectionState: SelectionState) => {
  const { selectedCells, mode } = selectionState
  return mode !== "cell" || selectedCells.length > 1
}
