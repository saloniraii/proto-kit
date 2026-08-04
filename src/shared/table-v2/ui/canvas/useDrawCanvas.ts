import { useLayoutEffect, useRef } from "react"
import { VirtualItem } from "@tanstack/react-virtual"
import styles from "./TableCanvas.module.scss"

/** Imperatively draw a table canvas, skipping the React render phase. */
export const useDrawCanvas = ({
  cachedColumns,
  cachedRows,
  element,
  pinnedLeftCount,
  pinnedRightCount,
  rowCount,
}: {
  cachedColumns: VirtualItem[]
  cachedRows: VirtualItem[]
  element: HTMLDivElement | null
  pinnedLeftCount: number
  pinnedRightCount: number
  rowCount: number
}) => {
  const timerRef = useRef<NodeJS.Timeout>()

  useLayoutEffect(() => {
    if (!element) return

    // draw table canvas at most once per every 300ms if not empty
    const wait = rowCount > 0 ? 300 : 0

    timerRef.current = setTimeout(() => {
      const rightStartIndex = cachedColumns.length - pinnedRightCount

      const leftColumns = cachedColumns.slice(0, pinnedLeftCount)
      const centerColumns = cachedColumns.slice(pinnedLeftCount, rightStartIndex)
      const rightColumns = cachedColumns.slice(rightStartIndex)

      const leftSlice = createSliceNode(leftColumns, styles.left)
      const centerSlice = createSliceNode(centerColumns, styles.center)
      const rightSlice = createSliceNode(rightColumns, styles.right)
      const lastColumn = rightSlice.lastChild || centerSlice.lastChild
      lastColumn?.remove() // do not show divider for last column

      const rows = cachedRows.slice(0, rowCount).map(createRowNode)

      element.replaceChildren(leftSlice, centerSlice, rightSlice, ...rows)
    }, wait)

    return () => clearTimeout(timerRef.current)
  }, [cachedColumns, cachedRows, element, pinnedLeftCount, pinnedRightCount, rowCount])
}

const createRowNode = (row: VirtualItem) => {
  const node = document.createElement("div")
  node.classList.add(styles.row)
  node.style.height = `${row.size}px`
  node.style.top = `${row.start}px`
  return node
}

const createSliceNode = (columns: VirtualItem[], className: string) => {
  const node = document.createElement("div")
  node.classList.add(className)
  node.append(...columns.map(createColumnNode))
  return node
}

const createColumnNode = (column: VirtualItem) => {
  const node = document.createElement("div")
  node.classList.add(styles.column)
  node.style.width = `${column.size}px`
  return node
}
