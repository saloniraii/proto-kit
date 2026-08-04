import { RefObject, useEffect } from "react"
import { isEqual } from "lodash"
import { throttleRaf } from "utilities/throttleRaf"
import { useTableStore } from "../store"
import { focusCell } from "./focusCell"
import { SelectionState } from "./selectionStore"

/** Try to focus the cell in the DOM when focus state changes */
export const useSyncFocusStateToDOM = (tableRef: RefObject<HTMLElement>) => {
  const selectionStore = useTableStore("selection")

  useEffect(() => {
    const syncFocus = throttleRaf(
      ({ focusIndex, forceFocus }: Pick<SelectionState, "focusIndex" | "forceFocus">) => {
        if (focusIndex && forceFocus) focusCell(tableRef, focusIndex)
      },
    )

    return selectionStore.subscribe(
      (state) => ({ focusIndex: state.focusIndex, forceFocus: state.forceFocus }),
      syncFocus,
      {
        equalityFn: isEqual,
      },
    )
  }, [selectionStore, tableRef])
}
