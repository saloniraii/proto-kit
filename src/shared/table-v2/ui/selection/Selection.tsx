import React from "react"
import { isEqual } from "lodash"
import { SelectionState, useSelectionStore } from "shared/table-v2/core"
import { Index } from "shared/table-v2/types"
import { SelectionAriaLive } from "./SelectionAriaLive"
import { SelectionBox } from "./SelectionBox"

type SelectionProps = {
  endIndex: number
  getRectForIndex: (rowIndex: number, columnIndex: number) => DOMRect
  startIndex: number
}

export const Selection = ({ endIndex, getRectForIndex, startIndex }: SelectionProps) => {
  const inRange = (index: Index) => index[1] >= startIndex && index[1] < endIndex

  const getSelectedCells = ({ mode, selectedCells }: SelectionState): Index[] => {
    if (!selectedCells.length) return []

    switch (mode) {
      case "row":
        return [
          [selectedCells[0][0], startIndex],
          [selectedCells[selectedCells.length - 1][0], endIndex - 1],
        ]
      default:
        if (selectedCells.length === 1) return [] // only focused cell is selected

        return selectedCells.filter(inRange)
    }
  }

  const focused = useSelectionStore(
    ({ focusIndex }) => (focusIndex && inRange(focusIndex) ? [focusIndex] : []),
    isEqual,
  )

  const selected = useSelectionStore(getSelectedCells, isEqual)

  return (
    <>
      <SelectionAriaLive />
      <SelectionBox getRectForIndex={getRectForIndex} selectedCells={focused} type="focused" />
      <SelectionBox getRectForIndex={getRectForIndex} selectedCells={selected} type="selection" />
    </>
  )
}
