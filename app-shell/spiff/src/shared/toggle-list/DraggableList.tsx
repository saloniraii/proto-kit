import React, { useCallback, useEffect, useState } from "react"
import { DndContext, DragEndEvent, DragStartEvent, useDroppable } from "@dnd-kit/core"
import { restrictToParentElement, restrictToVerticalAxis } from "@dnd-kit/modifiers"
import { SortableContext, arrayMove } from "@dnd-kit/sortable"
import { useUniqueId } from "@dnd-kit/utilities"
import { differenceBy, sortBy } from "lodash"
import { PortalledDragOverlay, usePermissiveSensors } from "lib/@dnd-kit"
import { SortableToggleItem } from "./SortableToggleItem"
import { ToggleItem, ToggleItemType } from "./ToggleItem"

type DraggableListProps = {
  grouped?: boolean
  isDragDisabled?: boolean
  isSquared?: boolean
  items: ToggleItemType[]
  onOrderChange?: (ids: ID[], from: number, to: number) => void
  onToggle?: (item: ToggleItemType) => void
  onToggleVisibility?: (item: ToggleItemType) => void
  order?: ID[]
}

export const DraggableList = ({
  grouped,
  isDragDisabled,
  isSquared = true,
  onOrderChange,
  onToggle,
  onToggleVisibility,
  order,
  ...props
}: DraggableListProps) => {
  const sortItems = useCallback(
    (items: ToggleItemType[]) => {
      if (!order) return items

      const isToggleItem = (item: ToggleItemType | undefined): item is ToggleItemType =>
        item !== undefined

      const sortedItems = order
        .map((id) => items.find((item) => item.id === id))
        .filter(isToggleItem)

      // Reorder remaning items alphabetically
      const otherItems = sortBy(
        differenceBy(items, sortedItems, (item) => item!.id),
        (item) => String(item.name).toLowerCase(),
      )

      return [...sortedItems, ...otherItems]
    },
    [order],
  )

  const [items, setItems] = useState<ToggleItemType[]>(sortItems(props.items))

  const [activeItem, setActiveItem] = useState<ToggleItemType | null>(null)

  /**
   * Reflect changes to `items` and `order` props.
   */
  useEffect(() => {
    setItems(sortItems(props.items))
  }, [props.items, sortItems])

  /** Track the item being dragged */
  const onDragStart = (event: DragStartEvent) =>
    setActiveItem(() => items.find((item) => item.id === event.active.id) ?? null)

  const onDragEnd = useCallback(
    (event: DragEndEvent) => {
      setActiveItem(null)
      const { active, over } = event

      if (!over || active.id === over.id) return

      const activeIndex = items.findIndex((item) => item.id === active.id)
      const overIndex = items.findIndex((item) => item.id === over.id)
      const updatedItems = arrayMove(items, activeIndex, overIndex)

      setItems(updatedItems)
      onOrderChange?.(
        updatedItems.map((item) => item.id),
        activeIndex,
        overIndex,
      )
    },
    [items, onOrderChange],
  )

  const droppable = useDroppable({ id: useUniqueId("DraggableList") })

  const sensors = usePermissiveSensors()

  return (
    <DndContext
      modifiers={[restrictToVerticalAxis, restrictToParentElement]}
      onDragEnd={onDragEnd}
      onDragStart={onDragStart}
      sensors={sensors}
    >
      <SortableContext items={items.map((item) => item.id)}>
        <div ref={droppable.setNodeRef}>
          {items.map((item) => (
            <SortableToggleItem
              key={item.id}
              isDraggable={!isDragDisabled}
              isSquared={isSquared}
              item={{ ...item, group: grouped ? item.group : undefined }}
              onToggle={onToggle}
              onToggleVisibility={onToggleVisibility}
            />
          ))}
          <PortalledDragOverlay>
            {activeItem && (
              <ToggleItem
                isDraggable={false}
                isDragging
                isSquared={isSquared}
                item={{ ...activeItem, group: grouped ? activeItem.group : undefined }}
              />
            )}
          </PortalledDragOverlay>
        </div>
      </SortableContext>
    </DndContext>
  )
}
