import React from "react"
import { DragOverlay as LibDragOverlay, DragOverlayProps } from "@dnd-kit/core"
import { createPortal } from "react-dom"
import { MAX_Z_INDEX } from "design_system/lib/constants"

/**
 * DragOverlay that is rendered into a max-z-index portal to ensure it's compatible with modals.
 */
export const PortalledDragOverlay = (props: DragOverlayProps) => {
  return createPortal(<LibDragOverlay zIndex={MAX_Z_INDEX} {...props} />, document.body)
}
