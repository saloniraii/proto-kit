import React from "react"
import { DragItem, DragItemType, DropTarget } from "./types"
import styles from "./DropLayer.module.scss"

type DropLayerProps = {
  dropTarget: DropTarget | null
  item: DragItem | null
}

export const DropLayer = ({ dropTarget, item }: DropLayerProps) => {
  if (!dropTarget || !item) return null

  const getDropLayerStyle = () => {
    switch (item.type) {
      case DragItemType.Column: {
        const direction = dropTarget.getIndex() > item.getIndex() ? 1 : -1
        const isFirstColumn = dropTarget.getIsFirstColumn("center")

        return {
          height: "calc(var(--header-height) + var(--body-height))",
          left:
            dropTarget.getStart() +
            (direction === 1 ? dropTarget.getSize() : 0) +
            // shift 1px to the right so it's not covered by a sticky element
            (isFirstColumn ? 1 : 0),
        }
      }
      default:
        console.warn(`Unhandled getDropLayerStyle for ${item.type}`)
    }
  }

  return <div className={styles.dropLayer} style={getDropLayerStyle()} />
}
