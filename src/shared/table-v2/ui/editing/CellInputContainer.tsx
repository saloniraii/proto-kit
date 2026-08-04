import React, { ReactNode } from "react"
import { Cell, RowData } from "@tanstack/react-table"
import { InputContainer } from "shared/table-v2/ui/common"
import styles from "./CellInputContainer.module.scss"

type CellInputContainerProps<TData extends RowData, TValue = unknown> = {
  cell: Cell<TData, TValue>
  children: ReactNode
  floating: boolean
  getRectForIndex: (rowIndex: number, columnIndex: number) => DOMRect
}

export const CellInputContainer = <TData extends RowData, TValue = unknown>({
  children,
  cell,
  floating,
  getRectForIndex,
}: CellInputContainerProps<TData, TValue>) => {
  const cellRect = getRectForIndex(...cell.getIndex())
  const height = cellRect.height - 1 // subtract 1px border-bottom
  const width = cellRect.width - 1 // subtract 1px border-right

  // TODO: floating container should have a fixed position

  return (
    <InputContainer
      className={floating ? styles.floating : undefined}
      data-cell-input
      style={{
        left: cellRect.left,
        position: "absolute",
        top: cellRect.top,
        // allow floating container to grow
        [floating ? "minHeight" : "height"]: height,
        [floating ? "minWidth" : "width"]: width,
      }}
    >
      {children}
    </InputContainer>
  )
}
