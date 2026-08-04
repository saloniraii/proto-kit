import React from "react"
import { ColumnPinningPosition, flexRender } from "@tanstack/react-table"
import { isEqual } from "lodash"
import { focusCell, useEditingStore, useTableStore } from "shared/table-v2/core"
import { useTableInstance } from "../table"
import { CellInputContainer } from "./CellInputContainer"

type EditingProps = {
  getRectForIndex: (rowIndex: number, columnIndex: number) => DOMRect
  isPinned?: ColumnPinningPosition
}

export const Editing = ({ getRectForIndex, isPinned = false }: EditingProps) => {
  const table = useTableInstance()

  const cellEditingIds = useEditingStore((state) => state.cellEditingIds)
  const editMode = useEditingStore((state) => state.editMode)
  const finishEditing = useEditingStore((state) => state.finishEditing)

  const selectionStore = useTableStore("selection")

  const restoreFocus = () => {
    const { focusIndex } = selectionStore.getState()
    if (focusIndex) focusCell(table.tableRef, focusIndex)
  }

  const handleFinishEditing = (cellId: string) => {
    finishEditing(cellId)

    if (document.activeElement === document.body) {
      restoreFocus() // restore cell focus if needed
    }
  }

  return (
    <>
      {Array.from(cellEditingIds.values()).map((cellId) => {
        const cell = table.getCell(cellId)

        // cell no longer exists or cannot be edited
        if (!cell?.column.getCanEdit()) return null
        // ignore if cell is not part of this slice (left, center or right)
        if (cell.column.getIsPinned() !== isPinned) return null

        const { focusIndex } = selectionStore.getState()
        const isFocused = isEqual(focusIndex, cell?.getIndex())

        return (
          <CellInputContainer
            key={cell.id}
            cell={cell}
            floating={isFocused}
            getRectForIndex={getRectForIndex}
          >
            {flexRender(cell.column.columnDef.input, {
              ...cell.getContext(),
              editMode,
              isFocused,
              onFinishEditing: () => handleFinishEditing(cell.id),
            })}
          </CellInputContainer>
        )
      })}
    </>
  )
}
