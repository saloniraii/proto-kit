import { isEqual, merge } from "lodash"
import { TableInstance, actions } from "react-table"
import { ErrorTracer } from "utilities/o11y_instrumentation"
import { ClipboardValues } from "./clipboardHelpers"
import { RangeIndexes, getPastedValues, serializeSelectedCells } from "./copyAndPasteHelpers"
import {
  Index,
  getErasedValues,
  getIsSelectionRectangular,
  getSelectedCells,
  getSelectionBounds,
  removeIndexFromSelection,
  tryFocusCell,
} from "./selectionHelpers"

/**
 * Returns a rectangular selection and remove index cells.
 * @param instance react-table instance
 * @param selectedCells array of selected indexes
 * @returns array of selected indexes
 */
export const getCutSelection = <D extends object>(
  instance: TableInstance<D>,
  selectedCells: Index[],
) => {
  const editableSelectedCells = selectedCells.filter((index) => isEditableCell(index, instance))

  if (!getIsSelectionRectangular(editableSelectedCells)) return []

  return editableSelectedCells
}

/**
 * Paste values from cut selection into the table if editing is enabled.
 * @param instance react-table instance
 */
export const pasteFromCut = async <D extends object>(
  instance: TableInstance<D>,
  clipboardValues?: ClipboardValues,
) => {
  const { dispatch } = instance
  const { copiedCells, scrollElement, selectedCells, selectionSet } = instance.getState()

  if (!getIsSelectionRectangular(selectedCells)) return

  const clipboardText = serializeSelectedCells(copiedCells, instance)
  const pastedAreaIndexes = getCutPastedAreaIndexes(instance)
  const { cutChanges, erasedIndexes } = getCutChanges(copiedCells, pastedAreaIndexes)
  const pasted = getPastedValues(clipboardText, pastedAreaIndexes, instance)
  const erased = getErasedValues(erasedIndexes, instance)

  // Note: this callback is deprecated
  instance.onRowCreated?.(pasted.extraRows)

  try {
    await instance._handleBulkChange({
      cutChanges,
      dirtyCells: merge(pasted.dirtyCells, erased.dirtyCells),
      extraRows: pasted.extraRows,
      extraData: clipboardValues?.json,
      fromSelection: copiedCells,
      touchedCells: pasted.touchedCells,
      type: "PASTE",
    })

    if (actions.editingHistoryAdd) {
      dispatch({
        type: actions.editingHistoryAdd,
        event: [...erased.historyEvent, ...pasted.historyEvent],
      })
    }

    const { start: anchorIndex, end: navigationIndex } = pastedAreaIndexes
    selectionSet({ anchorIndex, navigationIndex })

    tryFocusCell(anchorIndex, scrollElement)
  } catch (error) {
    ErrorTracer.notify(error as any, "Unhandled error for bulk change event")
    console.error("Unhandled error for bulk change event", error)
  }
}

/**
 * Returns start and end indexes to paste, forcing the current selection to have
 * the same dimensions as the cut selection.
 * @param instance react-table instance
 */
export const getCutPastedAreaIndexes = <D extends object>(
  instance: TableInstance<D>,
): RangeIndexes => {
  const { copiedCells, selectedCells } = instance.getState()

  const cutBounds = getSelectionBounds(copiedCells)
  const rowCount = cutBounds.maxRow - cutBounds.minRow
  const columnCount = cutBounds.maxCol - cutBounds.minCol

  const { minCol, minRow } = getSelectionBounds(removeIndexFromSelection(selectedCells, instance))
  const maxRow = minRow + rowCount
  const maxCol = minCol + columnCount
  const start: Index = [minRow, minCol]
  const end: Index = [maxRow, maxCol]

  const canPaste = getSelectedCells(start, end).every((index) => isEditableCell(index, instance))

  if (!canPaste) {
    throw new Error("Cannot paste on read-only columns")
  }

  if (maxCol > instance.visibleColumns.length - 1) {
    throw new Error("Cannot paste outside table bounds")
  }

  return { start, end }
}

/**
 * Retuns the list of indexes moved and erased when cutting and pasting
 * @param copiedCells array of selected indexes to cut
 * @param pastedAreaIndexes start and end indexes to paste
 */
const getCutChanges = (copiedCells: Index[], pastedAreaIndexes: RangeIndexes) => {
  const selectedCellsAfterPaste = getSelectedCells(pastedAreaIndexes.start, pastedAreaIndexes.end)

  const erasedIndexes: Index[] = []
  const cutChanges = copiedCells.map((fromIndex, i) => {
    const erased = !selectedCellsAfterPaste.find((index) => isEqual(index, fromIndex))
    if (erased) erasedIndexes.push(fromIndex)

    return { fromIndex, toIndex: selectedCellsAfterPaste[i] }
  })

  return { cutChanges, erasedIndexes }
}

const isEditableCell = <D extends object>(
  [rowIndex, colIndex]: Index,
  instance: TableInstance<D>,
) => {
  const cell = instance.rows[rowIndex].cells[colIndex]
  return cell?.column.getCanEdit(cell)
}
