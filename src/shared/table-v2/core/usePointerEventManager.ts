import { useEffect } from "react"
import { RowData, Table } from "@tanstack/react-table"
import { getIsMac } from "utilities/keyboard"
import { useGetLatest } from "utilities/useGetLatest"
import { useOpenContextMenu } from "./context_menu"
import { SelectionInstance } from "./selection"
import { getSelectionMode } from "./selection/getSelectionMode"
import { getCellIndex } from "./selection/selectionHelpers"
import { useTableStore } from "./store"

export const usePointerEventManager = <TData extends RowData>(
  table: Table<TData>,
  {
    beginDrag,
    endDrag,
    updateDrag,
  }: Pick<SelectionInstance, "beginDrag" | "endDrag" | "updateDrag">,
) => {
  const { tableRef } = table
  const getTable = useGetLatest(table)
  const tableElement = tableRef.current

  const editingStore = useTableStore("editing")

  const openContextMenu = useOpenContextMenu(table)

  useEffect(() => {
    const table = getTable()

    const handleMouseDown = (e: MouseEvent) => {
      const isRightClick = e.button === 2 || e.which === 3 || (getIsMac() && e.ctrlKey)

      // let contextmenu event handles right-clicks if enabled
      if (table.options.enableContextMenu && isRightClick) {
        e.preventDefault() // don't reset selection yet
        return
      }

      const selectionMode = getSelectionMode(e.target)

      if (!selectionMode) return

      beginDrag(selectionMode)

      if (e.shiftKey) {
        // don't focus the clicked cell
        e.preventDefault()
        updateDrag(e)
      }
    }

    const handleMouseUp = () => {
      endDrag()
    }

    const handleMouseMove = (e: MouseEvent) => {
      updateDrag(e)
    }

    const handleDoubleClick = (e: MouseEvent) => {
      if (!table.options.enableColumnEditing) return

      const cellElement = e.target instanceof Element ? e.target.closest("[role=gridcell]") : null
      if (!cellElement) return

      const cellIndex = getCellIndex(cellElement)
      const cell = cellIndex ? table.getCellByIndex(cellIndex) : undefined

      if (cell?.column.getCanEdit() && !cell.getIsEditing()) {
        editingStore.getState().startEditing(cell.id, "normal")
      }
    }

    const handleContextMenu = (e: MouseEvent) => {
      if (table.options.enableContextMenu) {
        openContextMenu(e)
      }
    }

    /**
     * During a drag selection interaction the pointer may move outside the
     * table, so mouse move and mouse up events must be registered on the
     * document instead of the table element.
     */
    tableElement?.addEventListener("mousedown", handleMouseDown)
    document.addEventListener("mouseup", handleMouseUp, { passive: true })
    document.addEventListener("mousemove", handleMouseMove, { passive: true })
    tableElement?.addEventListener("dblclick", handleDoubleClick, { passive: true })
    tableElement?.addEventListener("contextmenu", handleContextMenu)

    return () => {
      tableElement?.removeEventListener("mousedown", handleMouseDown)
      document.removeEventListener("mouseup", handleMouseUp)
      document.removeEventListener("mousemove", handleMouseMove)
      tableElement?.removeEventListener("dblclick", handleDoubleClick)
      tableElement?.removeEventListener("contextmenu", handleContextMenu)
    }
  }, [beginDrag, editingStore, endDrag, getTable, openContextMenu, tableElement, updateDrag])
}
