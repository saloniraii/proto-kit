import { KeyboardEvent, useCallback } from "react"
import { RowData, Table } from "@tanstack/react-table"
import { getHasKeyModifier } from "utilities/keyboard"
import { useGetLatest } from "utilities/useGetLatest"
import { isQuickEditKey } from "./editing"
import { SelectionInstance, isNavigationKey } from "./selection"
import { useTableStore } from "./store"

export const useKeyboardEventManager = <TData extends RowData>(
  table: Table<TData>,
  {
    extend,
    navigate,
    restoreFocus,
  }: Pick<SelectionInstance, "extend" | "navigate" | "restoreFocus">,
) => {
  const getTable = useGetLatest(table)

  const editingStore = useTableStore("editing")
  const selectionStore = useTableStore("selection")

  const onKeyDown = useCallback(
    (e: KeyboardEvent) => {
      const table = getTable()

      // [Cmd+C] or [Ctrl+C] copies content to clipboard
      if (getHasKeyModifier(e) && e.key === "c") {
        return table.copyToClipboard(selectionStore.getState())
      }

      // Ignore events that are not related to selection or editing.
      if (isIgnored(e)) return

      const { editMode, finishEditing, startEditing } = editingStore.getState()
      const { focusIndex } = selectionStore.getState()
      const focusedCell = focusIndex ? table.getCellByIndex(focusIndex) : undefined

      const { enableSelection } = table.options

      const isCellInput = isCellInputEvent(e)
      const isEditingCell = focusedCell?.getIsEditing()

      // [Enter] starts editing focused cell
      if (e.key === "Enter" && !isCellInput && focusedCell?.column.getCanEdit()) {
        e.preventDefault()
        return startEditing(focusedCell.id, "normal")
      }

      // [Enter] while editing navigates down if finished editing
      if (e.key === "Enter" && enableSelection && isCellInput && !isEditingCell) {
        e.preventDefault()
        return navigate("ArrowDown")
      }

      // [Escape] finishes editing focused cell
      if (e.key === "Escape" && isCellInput && focusedCell) {
        e.preventDefault()
        finishEditing(focusedCell.id)
        return restoreFocus()
      }

      // [Tab] navigates right
      // [Shift + Tab] navigates left
      if (e.key === "Tab" && enableSelection) {
        e.preventDefault()
        const direction = e.shiftKey ? "ArrowLeft" : "ArrowRight"
        return navigate(direction)
      }

      // [Shift + navigation key] extends selection
      if (e.shiftKey && isNavigationKey(e.key) && enableSelection && !isCellInput) {
        e.preventDefault()
        return extend(e.key)
      }

      // general navigation
      if (isNavigationKey(e.key) && enableSelection && (!isCellInput || editMode === "quick")) {
        e.preventDefault()
        return navigate(e.key)
      }

      // "quick" edit mode
      const isShortcut = e.ctrlKey || e.metaKey
      if (
        !isShortcut &&
        isQuickEditKey(e.key) &&
        !isCellInput &&
        focusedCell?.column.getCanEdit()
      ) {
        return startEditing(focusedCell.id, "quick")
      }
    },
    [editingStore, extend, getTable, navigate, restoreFocus, selectionStore],
  )

  return { onKeyDown }
}

const isIgnored = (event: KeyboardEvent) => {
  if (!(event.target instanceof HTMLElement)) return false
  if (isCellInputEvent(event)) return false

  // Ignore keyboard events from context menu.
  if (event.target.role === "menu" || event.target.role === "menuitem") return true

  // Ignore keyboard events from interactive elements.
  if (event.target.closest("a, button, input, select, textarea")) return true

  // Ignore keyboard events from draggable elements, and block navigation when dragging.
  if (event.target.draggable && (!isNavigationKey(event.key) || event.target.ariaPressed)) {
    return true
  }

  // [Tab] and [Shift + Tab] are ignored if not on a cell.
  if (event.key === "Tab" && !event.target.closest("[role=gridcell]")) {
    return true
  }

  return false
}

const isCellInputEvent = (event: KeyboardEvent) => {
  if (!(event.target instanceof HTMLElement)) return false
  return event.target.closest('[data-cell-input="true"]') !== null
}
