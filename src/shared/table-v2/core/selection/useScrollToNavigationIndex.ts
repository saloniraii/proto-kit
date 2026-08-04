import { useEffect } from "react"
import { isEqual } from "lodash"
import { throttleRaf } from "utilities/throttleRaf"
import { useTableStore } from "../store"
import { ScrollToIndex } from "../virtualization"
import { SelectionState } from "./selectionStore"

/**
 * Auto scroll the table when navigating or drawing a selection with the keyboard
 */
export const useScrollToNavigationIndex = (scrollToIndex: ScrollToIndex) => {
  const selectionStore = useTableStore("selection")

  useEffect(() => {
    const scroll = throttleRaf(
      ({
        dragging,
        mode,
        navigationIndex,
      }: Pick<SelectionState, "dragging" | "mode" | "navigationIndex">) => {
        if (!navigationIndex) return
        if (dragging) return

        switch (mode) {
          case "row":
            return scrollToIndex(navigationIndex[0])
          default:
            return scrollToIndex(...navigationIndex)
        }
      },
    )

    return selectionStore.subscribe(
      (state) => ({
        dragging: state.dragging,
        mode: state.mode,
        navigationIndex: state.navigationIndex,
      }),
      scroll,
      {
        equalityFn: isEqual,
      },
    )
  }, [scrollToIndex, selectionStore])
}
