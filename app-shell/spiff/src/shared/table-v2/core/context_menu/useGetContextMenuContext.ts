import { useCallback } from "react"
import { RowData, Table } from "@tanstack/react-table"
import { uniqBy } from "lodash"
import { SelectionState, getInSelection, getIsRangeSelection, getSelectionMode } from "../selection"
import { useTableStore } from "../store"
import { ContextMenuOptionsContext } from "./types"
import { useGetDefaultOptions } from "./useGetDefaultOptions"
// a change
export const useGetContextMenuContext = <TData extends RowData>(table: Table<TData>) => {
  const selectionStore = useTableStore("selection")

  const getDefaultOptions = useGetDefaultOptions()

  return useCallback(
    (target: Element | null): ContextMenuOptionsContext<TData> => {
      const colIndex = target?.closest("[aria-colindex]")?.getAttribute("aria-colindex")
      const rowIndex = target?.closest("[aria-rowindex]")?.getAttribute("aria-rowindex")

      const selectionState = selectionStore.getState()

      const { rangeSelection, rangeSelectionMode } = getRangeSelectionContext(
        target,
        selectionState,
      )

      const isSingleRow = uniqBy(rangeSelection, "0").length <= 1
      const isSingleColumn = uniqBy(rangeSelection, "1").length <= 1

      // if single row/column/cell is selected
      const row = rowIndex && isSingleRow ? table.getCoreRowModel().rows[+rowIndex] : null
      const column = colIndex && isSingleColumn ? table.getLeafHeaders()[+colIndex].column : null
      const cell = row && column ? row.getVisibleCells()[column.getIndex()] : null

      const context = { cell, column, rangeSelection, rangeSelectionMode, row, table }

      const defaultOptions = getDefaultOptions(context)

      return { ...context, defaultOptions }
    },
    [getDefaultOptions, selectionStore, table],
  )
}

/** Checks if right-click happened inside a range selection */
const getRangeSelectionContext = (target: Element | null, selectionState: SelectionState) => {
  const inSelection = getInSelection(target, selectionState)
  const isRangeSelection = getIsRangeSelection(selectionState)
  const rangeSelection = inSelection && isRangeSelection ? selectionState.selectedCells : null
  const rangeSelectionMode = inSelection ? selectionState.mode : getSelectionMode(target)
  return { rangeSelection, rangeSelectionMode }
}
