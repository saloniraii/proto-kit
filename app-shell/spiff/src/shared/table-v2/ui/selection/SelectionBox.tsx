import React, { useRef } from "react"
import classNames from "classnames"
import { Index } from "shared/table-v2/types"
import { useDrawSelection } from "./useDrawSelection"
import styles from "./SelectionBox.module.scss"

type SelectionBoxProps = {
  getRectForIndex: (rowIndex: number, columnIndex: number) => DOMRect
  selectedCells: Index[]
  type: "focused" | "selection"
}

export const SelectionBox = ({ getRectForIndex, selectedCells, type }: SelectionBoxProps) => {
  const ref = useRef<HTMLDivElement>(null)

  useDrawSelection({
    element: ref.current,
    getRectForIndex,
    selectedCells,
  })

  return <div className={classNames(styles.selectionBox, styles[type])} ref={ref} />
}
