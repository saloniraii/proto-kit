import { RefObject, useEffect } from "react"
import { useTableStore } from "../store"
import { getFocusIndex } from "./getFocusIndex"
import { getSelectionMode } from "./getSelectionMode"

/** Update state if needed when DOM focus moves */
export const useSyncDOMFocusToState = (tableRef: RefObject<HTMLElement>) => {
  const tableElement = tableRef.current
  const selectionStore = useTableStore("selection")

  useEffect(() => {
    const handleFocus = (e: FocusEvent) => {
      const state = selectionStore.getState()

      const mode = state.dragging ? state.mode : getSelectionMode(e.target)
      const index = getFocusIndex(e, mode)

      if (!index) return

      state.selectCell(index, mode)
    }

    tableElement?.addEventListener("focusin", handleFocus)

    return () => {
      tableElement?.removeEventListener("focusin", handleFocus)
    }
  }, [selectionStore, tableElement])
}
