import React, { PointerEvent, ReactNode } from "react"
import { DndContext, PointerSensor, useSensor, useSensors } from "@dnd-kit/core"
import { PermissiveKeyboardSensor } from "lib/@dnd-kit/sensors"

export const DragDropContext = ({ children }: { children: ReactNode }) => {
  // Require the mouse to move by 5 pixels before activating drag start
  const pointerSensor = useSensor(TablePointerSensor, { activationConstraint: { distance: 5 } })
  const keyboardSensor = useSensor(PermissiveKeyboardSensor)

  const sensors = useSensors(pointerSensor, keyboardSensor)

  // TODO: disable scroll direction depending on drag item - only column is supported at the moment
  const autoScroll = {
    acceleration: 200,
    threshold: { x: 0.2, y: 0 /** disabled */ },
  }

  return (
    <DndContext autoScroll={autoScroll} sensors={sensors}>
      {children}
    </DndContext>
  )
}

class TablePointerSensor extends PointerSensor {
  static activators: (typeof PointerSensor)["activators"] = [
    {
      eventName: "onPointerDown",
      handler: (event: PointerEvent<Element>, options) => {
        const element = event.target instanceof HTMLElement ? event.target : null
        // don't trigger drag events when interacting with a column resize handle
        if (element?.dataset.resizeHandle) return false
        return PointerSensor.activators[0].handler(event, options)
      },
    },
  ]
}
