import { create, useStore } from "zustand"
import { subscribeWithSelector } from "zustand/middleware"
import { Index } from "shared/table-v2/types"
import { EqualityFn, Selector, useTableStore } from "../store"
import { getSelectedCells } from "./selectionHelpers"
import { RangeSelectionMode } from "./types"

type State = {
  /** Whether the user is dragging to select */
  dragging: boolean
  /** The currently focused cell */
  focusIndex: Index | null
  /** Whether the sync should force focus in the DOM when focusIndex changes */
  forceFocus: boolean
  /** Whether it's a cell selection, row selection or column selection */
  mode: RangeSelectionMode | null
  /** The index of the current selection's corner opposite the focus index */
  navigationIndex: Index | null
  /**
   * List of currently selected cells.
   * When selecting an entire row or column, Infinity is used to represent all cells.
   */
  selectedCells: Index[]
}

type Actions = {
  beginDrag: (mode: RangeSelectionMode) => void
  endDrag: () => void
  extend: (cursor: Index) => void
  forceSelection: (selection: Partial<State>) => void
  selectCell: (index: Index, mode?: RangeSelectionMode | null) => void
  updateDrag: (cursor: Index) => void
}

export type SelectionState = State & Actions

export const createSelectionStore = () =>
  create(
    subscribeWithSelector<SelectionState>((set) => ({
      // State
      dragging: false,
      focusIndex: null,
      mode: null,
      navigationIndex: null,
      selectedCells: [],
      // Actions
      beginDrag: (mode) => set({ dragging: true, mode }),
      endDrag: () => set({ dragging: false }),
      extend: (navigationIndex) =>
        set((state) => {
          const selectedCells = getSelectedCells(state.focusIndex, navigationIndex, state.mode)
          return { navigationIndex, selectedCells }
        }),
      forceFocus: true,
      forceSelection: (selection) => set(selection),
      selectCell: (index, mode = "cell") =>
        set((state) => {
          const selectedCells = getSelectedCells(index, index, state.mode)
          return {
            focusIndex: index,
            forceFocus: true,
            mode,
            navigationIndex: index,
            selectedCells,
          }
        }),
      updateDrag: (navigationIndex) =>
        set((state) => {
          const selectedCells = getSelectedCells(state.focusIndex, navigationIndex, state.mode)
          return { navigationIndex, selectedCells }
        }),
    })),
  )

export function useSelectionStore<T>(
  selector: Selector<SelectionState, T>,
  equals?: EqualityFn<T>,
) {
  const store = useTableStore("selection")
  return useStore(store, selector, equals)
}
