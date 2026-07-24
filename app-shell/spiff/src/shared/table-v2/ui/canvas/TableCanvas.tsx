import React, { useState } from "react"
import { VirtualItem } from "@tanstack/react-virtual"
import { useDrawCanvas } from "./useDrawCanvas"
import styles from "./TableCanvas.module.scss"

type TableCanvasProps = {
  cachedColumns: VirtualItem[]
  cachedRows: VirtualItem[]
  enableFooter?: boolean
  enableIndexColumn?: boolean
  enableRowCheckboxSelection?: boolean
  pinnedLeftCount: number
  pinnedRightCount: number
  rowCount: number
}

export const TableCanvas = React.memo(
  ({
    cachedColumns,
    cachedRows,
    enableFooter,
    enableIndexColumn,
    enableRowCheckboxSelection,
    pinnedLeftCount,
    pinnedRightCount,
    rowCount,
  }: TableCanvasProps) => {
    // force a re-render when ref is set
    const [element, setElement] = useState<HTMLDivElement | null>(null)

    useDrawCanvas({
      cachedColumns,
      cachedRows,
      element,
      pinnedLeftCount,
      pinnedRightCount,
      rowCount,
    })

    return (
      <div aria-hidden className={styles.canvas}>
        {enableRowCheckboxSelection && <div className={styles.rowCheckboxColumn} />}
        {enableIndexColumn && <div className={styles.indexColumn} />}
        <div>
          <div className={styles.header} />
          <div className={styles.body} ref={setElement} />
          {enableFooter && <div className={styles.footer} />}
        </div>
      </div>
    )
  },
)
