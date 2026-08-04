import { clamp } from "lodash"
import { Index } from "shared/table-v2/types"
import { getCellIndex, getRowIndex } from "./selectionHelpers"
import { RangeSelectionMode } from "./types"

/** Find cell Index nearest to the current mouse position */
export const findNearestCellIndex = (
  e: MouseEvent,
  scrollRect: DOMRect,
  mode: RangeSelectionMode | null,
): Index | null => {
  switch (mode) {
    case "row": {
      const elements = document.elementsFromPoint(e.clientX, e.clientY)
      const rowIndex = getRowIndex(elements.find((el) => el.ariaRowIndex))
      return rowIndex !== null ? [rowIndex, 0] : null
    }
    default: {
      const x = clamp(e.clientX, scrollRect.left, scrollRect.right)
      const y = clamp(e.clientY, scrollRect.top, scrollRect.bottom)
      const elements = document.elementsFromPoint(x, y)
      const cell = elements.find((el) => el.getAttribute("role") === "gridcell")
      return getCellIndex(cell)
    }
  }
}
