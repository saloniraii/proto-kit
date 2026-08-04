import React, { MouseEvent, useCallback } from "react"
import { Header, RowData } from "@tanstack/react-table"
import classNames from "classnames"
import { clamp } from "lodash"
import { useTableInstance } from "../table"
import styles from "./HeaderResizeHandle.module.scss"

type HeaderResizeHandleProps<TData extends RowData> = {
  header: Header<TData, unknown>
}

export const HeaderResizeHandle = <TData extends RowData>({
  header,
}: HeaderResizeHandleProps<TData>) => {
  const table = useTableInstance()

  const { column } = header
  const isLastColumn = column.getIsLastColumn()
  const isResizing = column.getIsResizing()

  const getStyle = () => {
    if (!isResizing) return undefined

    const { columnSizingInfo } = table.getState()
    const deltaOffset = columnSizingInfo.deltaOffset || 0

    const startSize = header.getSize()
    const { maxSize = Infinity, minSize = 0 } = column.columnDef
    // respect min size and max size
    const translateX = clamp(deltaOffset, minSize - startSize, maxSize - startSize)

    return { transform: `translateX(${translateX}px)` }
  }

  const handleClick = useCallback((e: MouseEvent) => {
    e.stopPropagation() // prevent column selection
  }, [])

  return (
    <div
      aria-hidden
      className={classNames(
        styles.resizeHandle,
        isResizing && styles.resizing,
        isLastColumn && styles.last,
      )}
      data-resize-handle
      onClick={handleClick}
      // don't activate resize on right-click
      onContextMenu={(e) => e.preventDefault()}
      onMouseDown={header.getResizeHandler()}
      onTouchStart={header.getResizeHandler()}
      style={getStyle()}
    />
  )
}
