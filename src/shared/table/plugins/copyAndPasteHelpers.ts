import { groupBy, isArray, isEmpty, isObject, isString, isUndefined } from "lodash"
import { Cell, ColumnInstance, Row, TableInstance, actions } from "react-table"
import {
  CellsHistoryEvent,
  createHistoryEvent,
} from "../../../scenes/in_app/users/index/QuotasTable/useEditingHistory"
import { ClipboardExtraValues, getClipboardContents, setClipboard } from "./clipboardHelpers"
import { pasteFromCut } from "./cutAndPasteHelpers"
import { Index, removeIndexFromSelection, tryFocusCell } from "./selectionHelpers"
import { BulkChangeEvent } from "./useCellEditing"

export type RangeIndexes = {
  end: Index
  start: Index
}

export type SelectionIndexes = {
  anchor: Index
  navigation: Index | null
}

type GetPastedEndIndexArguments = {
  clipboardCount: number
  selectedEndIndex: number
  selectedStartIndex: number
}

/**
 * Convert values in selection to strings.
 * @param selectedCells array of selected indeces
 * @param instance react-table instance
 */
export const serializeSelectedCells = <D extends object>(
  selectedCells: Index[],
  instance: Pick<TableInstance<D>, "rows" | "visibleColumns">,
) => {
  const { rows, visibleColumns } = instance

  const selectedCellsByRow = selectedCells.reduce((obj: Record<number, number[]>, [row, col]) => {
    obj[row] = obj[row] ? [...obj[row], col] : [col]
    return obj
  }, {})

  return rows
    .filter((row) => selectedCellsByRow[row.index])
    .map((row) =>
      visibleColumns
        .filter((_, colIndex) => selectedCellsByRow[row.index].includes(colIndex))
        .map((column) => formatToClipboard(row.values[column.id], column, row)),
    )
}

export const serializeSelectedDataCells = <D extends object>(
  selectedCells: Index[],
  instance: TableInstance<D>,
) => {
  const { rows, visibleColumns } = instance
  const rowById = groupBy(rows, "index")

  const values = selectedCells.reduce<ClipboardExtraValues["values"]>((arr, [rowId, columnId]) => {
    const [row] = rowById[rowId]
    const column = visibleColumns[columnId]
    const value = row.values[column.id]

    if (column.toClipboard) {
      const clipboardValue = column.toClipboard(value, column, row)
      if (isObject(clipboardValue)) arr.push(clipboardValue.data)
    }

    return arr
  }, [])

  return values.length ? values : undefined
}

/**
 * Copies all selected cells to clipboard.
 * @param instance react-table instance
 */
export const copyToClipboard = <D extends object>(
  instance: TableInstance<D>,
  isCutting: boolean = false,
) => {
  const state = instance.getState()
  const selectedCells = removeIndexFromSelection(state.selectedCells, instance)
  const valuesPerRow = serializeSelectedCells(selectedCells, instance)
  const text = valuesPerRow.map((row) => row.join("\t")).join("\n")

  const cellsMetadata = serializeSelectedDataCells(selectedCells, instance)
  const data = cellsMetadata
    ? {
        isCutting,
        values: cellsMetadata,
        fromSelection: selectedCells,
      }
    : undefined

  setClipboard(text, data)
}

/**
 * Returns true if pasted values are the same as the selection.
 */
export const isPasteFromSelection = <D extends object>(
  clipboardText: string,
  selectedCells: Index[],
  instance: TableInstance<D>,
) => {
  const clipboardTextString = clipboardText.replace(/\r/g, "")
  const serializedValues = serializeSelectedCells(selectedCells, instance)
  const text = serializedValues.map((row) => row.join("\t")).join("\n")

  return text === clipboardTextString
}

/**
 * Paste values from the clipboard into the table if editing is enabled.
 * @param instance react-table instance
 */
export const pasteFromClipboard = async <D extends object>(
  instance: TableInstance<D>,
  pasteType?: BulkChangeEvent["type"],
) => {
  const { getState, visibleColumns, dispatch } = instance
  const { anchorIndex, copiedCells, isCutting, navigationIndex, scrollElement, selectionSet } =
    getState()

  const clipboardValues = await getClipboardContents()

  if (isCutting && isPasteFromSelection(clipboardValues.text, copiedCells, instance)) {
    return pasteFromCut(instance, clipboardValues)
  }

  if (!anchorIndex) return
  const originalSelection = { anchor: anchorIndex, navigation: navigationIndex }

  const clipboardTextString = clipboardValues.text.replace(/\r/g, "")
  const clipboardText = clipboardTextString.split("\n").map((row) => row.split("\t"))

  const tableColumnCount = visibleColumns.length

  const pastedAreaIndexes = getPastedAreaIndexes({
    selectionIndexes: originalSelection,
    clipboardRowCount: clipboardText.length,
    clipboardColCount: clipboardText[0].length,
    tableColumnCount,
    hasIndexColumn: instance.visibleColumns.some((column) => column.isIndex),
  })

  const pastedCells = getPastedValues(clipboardText, pastedAreaIndexes, instance)

  // Do nothing if the paste resulted in no changes
  if (isEmpty(pastedCells.dirtyCells) && isEmpty(pastedCells.touchedCells)) return

  // Note: this callback is deprecated
  instance.onRowCreated?.(pastedCells.extraRows)

  instance._handleBulkChange({
    dirtyCells: pastedCells.dirtyCells,
    extraRows: pastedCells.extraRows,
    extraData: clipboardValues.json,
    fromSelection: isPasteFromSelection(clipboardValues.text, copiedCells, instance)
      ? copiedCells
      : undefined,
    touchedCells: pastedCells.touchedCells,
    type: pasteType || "PASTE",
  })

  if (actions.editingHistoryAdd) {
    dispatch({
      type: actions.editingHistoryAdd,
      event: pastedCells.historyEvent,
    })
  }

  const selectionDirections = getSelectionDirections(originalSelection)
  const selectionAfterPasteIndexes = getSelectionAfterPasteIndexes({
    pastedAreaIndexes,
    selectionDirections,
  })

  selectionSet({
    anchorIndex: selectionAfterPasteIndexes.anchor,
    navigationIndex: selectionAfterPasteIndexes.navigation,
  })
  tryFocusCell(selectionAfterPasteIndexes.anchor, scrollElement)
}

export const getPastedValues = <D extends object>(
  values: string[][],
  pastedAreaIndexes: RangeIndexes,
  instance: TableInstance<D>,
) => {
  const { rows } = instance

  // Compute a draft row for ever extra pasted row after the end of the table
  const draftRowsNeeded = pastedAreaIndexes.end[0] - rows.length + 1

  const pastedCells = getPastedCells({
    instance,
    pastedAreaIndexes,
    clipboardText: values,
    rows,
  })

  const templateCells = getTemplateCells({ rows, pastedAreaIndexes })
  const extraRows = getExtraRows({
    extraClipboardRows: draftRowsNeeded > 0 ? values.slice(-draftRowsNeeded) : [],
    templateCells,
  })

  return { ...pastedCells, extraRows }
}

// private

const getTiledIndex = (currentIndex: number, width: number) => currentIndex % width

const formatToClipboard = <D extends object>(
  value: any,
  column: ColumnInstance<D>,
  row: Row<D>,
): string => {
  if (column.toClipboard) {
    const clipboardValue = column.toClipboard(value, column, row)
    if (isString(clipboardValue)) return clipboardValue
    if (isObject(clipboardValue) && clipboardValue.value)
      return defaultFormatToClipboard(clipboardValue.value)
  }
  return defaultFormatToClipboard(value)
}

export const defaultFormatToClipboard = (value: any): string => {
  const isObjectValue = typeof value === "object" && value !== null

  if (isObjectValue && "amount" in value) return value.amount ?? ""
  if (isObjectValue && "record_type" in value) return value.record_type || ""
  if (typeof value === "boolean") return value ? "=true" : "=false"

  if (isArray(value)) {
    return value
      .map((item) =>
        isArray(item) ? `[${defaultFormatToClipboard(item)}]` : defaultFormatToClipboard(item),
      )
      .join(",")
  }

  return value ?? ""
}

export const formatFromClipboard = <D extends object>(value: string, cell: Maybe<Cell<D>>): any => {
  if (cell && typeof cell === "object" && "column" in cell) {
    const { column } = cell
    if (column.fromClipboard) return column.fromClipboard(value, cell)
  }
  return defaultClipboardBehavior(value)
}

export const defaultClipboardBehavior = (value: string): string | boolean => {
  // Excel uses the boolean words in all caps to represent logical values
  if (["TRUE", "FALSE"].includes(value)) return value === "TRUE"
  if (["=true", "=false"].includes(value)) return value === "=true"

  try {
    const parsedValue = JSON.parse(value)
    // Allows user to paste strings with quotation marks like `"Hello, world!"`
    return typeof parsedValue === "string" ? value : parsedValue
  } catch {
    return value
  }
}

const getPastedCells = <D extends object>({
  instance,
  pastedAreaIndexes,
  rows,
  clipboardText: copiedRowsCols,
}: {
  clipboardText: string[][]
  instance: TableInstance<D>
  pastedAreaIndexes: RangeIndexes
  rows: Row<D>[]
}) => {
  let copiedRowIndex = 0
  let copiedColIndex = 0
  // Used to navigate the clipboard text pattern (repeats pattern as needed)
  const getNextClipboardRow = (currentIndex: number) =>
    isUndefined(copiedRowsCols[currentIndex + 1]) ? 0 : currentIndex + 1
  const getNextClipboardCol = (currentIndex: number) =>
    isUndefined(copiedRowsCols[copiedRowIndex][currentIndex + 1]) ? 0 : currentIndex + 1

  const { start: pastedAreaStartIndex, end: pastedAreaEndIndex } = pastedAreaIndexes

  const [firstRowIndex, firstColIndex] = pastedAreaStartIndex
  const [rowPatternEndIndex, colPatternEndIndex] = pastedAreaEndIndex

  // Build dirty rows
  const tableRowEndIndex = rows.length - 1
  const clampedRowEndIndex =
    rowPatternEndIndex < tableRowEndIndex ? rowPatternEndIndex : tableRowEndIndex

  let dirtyCells: Record<string, Partial<D>> = {}
  let touchedCells: Record<string, Partial<D>> = {}
  const historyEvent: CellsHistoryEvent<D> = []

  // Loops through row
  for (let rowIndex = firstRowIndex; rowIndex <= clampedRowEndIndex; rowIndex++) {
    if (rows[rowIndex] && !rows[rowIndex].getRowProps) instance.prepareRow(rows[rowIndex])

    const rowId = rows[rowIndex].id
    const dirtyRow: Partial<D> = {}
    const touchedRow: Partial<D> = {}
    // Loops through Cols
    for (let colIndex = firstColIndex; colIndex <= colPatternEndIndex; colIndex++) {
      const cell: Cell<D> = rows[rowIndex].cells[colIndex]
      const columnId = cell?.column.id
      const canEdit = cell ? cell.column.getCanEdit(cell) : false
      const clipboardValue = formatFromClipboard(
        copiedRowsCols[copiedRowIndex][copiedColIndex],
        cell,
      )
      if (canEdit && cell.originalValue === clipboardValue) {
        touchedRow[columnId as keyof D] = clipboardValue
      } else if (canEdit) {
        historyEvent.push(
          createHistoryEvent({
            rowId,
            cell,
            previousValue: cell.value,
            newValue: clipboardValue,
          }),
        )
        dirtyRow[columnId as keyof D] = clipboardValue
      }
      copiedColIndex = getNextClipboardCol(copiedColIndex)
    }
    copiedRowIndex = getNextClipboardRow(copiedRowIndex)
    copiedColIndex = 0

    if (!isEmpty(dirtyRow)) {
      dirtyCells = { ...dirtyCells, [rowId]: dirtyRow }
    }
    if (!isEmpty(touchedRow)) {
      touchedCells = { ...touchedCells, [rowId]: touchedRow }
    }
  }

  return {
    dirtyCells,
    touchedCells,
    historyEvent,
  }
}

export const getPastedEndIndex = ({
  clipboardCount,
  selectedEndIndex,
  selectedStartIndex,
}: GetPastedEndIndexArguments) => {
  const selectedCount = selectedEndIndex - selectedStartIndex + 1
  if (selectedCount < clipboardCount) {
    // Adjusting the index when the selection is less than the clipboard size
    return selectedStartIndex + clipboardCount - 1
  }
  // Adjusting the index for truncated paste
  return selectedEndIndex - (selectedCount % clipboardCount)
}

export const getSelectionDirections = (selectionIndexes: SelectionIndexes): [boolean, boolean] => {
  const { anchor, navigation } = selectionIndexes
  const [rowAnchorIndex, colAnchorIndex] = anchor
  const [rowNavigationIndex, colNavigationIndex] = navigation || anchor

  const topToBottom = rowNavigationIndex >= rowAnchorIndex
  const leftToRight = colNavigationIndex >= colAnchorIndex

  return [topToBottom, leftToRight]
}

export const getPastedAreaIndexes = ({
  selectionIndexes: { anchor, navigation },
  clipboardRowCount,
  clipboardColCount,
  tableColumnCount,
  hasIndexColumn,
}: {
  clipboardColCount: number
  clipboardRowCount: number
  hasIndexColumn: boolean
  selectionIndexes: SelectionIndexes
  tableColumnCount: number
}): RangeIndexes => {
  const [rowAnchorIndex, colAnchorIndex] = anchor
  const [rowNavigationIndex, colNavigationIndex] = navigation || anchor

  const [isRowSelectionForward, isColSelectionForward] = getSelectionDirections({
    anchor,
    navigation,
  })

  // ROW
  const rowSelectedStartIndex = isRowSelectionForward ? rowAnchorIndex : rowNavigationIndex
  const rowSelectedEndIndex = isRowSelectionForward ? rowNavigationIndex : rowAnchorIndex

  // rowEndIndex is the end index where pasting is terminated
  const rowEndIndex = getPastedEndIndex({
    clipboardCount: clipboardRowCount,
    selectedEndIndex: rowSelectedEndIndex,
    selectedStartIndex: rowSelectedStartIndex,
  })

  // Column first and last indexes (In case selection is not left to right)
  let colSelectedStartIndex = isColSelectionForward ? colAnchorIndex : colNavigationIndex
  let colSelectedEndIndex = isColSelectionForward ? colNavigationIndex : colAnchorIndex

  if (hasIndexColumn) {
    /*
      If there is an index column within the selection, we can ignore it and start
      the paste from first non-index column. We already removed the index col from
      the clipboard when copying.
    */
    if (colSelectedStartIndex === 0) colSelectedStartIndex = 1
    if (colSelectedEndIndex === 0) colSelectedEndIndex = 1
  }

  const unClampedColEndIndex = getPastedEndIndex({
    clipboardCount: clipboardColCount,
    selectedEndIndex: colSelectedEndIndex,
    selectedStartIndex: colSelectedStartIndex,
  })
  const colEndIndex =
    unClampedColEndIndex < tableColumnCount - 1 ? unClampedColEndIndex : tableColumnCount - 1

  return {
    start: [rowSelectedStartIndex, colSelectedStartIndex],
    end: [rowEndIndex, colEndIndex],
  }
}

export const getSelectionAfterPasteIndexes = ({
  pastedAreaIndexes,
  selectionDirections,
}: {
  pastedAreaIndexes: RangeIndexes
  selectionDirections: [boolean, boolean]
}): SelectionIndexes => {
  const [isRowSelectionForward, isColSelectionForward] = selectionDirections
  const [rowStartIndex, colStartIndex] = pastedAreaIndexes.start
  const [rowEndIndex, colEndIndex] = pastedAreaIndexes.end

  return {
    anchor: [
      isRowSelectionForward ? rowStartIndex : rowEndIndex,
      isColSelectionForward ? colStartIndex : colEndIndex,
    ],
    navigation: [
      isRowSelectionForward ? rowEndIndex : rowStartIndex,
      isColSelectionForward ? colEndIndex : colStartIndex,
    ],
  }
}

export const getTemplateCells = <D extends object>({
  rows,
  pastedAreaIndexes,
}: {
  pastedAreaIndexes: RangeIndexes
  rows: Row<D>[]
}) => {
  const templateRow = rows[rows.length - 1]
  return templateRow.cells.slice(pastedAreaIndexes.start[1], pastedAreaIndexes.end[1] + 1)
}

export const getExtraRows = <D extends {}>({
  extraClipboardRows,
  templateCells,
}: {
  extraClipboardRows: string[][]
  templateCells: Cell<D>[]
}) => {
  const getTiledColumnIndex = (index: number) => getTiledIndex(index, extraClipboardRows[0].length)

  return extraClipboardRows.map((copiedRow) => {
    const draftRow = templateCells.reduce((acc, templateCell, cellIndex) => {
      const copiedValue = copiedRow[getTiledColumnIndex(cellIndex)]

      if (templateCell.column.disableEditing) return acc

      return {
        ...acc,
        [templateCell.column.id]: formatFromClipboard(copiedValue, templateCell),
      }
    }, {})
    return draftRow
  })
}
