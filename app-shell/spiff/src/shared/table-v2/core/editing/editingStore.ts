import { create, useStore } from "zustand"
import { subscribeWithSelector } from "zustand/middleware"
import { EqualityFn, Selector, useTableStore } from "../store"

export type EditMode = null | "normal" | "quick"

export type EditingState = {
  cellEditingIds: Set<string>
  editMode: EditMode
  finishEditing: (cellIds: string | string[]) => void
  startEditing: (cellId: string, editMode?: EditMode) => void
}

export const createEditingStore = () =>
  create(
    subscribeWithSelector<EditingState>((set) => ({
      cellEditingIds: new Set(),
      editMode: null,
      finishEditing: (cellIds: string | string[]) =>
        set((prev) => {
          const cellEditingIds = new Set(prev.cellEditingIds)

          if (Array.isArray(cellIds)) {
            cellIds.forEach((cellId) => cellEditingIds.delete(cellId))
          } else {
            cellEditingIds.delete(cellIds)
          }

          return { cellEditingIds, editMode: null }
        }),
      startEditing: (cellId, editMode = "normal") =>
        set((prev) => {
          const cellEditingIds = new Set(prev.cellEditingIds)
          cellEditingIds.add(cellId)
          return { cellEditingIds, editMode }
        }),
    })),
  )

export function useEditingStore<T>(selector: Selector<EditingState, T>, equals?: EqualityFn<T>) {
  const store = useTableStore("editing")
  return useStore(store, selector, equals)
}
