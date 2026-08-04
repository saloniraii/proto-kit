import { Index } from "shared/table-v2/types"
import { getCellIndex, getRowIndex } from "./selectionHelpers"
import { RangeSelectionMode } from "./types"

/**
 * Return the focused cell index. Default to the first cell when selecting a column header or
 * row index.
 */
export const getFocusIndex = (e: FocusEvent, mode: RangeSelectionMode | null): Index | null => {
  switch (mode) {
    case "row": {
      // TODO: default to first visible column
      const rowIndex = getRowIndex(e.target)
      return rowIndex !== null ? [rowIndex, 0] : null
    }
    default:
      return getCellIndex(e.target)
  }
}
