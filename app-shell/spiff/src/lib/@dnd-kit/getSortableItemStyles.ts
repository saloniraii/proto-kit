import { CSSProperties } from "react"
import { useSortable } from "@dnd-kit/sortable"

type getSortableItemStylesArgs = {
  /**
   * Pass `false` if you're not using a `DragOverlay` component and would like
   * the currently dragging item to remain visible.
   * @default true
   */
  hasDragOverlay?: boolean
  /** Is this item currently being dragged? */
  isDragging: boolean
} & Pick<ReturnType<typeof useSortable>, "transform" | "transition">

/**
 * Returns styles commonly used for sortable list items built with @dnd-kit.
 * They are applied to every item so that they shuffle around as a dragged item
 * is hovered over them, as well as to the dragged item itself.
 */
export const getSortableItemStyles = ({
  hasDragOverlay = true,
  isDragging,
  transform,
  transition,
}: getSortableItemStylesArgs): CSSProperties => {
  const visibility = isDragging && hasDragOverlay ? "hidden" : "visible"

  if (!transform) return { visibility }

  return {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    transition,
    position: "relative",
    visibility,
    zIndex: 1,
  }
}
