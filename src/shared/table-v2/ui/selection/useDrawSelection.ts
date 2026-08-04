import { useCallback, useEffect } from "react"
import { useSelectionStore } from "shared/table-v2/core"
import { Index } from "shared/table-v2/types"
import { throttleRaf } from "utilities/throttleRaf"

/**
 * Imperatively update the selection box's position and size, skipping the React
 * render phase.
 */
export const useDrawSelection = ({
  element,
  getRectForIndex,
  selectedCells,
}: {
  element: HTMLDivElement | null
  getRectForIndex: (rowIndex: number, columnIndex: number) => DOMRect
  selectedCells: Index[]
}) => {
  const dragging = useSelectionStore((state) => state.dragging)

  // eslint-disable-next-line react-hooks/exhaustive-deps -- callback is throttled
  const animate = useCallback(
    throttleRaf(({ dragging, selectedCells }: { dragging: boolean; selectedCells: Index[] }) => {
      const selectionRect = getSelectionRect({ getRectForIndex, selectedCells })
      setSelectionBoxStyles({ dragging, element, selectionRect })
    }),
    [element, getRectForIndex],
  )

  useEffect(() => {
    animate({ dragging, selectedCells })
  }, [animate, dragging, selectedCells])
}

/** Calculate size and location of the selection box for a rectangular selection */
const getSelectionRect = ({
  getRectForIndex,
  selectedCells,
}: {
  getRectForIndex: (rowIndex: number, columnIndex: number) => DOMRect
  selectedCells: Index[]
}) => {
  if (selectedCells.length === 0) return null

  // Selected cells are sorted from top-left to bottom-right
  const [topLeftCell, bottomRightCell] = [selectedCells[0], selectedCells[selectedCells.length - 1]]

  const { left, top } = getRectForIndex(topLeftCell[0], topLeftCell[1])
  const { bottom, right } = getRectForIndex(bottomRightCell[0], bottomRightCell[1])
  const height = bottom - top
  const width = right - left

  return new DOMRect(left, top, width, height)
}

/** Imperatively update the SelectionBox DOM outside of the react lifecycle */
const setSelectionBoxStyles = ({
  dragging,
  element,
  selectionRect,
}: {
  dragging: boolean
  element: HTMLElement | null
  selectionRect: DOMRect | null
}) => {
  if (!element) return

  if (!selectionRect) {
    element.style.visibility = "hidden"
    return
  }

  element.style.visibility = "visible"
  element.style.width = `calc(${selectionRect.width}px - var(--divider-width))`
  element.style.height = `${selectionRect.height - 1}px` // subtract 1px border-bottom
  element.style.translate = `${selectionRect.left}px ${selectionRect.top}px`

  element.setAttribute("data-dragging", String(dragging))
}
