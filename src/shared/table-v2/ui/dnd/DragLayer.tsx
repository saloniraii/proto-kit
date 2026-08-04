import React from "react"
import { DragOverlay } from "@dnd-kit/core"
import { restrictToFirstScrollableAncestor, restrictToHorizontalAxis } from "@dnd-kit/modifiers"
import { DragItem, DragItemType } from "./types"
import layers from "../layers.module.scss"
import styles from "./DragLayer.module.scss"

type DragLayerProps = {
  item: DragItem | null
}

export const DragLayer = ({ item }: DragLayerProps) => {
  const getDragLayerStyle = () => {
    if (!item) return

    switch (item.type) {
      case DragItemType.Column:
        return { height: "var(--table-height)", width: item.getSize() }
      default:
        console.warn(`Unhandled getDragLayerStyle for ${item.type}`)
    }
  }

  const getDragLayerContent = () => {
    switch (item?.type) {
      case DragItemType.Column:
        return <div style={{ padding: item.columnDef.padding ?? "0 16px" }}>{item.getLabel()}</div>
      default:
        return null
    }
  }

  const getModifiers = () => {
    switch (item?.type) {
      case DragItemType.Column:
        return [restrictToFirstScrollableAncestor, restrictToHorizontalAxis]
      default:
    }
  }

  return (
    <DragOverlay dropAnimation={null} modifiers={getModifiers()} zIndex={+layers.dragLayerZIndex}>
      <div className={styles.dragLayer} style={getDragLayerStyle()}>
        {item && <div className={styles[item.type]}>{getDragLayerContent()}</div>}
      </div>
    </DragOverlay>
  )
}
