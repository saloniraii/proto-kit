import { ScrollToOptions } from "@tanstack/react-virtual"
import { get, isEmpty, isEqual, matches, uniq, uniqWith } from "lodash"
import { ColumnInstance, Row, TableInstance, actions } from "react-table"
import { getIsMac } from "utilities/keyboard"
import {
  CellsHistoryEvent,
  createHistoryEvent,
} from "../../../scenes/in_app/users/index/QuotasTable/useEditingHistory"
import { formatFromClipboard, serializeSelectedCells } from "./copyAndPasteHelpers"

export type Index = [number, number]

/**
 * Returns true if cell is selected.
 * @param index cell index
 * @param selectedCells array of selected indexes
 * @returns true if selected
 */
export const isCellSelected = (index: Index, selectedCells: Index[]) => {
  const isSelected = matches(index)
  return selectedCells.some(isSelected)
}

/**
 * Returns true if row is selected.
 * @param rowIndex row's current index
 * @param selectedCells array of selected indexes
 * @param visibleColumns array of visible column instances
 * @returns true if selected
 */
export const isRowSelected = <D extends object>(
  rowIndex: number,
  selectedCells: Index[],
  visibleColumns: ColumnInstance<D>[],
) => {
  return visibleColumns.some(
    (column, colIndex) =>
      column.enableRowSelection && isCellSelected([rowIndex, colIndex], selectedCells),
  )
}

/**
 * Returns true if cell is the bottom-right corner of a selection.
 * @param index cell index
 * @param selectedCells  array of selected indeces
 * @returns true if this is the bottom-right corner cell in a selection
 */
export const getIsHandleCorner = (index: Index, selectedCells: Index[]) => {
  if (selectedCells.length === 0) return false
  const { maxRow, maxCol } = getSelectionBounds(selectedCells)
  return isEqual([maxRow, maxCol], index)
}

/**
 * Returns true if the mouse down event is a right-click inside the selection.
 * @param e mouse event
 * @returns true if right click on the selection
 */
export const isSelectionRightClick = (event: React.MouseEvent) => {
  const target = event.target
  const cell = target instanceof Element ? target.closest<HTMLElement>('[role="cell"]') : null
  if (cell?.dataset.selected !== "true") return false
  if (event.button === 2 || ("which" in event && event.which === 3)) return true
  return getIsMac() && event.ctrlKey
}

/**
 * Returns true if the event key is an arrow key (up, down, left or right).
 * @param key event key
 * @returns true if arrow key
 */
export const isNavigationKey = (key: string) => {
  return ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(key)
}

/**
 * Returns true if event key is a single value that can be typed in a text field.
 * @param key event key
 * @returns boolean
 */
export const isTextKey = (key: string) => key.length === 1

/**
 * Returns true if event key is a destructive action
 * @param key event key
 */
export const isEraseKey = (key: string) => ["Backspace", "Delete"].includes(key)

/**
 * Returns true if key represents a command like copy or paste.
 * @param event keyboard event
 * @returns boolean
 */
export const isKeyboardCommand = (event: React.KeyboardEvent) => {
  if (isMac === null) isMac = getIsMac()
  const modifier = isMac ? "metaKey" : "ctrlKey"
  return event[modifier] && ["a", "c", "v", "x", "z", "y"].includes(event.key)
}
let isMac: boolean | null = null

/**
 * Returns next navigation index (up, down, left or right).
 * @param index current index
 * @param key arrow key
 * @param instance react-table instance
 * @returns next index
 */
export const getNavigationIndex = <D extends object>(
  [row, col]: [number, number],
  key: string,
  { rows, visibleColumns }: { rows: Row<D>[]; visibleColumns: ColumnInstance<D>[] },
): [number, number] => {
  const lastRow = rows.length - 1
  const lastCol = visibleColumns.length - 1

  if (key === "ArrowUp" && row > 0) return [--row, col]
  if (key === "ArrowDown" && row < lastRow) return [++row, col]
  if (key === "ArrowLeft" && col > 0) return [row, --col]
  if (key === "ArrowRight" && col < lastCol) return [row, ++col]

  return [row, col]
}

export const isFocusOutsideTable = (
  tableElement: HTMLElement | null,
  parentRole: string = "table",
) => {
  return (
    document.activeElement !== document.body &&
    (!tableElement?.contains(document.activeElement) ||
      !document.activeElement?.closest(`[role=${parentRole}]`))
  )
}

/**
 * Find closest scrollable parent.
 * @param element DOM element
 * @returns scrollable element or null
 */
export const findScrollElement = (element: HTMLElement | null): HTMLElement | null => {
  if (!element) return null

  if (["auto", "scroll"].includes(getComputedStyle(element).overflow)) {
    return element
  }

  return findScrollElement(element.parentElement)
}

/**
 * Try to focus a cell with a given index.
 * @param index cell index
 * @param scrollElement scroll element
 * @param preventScroll prevent scroll on focus
 * @returns true if did focus
 */
export const tryFocusCell = (index: Index, scrollElement: HTMLElement | null): boolean => {
  const element = scrollElement?.querySelector(`[role="cell"][data-index="${index.join("-")}"]`)
  // The cell element's focus handler will scroll it into view
  element instanceof HTMLElement && element.focus({ preventScroll: true })
  return element != null
}

/**
 * Focus a cell with a given index, scroll if needed.
 * @param index cell index
 * @param scrollElement scroll element
 * @param scrollTop cell scroll top
 */
export const focusCell = (
  index: Index,
  scrollElement: HTMLElement | null,
  scrollToIndex: (index: Index, options?: ScrollToOptions) => void,
  options?: ScrollToOptions,
) => {
  const tryFocus = () => tryFocusCell(index, scrollElement)

  if (!tryFocus()) {
    scrollToIndex(index, options)
    return requestAnimationFrame(tryFocus)
  }
}

/**
 * Find nearest cell index from mouse event, scroll if needed.
 * @param scrollElement scroll element
 * @param event mouse event
 * @returns nearest cell index or undefined
 */
export const findNearestCellIndex = (scrollElement: HTMLElement, event: MouseEvent) => {
  const { bottom, left, right, top } = getScrollViewport(scrollElement)

  const { clientY, clientX } = event
  // ensure the coords are contained inside the viewport
  const x = Math.min(Math.max(clientX, left), right)
  const y = Math.min(Math.max(clientY, top), bottom)

  scrollElement.scrollBy(clientX - x, clientY - y) // scroll if needed

  // find nearest cell
  const cell = document
    .elementsFromPoint(x, y)
    .find((element) => element.getAttribute("role") === "cell")
  return cell instanceof HTMLElement
    ? (cell.dataset.index?.split("-").map(Number) as Index)
    : undefined
}

/**
 * Returns all indexes between start and end.
 * @param start start index
 * @param end end index
 * @param direction "xy", "x" or "y"
 * @returns array of selected indexes
 */
export const getSelectedCells = (
  start: Index,
  end: Index,
  direction: "x" | "y" | "xy" = "xy",
): Index[] => {
  const startRow = direction === "x" ? start[0] : Math.min(start[0], end[0])
  const endRow = direction === "x" ? startRow : Math.max(start[0], end[0])
  const startCol = direction === "y" ? start[1] : Math.min(start[1], end[1])
  const endCol = direction === "y" ? startCol : Math.max(start[1], end[1])

  const selectedCells: Index[] = []

  for (let x = startRow; x <= endRow; x++) {
    for (let y = startCol; y <= endCol; y++) {
      selectedCells.push([x, y])
    }
  }

  return selectedCells
}

/**
 * Expands selection to include all cells from selected rows.
 * @param selectedCells array of selected indexes
 * @param instance react-table instance
 * @returns array of selected indexes
 */
export const expandRowSelection = <D extends object>(
  selectedCells: Index[],
  instance?: TableInstance<D>,
): Index[] => {
  if (!instance) return selectedCells

  const { visibleColumns } = instance
  const selectedRows = uniq(selectedCells.map(([rowIndex]) => rowIndex)).filter((rowIndex) =>
    isRowSelected(rowIndex, selectedCells, visibleColumns),
  )

  const selectAllCells = (rowIndex: number) =>
    visibleColumns.map((_, colIndex: number): Index => [rowIndex, colIndex])

  return uniqWith([...selectedCells, ...selectedRows.flatMap(selectAllCells)], isEqual)
}

/**
 * Removes index column cells from the selection.
 * @param selectedCells array of selected indexes
 * @param instance react-table instance
 * @returns array of selected indexes
 */
export const removeIndexFromSelection = <D extends object>(
  selectedCells: Index[],
  instance: Pick<TableInstance<D>, "visibleColumns">,
) => {
  const indexColumn = instance.visibleColumns.findIndex((column) => column.isIndex)
  return indexColumn !== -1
    ? selectedCells.filter(([_, colIndex]) => colIndex !== indexColumn)
    : selectedCells
}

/**
 * Returns "start", "center" or "end" position for the cell in the entire selection.
 * @param index cell index
 * @param selectedCells array of selected indexes
 * @param position "row" or "column"
 * @returns "start", "center", "end" or undefined
 */
export const getSelectionPosition = (index: Index, selectedCells: Index[], position: "x" | "y") => {
  const property = position === "x" ? 1 : 0
  const previous = [...index]
  const next = [...index]
  previous[property]--
  next[property]++

  const first = !selectedCells.some((index) => isEqual(index, previous))
  const last = !selectedCells.some((index) => isEqual(index, next))

  if (!first && !last) return "center"
  if (first && !last) return "start"
  if (!first && last) return "end"
}

/**
 * Constrain selection direction based on autofill state and mouse position.
 * @param selectedCells array of selected cells
 * @param index cell index where mouse currently hovers
 */
const getAutoFillDirection = (selectedCells: Index[], index: Index) => {
  const { minRow, maxRow, minCol, maxCol } = getSelectionBounds(selectedCells)

  let rowDelta = 0
  let colDelta = 0

  const isIndexSouthOfSelection = index[0] > maxRow
  if (isIndexSouthOfSelection) {
    rowDelta = index[0] - maxRow
  } else {
    rowDelta = minRow - index[0]
  }

  const isIndexEastOfSelection = index[1] > maxCol
  if (isIndexEastOfSelection) {
    colDelta = index[1] - maxCol
  } else {
    colDelta = minCol - index[1]
  }

  return rowDelta >= colDelta ? "y" : "x"
}

/**
 * Get the remotest row and column boundaries of a set of cell indeces.
 * @param selectedCells Array of indeces
 * @returns min and max row and column indeces
 */
export const getSelectionBounds = (selectedCells: Index[]) => {
  if (selectedCells.length === 0) throw new Error("Cannot calculate bounds of empty selection")

  let minRow = selectedCells[0][0]
  let maxRow = selectedCells[0][0]
  let minCol = selectedCells[0][1]
  let maxCol = selectedCells[0][1]

  selectedCells.forEach(([row, col]) => {
    if (row < minRow) minRow = row
    if (row > maxRow) maxRow = row
    if (col < minCol) minCol = col
    if (col > maxCol) maxCol = col
  })

  return { minRow, maxRow, minCol, maxCol }
}

/**
 * Find cell nearest top left of a selection for a single direction.
 * @param bounds remotest row and column boundaries of selection
 * @param index cell index where the mouse currently hovers
 * @param direction the direction, horizontal or vertical, to look in for the nearest cell
 */
const getNearestIndexOutsideSelection = (
  bounds: ReturnType<typeof getSelectionBounds>,
  index: Index,
  direction: "x" | "y",
): Index => {
  const { minRow, maxRow, minCol, maxCol } = bounds
  return direction === "x"
    ? index[1] > maxCol
      ? [minRow, maxCol + 1]
      : [minRow, minCol - 1]
    : index[0] > maxRow
    ? [maxRow + 1, minCol]
    : [minRow - 1, minCol]
}

/**
 * Extend an existing, two-dimensional selection horizontally or vertically
 * @param selectedCells Array of indeces
 * @param end Index to which the autofill should extend
 * @returns array of selected indeces
 */
export const getAutoFillCells = (selectedCells: Index[], end: Index): Index[] => {
  if (selectedCells.length === 0) return []
  if (isCellSelected(end, selectedCells)) return []

  const direction = getAutoFillDirection(selectedCells, end)
  const bounds = getSelectionBounds(selectedCells)
  const navigationIndex: Index =
    direction === "x" ? [bounds.maxRow, end[1]] : [end[0], bounds.maxCol]

  const anchorIndex = getNearestIndexOutsideSelection(bounds, navigationIndex, direction)

  return getSelectedCells(anchorIndex, navigationIndex, "xy")
}

/**
 * Determines if the selection is a perfect rectangle.
 * @param selectedCells array of selected cell indeces
 */
export const getIsSelectionRectangular = (selectedCells: Index[]) => {
  const { minRow, maxRow, minCol, maxCol } = getSelectionBounds(selectedCells)
  const rectangularSelection = getSelectedCells([minRow, minCol], [maxRow, maxCol])
  return isEqual(
    selectedCells.map((index) => index.join("-")).sort(),
    rectangularSelection.map((index) => index.join("-")).sort(),
  )
}

/**
 * Normalize index to align with the clipboard, which always starts at [0, 0], and then wrap to the
 * two-dimensional shape of the clipboard.
 * @param index index to normalize
 * @param selectedCells array of indeces
 * @param serializedValues two-diumensional array of stringified values
 */
const normalizeIndexToSelection = (
  index: Index,
  selectedCells: Index[],
  serializedValues: string[][],
) => {
  const { minRow, minCol } = getSelectionBounds(selectedCells)
  const alignedWithOrigin = [index[0] - minRow, index[1] - minCol]
  const wrappedToSelectionColumnLength = [
    alignedWithOrigin[0] % serializedValues.length,
    alignedWithOrigin[1] % serializedValues[0].length,
  ]
  return wrappedToSelectionColumnLength
}

/**
 * Auto-fills a set of cells with the values from a selection.
 * @param instance react-table instance
 */
export const autoFillSelection = <D extends object>(
  instance: TableInstance<D>,
  onComplete: () => void,
) => {
  const { getState, rows, visibleColumns, dispatch } = instance
  const { autoFillCells, selectedCells } = getState()

  if (!autoFillCells.length || !selectedCells.length || !getIsSelectionRectangular(selectedCells))
    return

  // Use strings as the universal language. This helps when copying values across column types
  const clipboard = serializeSelectedCells(selectedCells, instance)

  const event: CellsHistoryEvent<D> = []
  const dirtyCells = autoFillCells.reduce(
    (dirtyCells: Record<string, Partial<D>>, [rowIndex, colIndex]: Index) => {
      const row = rows[rowIndex]
      const column = visibleColumns[colIndex]
      const cell = row.cells[colIndex]

      if (!column.getCanEdit?.(cell)) return dirtyCells

      const normalizedIndex = normalizeIndexToSelection(
        [rowIndex, colIndex],
        autoFillCells,
        clipboard,
      )
      const value = formatFromClipboard(get(clipboard, normalizedIndex), cell)

      event.push(
        createHistoryEvent({
          rowId: row.id,
          cell,
          previousValue: cell.value,
          newValue: value,
        }),
      )

      if (column.customFill) {
        const valuesToReplace = column.customFill.reduce(
          (acc, key) => ({ ...acc, [key]: value[key] }),
          {},
        )
        return {
          ...dirtyCells,
          [row.id]: { ...dirtyCells[row.id], [column.id]: { ...cell.value, ...valuesToReplace } },
        }
      }

      return {
        ...dirtyCells,
        [row.id]: { ...dirtyCells[row.id], [column.id]: value },
      }
    },
    {},
  )

  if (actions.editingHistoryAdd) {
    dispatch({
      type: actions.editingHistoryAdd,
      event,
    })
  }

  if (isEmpty(dirtyCells)) return

  instance._handleBulkChange({ dirtyCells, fromSelection: selectedCells, type: "AUTOFILL" })
  onComplete()
}

/**
 * Erases the value in every editable cell within the selection.
 * @param instance react-table instance
 */
export const eraseSelection = <D extends object>(instance: TableInstance<D>) => {
  const { getState, dispatch } = instance
  const { selectedCells } = getState()

  const { dirtyCells, historyEvent } = getErasedValues(selectedCells, instance)

  dispatch({ type: actions.editingHistoryAdd, event: historyEvent })

  if (isEmpty(dirtyCells)) return

  instance._handleBulkChange({ dirtyCells, fromSelection: selectedCells, type: "ERASE" })
}

export const getErasedValues = <D extends object>(
  erasedCells: Index[],
  instance: TableInstance<D>,
) => {
  const { rows, visibleColumns } = instance
  const historyEvent: CellsHistoryEvent<D> = []

  const dirtyCells = erasedCells.reduce(
    (dirtyCells, [rowIndex, colIndex]) => {
      const row = rows[rowIndex]
      const column = visibleColumns[colIndex]
      const cell = row.cells[colIndex]

      if (!column.getCanEdit?.(cell)) return dirtyCells

      const { eraseValue = () => null } = cell.column
      const newValue = eraseValue(cell.value, cell)

      historyEvent.push(
        createHistoryEvent({
          rowId: row.id,
          cell,
          previousValue: cell.value,
          newValue,
        }),
      )

      return {
        ...dirtyCells,
        [row.id]: {
          ...dirtyCells[row.id],
          [column.id]: newValue,
        },
      }
    },
    {} as Record<string, Partial<D>>,
  )

  return { dirtyCells, historyEvent }
}

// private

/**
 * Returns the scroll viewport not behind sticky elements
 * @param scrollElement scroll element
 * @returns viewport object { left, right, bottom, top }
 */
const getScrollViewport = (scrollElement: HTMLElement) => {
  const scrollRect = scrollElement.getBoundingClientRect()
  const { clientWidth, scrollHeight, scrollLeft, scrollTop } = scrollElement

  const bodyElement = scrollElement.querySelector("[role=rowgroup]")
  const bodyRect = bodyElement?.getBoundingClientRect()

  const stickyTop = bodyRect ? bodyRect.top + scrollTop - scrollRect.top : 0
  const stickyBottom = bodyRect ? scrollHeight - bodyRect.height - stickyTop : 0

  const top = scrollRect.top + stickyTop
  const bottom = scrollRect.bottom - stickyBottom
  const left = bodyRect ? bodyRect.left + scrollLeft : scrollRect.left
  // subtract 1 so it's inside the body
  const right = left + Math.min(bodyRect?.width ?? clientWidth, clientWidth) - 1

  return { bottom, left, right, top }
}
