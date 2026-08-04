import { create, useStore } from "zustand"
import { EqualityFn, Selector, useTableStore } from "../store"
import { ContextMenuOption } from "./types"

type State = {
  /** The mouse event that triggered the context menu */
  event: MouseEvent | null
  /** Indicates whether the context menu is currently open */
  open: boolean
  /** The list of options to show for the context menu */
  options: ContextMenuOption[]
}

type Actions = {
  closeContextMenu: () => void
  openContextMenu: (event: MouseEvent, options: ContextMenuOption[]) => void
}

type ContextMenuState = State & Actions

export const createContextMenuStore = () =>
  create<ContextMenuState>((set) => ({
    // State
    event: null,
    open: false,
    options: [],
    // Actions
    openContextMenu: (event, options) => set({ event, open: true, options }),
    closeContextMenu: () => set({ event: null, open: false, options: [] }),
  }))

export function useContextMenuStore<T>(
  selector: Selector<ContextMenuState, T>,
  equals?: EqualityFn<T>,
) {
  const store = useTableStore("contextMenu")
  return useStore(store, selector, equals)
}
