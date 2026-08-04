import React, { PropsWithChildren, useEffect } from "react"
import { useDraggable } from "@dnd-kit/core"
import { DragItem } from "./types"
import styles from "./Draggable.module.scss"

export type DraggableProps<T extends DragItem> = PropsWithChildren<{
  data: Omit<T, "type">
  enabled?: boolean
  type: T["type"]
}>

export const Draggable = <T extends DragItem>(props: DraggableProps<T>) => {
  return props.enabled ? <DraggableConnector {...props} /> : <>{props.children}</>
}

export const DraggableConnector = <T extends DragItem>({
  children,
  data,
  type,
}: DraggableProps<T>) => {
  const { attributes, listeners, isDragging, setNodeRef } = useDraggable({
    id: data.id,
    data: { ...data, type },
  })

  // set cursor to grabbing hand when dragging item
  useEffect(() => {
    document.body.style.cursor = isDragging ? "grabbing" : "auto"
  }, [isDragging])

  return (
    <div className={styles.draggable} draggable ref={setNodeRef} {...listeners} {...attributes}>
      {children}
    </div>
  )
}
