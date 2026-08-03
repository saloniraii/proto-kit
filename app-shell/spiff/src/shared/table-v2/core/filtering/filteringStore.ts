import { create, useStore } from "zustand"
import { EqualityFn, Selector, useTableStore } from "../store"

type State = {
  /** Column ID to show the custom filter input for. */
  showFilterInputFor: string | null
}

type Actions = {
  closeFilterInput: () => void
  openFilterInput: (columnId: string) => void
}

type FilteringState = State & Actions

export const createFilteringStore = () =>
  create<FilteringState>((set) => ({
    // State
    showFilterInputFor: null,
    // Actions
    closeFilterInput: () => set({ showFilterInputFor: null }),
    openFilterInput: (columnId: string) => set({ showFilterInputFor: columnId }),
  }))

export function useFilteringStore<T>(
  selector: Selector<FilteringState, T>,
  equals?: EqualityFn<T>,
) {
  const store = useTableStore("filtering")
  return useStore(store, selector, equals)
}
