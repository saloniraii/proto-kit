import React, { useMemo } from "react"
import { useDragLayer, XYCoord } from "react-dnd"
import { Flex } from "design_system/Flex"
import { DragItem } from "./ColumnHeader"
import { HeaderName } from "./HeaderName"
import styles from "./HeaderDragLayer.module.scss"

type DragLayerCollected<D extends object> = {
  currentOffset: XYCoord | null
  isDragging: boolean
  item: DragItem<D> | null
  itemType: string | symbol | null
}

export const HeaderDragLayer = <D extends object = {}>() => {
  const {
    itemType,
    isDragging,
    item: column,
    currentOffset,
  } = useDragLayer<DragLayerCollected<D>>((monitor) => ({
    item: monitor.getItem(),
    itemType: monitor.getItemType(),
    currentOffset: monitor.getSourceClientOffset(),
    isDragging: monitor.isDragging(),
  }))

  const style = useMemo(() => {
    if (!currentOffset) return { display: "none" }

    const { x: left, y: top } = currentOffset
    return { left, top }
  }, [currentOffset])

  const acceptType = `header-${column?.depth}`

  if (!isDragging || !column || itemType !== acceptType) return null

  return (
    <div className={styles.headerDragLayer} {...column.getHeaderProps({ style })}>
      <Flex align="center" grow={1} wrap="wrap" {...column.getAlignmentProps?.()}>
        <HeaderName column={column} />
      </Flex>
    </div>
  )
}
