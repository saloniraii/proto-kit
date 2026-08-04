import { useMemo } from "react"
import { RowData, Table } from "@tanstack/react-table"
import { Index } from "shared/table-v2/types"
import { useGetLatest } from "utilities/useGetLatest"
import { useTableStore } from "../store"
import { ScrollToIndex } from "../virtualization"
import { findNearestCellIndex } from "./findNearestCellIndex"
import { focusCell } from "./focusCell"
import { getNextIndex, getScrollIfNearEdge, getScrollRect } from "./selectionHelpers"
import { NavigationKey, RangeSelectionMode } from "./types"
import { useMaintainFocusOnUnmounts } from "./useMaintainFocusOnUnmounts"
import { useScrollToNavigationIndex } from "./useScrollToNavigationIndex"
import { useScrollToSelectedColumn } from "./useScrollToSelectedColumn"
import { useSyncDOMFocusToState } from "./useSyncDOMFocusToState"
import { useSyncFocusStateToDOM } from "./useSyncFocusStateToDOM"
import { useSyncRowSelectionToState } from "./useSyncRowSelectionToState"
import { useSyncStateToRowSelection } from "./useSyncStateToRowSelection"

export type SelectionInstance = {
  /** Start a pointer selection */
  beginDrag: (mode: RangeSelectionMode) => void
  /** End a pointer selection */
  endDrag: () => void
  /** Extend a selection with a keypress */
  extend: (key: NavigationKey) => void
  /** Move focus between cells with a keypress */
  navigate: (key: NavigationKey) => void
  /** Restore DOM focus on `state.focusIndex` */
  restoreFocus: () => void
  /** Update a pointer selection */
  updateDrag: (event: MouseEvent) => void
}

/**
 * Provide a selection instance to the table.
 */
export const useSelection = <TData extends RowData>(
  table: Table<TData>,
  { scrollToIndex }: { scrollToIndex: ScrollToIndex },
): SelectionInstance => {
  const getTable = useGetLatest(table)
  const { tableRef } = table

  const selectionStore = useTableStore("selection")

  useScrollToSelectedColumn(table, scrollToIndex)

  useScrollToNavigationIndex(scrollToIndex)
  useSyncFocusStateToDOM(tableRef)
  useSyncDOMFocusToState(tableRef)
  useMaintainFocusOnUnmounts(tableRef)

  useSyncStateToRowSelection(table)
  useSyncRowSelectionToState(table)

  return useMemo(() => {
    let updatingDragTimer: number

    const beginDrag = (mode: RangeSelectionMode) => {
      const state = selectionStore.getState()
      state.beginDrag(mode)
    }

    const endDrag = () => {
      const state = selectionStore.getState()
      cancelAnimationFrame(updatingDragTimer)
      state.endDrag()
    }

    /**
     * If the user has dragged the mouse to the edge of the table, but stopped
     * moving the pionter, keep scrolling until they release the mouse button.
     */
    const continuouslyUpdateDrag = (e: MouseEvent) => {
      const table = getTable()
      const scrollElement = table.options.getScrollElement()
      const scrollRect = getScrollRect(table)

      const state = selectionStore.getState()

      if (!state.dragging || !scrollElement || !scrollRect) return

      const restrictAxis = state.mode === "row" ? "y" : undefined
      const [dx, dy] = getScrollIfNearEdge(e, scrollRect, { restrictAxis })
      scrollElement.scrollBy(dx, dy)
      updatingDragTimer = requestAnimationFrame(() => {
        continuouslyUpdateDrag(e)
      })

      const index = findNearestCellIndex(e, scrollRect, state.mode)

      if (!index) return

      state.updateDrag(index)
    }

    const updateDrag = (e: MouseEvent) => {
      const state = selectionStore.getState()

      if (!state.dragging) return

      cancelAnimationFrame(updatingDragTimer)
      continuouslyUpdateDrag(e)
    }

    const moveIndex = (key: string, startingIndex: Index | null) => {
      const table = getTable()
      const columnCount = table.getVisibleLeafColumns().length
      const rowCount = table.getCoreRowModel().flatRows.length

      return getNextIndex(startingIndex, key, { columnCount, rowCount })
    }

    const extend = (key: string) => {
      const state = selectionStore.getState()
      const nextIndex = moveIndex(key, state.navigationIndex)
      if (!nextIndex) return
      state.extend(nextIndex)
    }

    const navigate = (key: string) => {
      const state = selectionStore.getState()
      const nextIndex = moveIndex(key, state.focusIndex)
      if (!nextIndex) return
      state.selectCell(nextIndex, "cell")
    }

    const restoreFocus = () => {
      const { focusIndex } = selectionStore.getState()
      if (focusIndex) focusCell(tableRef, focusIndex)
    }

    return {
      beginDrag,
      endDrag,
      extend,
      navigate,
      restoreFocus,
      updateDrag,
    }
  }, [getTable, selectionStore, tableRef])
}
