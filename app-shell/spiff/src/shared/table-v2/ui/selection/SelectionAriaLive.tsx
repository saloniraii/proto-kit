import React from "react"
import { useSelectionStore } from "shared/table-v2/core"
import { useTranslation } from "src/i18n"

/** Announces selection changes to assistive technologies. */
export const SelectionAriaLive = () => {
  const { t } = useTranslation("shared", { keyPrefix: "table" })

  const dragging = useSelectionStore((state) => state.dragging)
  const count = useSelectionStore((state) => state.selectedCells.length)
  const mode = useSelectionStore((state) => state.mode)

  const getAriaLabel = () => {
    switch (mode) {
      case "row":
        return t("rowSelectionCount", { count })
      default:
        return t("selectionCount", { count })
    }
  }

  return <div aria-busy={dragging} aria-label={getAriaLabel()} role="status" />
}
