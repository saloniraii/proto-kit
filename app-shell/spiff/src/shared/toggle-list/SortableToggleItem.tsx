import React from "react"
import { useSortable } from "@dnd-kit/sortable"
import { getSortableItemStyles } from "lib/@dnd-kit"
import { ToggleItem, ToggleItemProps } from "./ToggleItem"

type SortableToggleItemProps = ToggleItemProps

export const SortableToggleItem = ({ item, ...rest }: SortableToggleItemProps) => {
  const { active, attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: item.id,
  })

  const isDragging = active?.id === item.id

  return (
    <ToggleItem
      isDragging={isDragging}
      item={item}
      ref={setNodeRef}
      style={getSortableItemStyles({ isDragging, transform, transition })}
      {...rest}
      {...attributes}
      {...listeners}
    />
  )
}
