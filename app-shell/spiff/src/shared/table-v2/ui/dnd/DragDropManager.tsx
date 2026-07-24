import React, { useState } from "react"
import { useDndMonitor } from "@dnd-kit/core"
import { Column, RowData, Table } from "@tanstack/react-table"
import { findLast } from "lodash"
import { useTableInstance } from "../table"
import { DragLayer } from "./DragLayer"
import { DropLayer } from "./DropLayer"
import { DragItem, DragItemType, DropTarget } from "./types"

type DragDropManagerProps<TData extends RowData> = {
  allColumns: Column<TData>[]
  moveColumn: Table<TData>["moveColumn"]
}

export const DragDropManager = <TData extends RowData>({
  allColumns,
  moveColumn,
}: DragDropManagerProps<TData>) => {
  const table = useTableInstance()
  const tableRef = table.tableRef

  const [item, setItem] = useState<DragItem | null>(null)
  const [dropTarget, setDropTarget] = useState<DropTarget | null>(null)
  const [initialScroll, setInitialScroll] = useState({ scrollLeft: 0, scrollTop: 0 })

  const getDropTarget = (type: DragItemType, x: number, _y: number): DropTarget | null => {
    if (!tableRef.current) return null
    const tableRect = tableRef.current?.getBoundingClientRect()

    switch (type) {
      case DragItemType.Column: {
        const columns = table.getVisibleLeafColumns().filter((column) => column.getCanReorder())
        const start = Math.max(x - tableRect.left, 0) // get start relative to the table
        return findLast(columns, (column) => start >= column.getStart()) || columns[0]
      }
      default:
        console.warn(`Unhandled getDropTarget for ${type}`)
        return null
    }
  }

  const handleDrop = (item: DragItem, dropTarget: DropTarget) => {
    switch (item.type) {
      case DragItemType.Column: {
        const dropIndex = allColumns.findIndex((column) => column.id === dropTarget.id)
        return moveColumn(item.id, dropIndex)
      }
      default:
        console.warn(`Unhandled handleDrop for ${item.type}`)
    }
  }

  useDndMonitor({
    onDragStart: (event) => {
      const { scrollLeft = 0, scrollTop = 0 } = tableRef.current || {}
      setInitialScroll({ scrollLeft, scrollTop })
      setItem(event.active.data.current as DragItem)
    },
    onDragMove: (event) => {
      if (!item) return
      const { activatorEvent, delta } = event
      const { left, top } = (activatorEvent.target as Element).getBoundingClientRect()
      const initialX = activatorEvent instanceof MouseEvent ? activatorEvent.clientX : left
      const initialY = activatorEvent instanceof MouseEvent ? activatorEvent.clientY : top
      const x = initialX + initialScroll.scrollLeft + delta.x
      const y = initialY + initialScroll.scrollTop + delta.y
      const dropTarget = getDropTarget(item.type, x, y)
      setDropTarget(dropTarget)
    },
    onDragEnd: () => {
      if (item && dropTarget && item.getIndex() !== dropTarget.getIndex()) {
        handleDrop(item, dropTarget)
      }
      setDropTarget(null)
    },
    onDragCancel: () => setDropTarget(null),
  })

  return (
    <>
      <DragLayer item={item} />
      <DropLayer dropTarget={dropTarget} item={item} />
    </>
  )
}
