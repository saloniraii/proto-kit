import { useCallback } from "react"
import { RowData, Table } from "@tanstack/react-table"
import { useContextMenuStore } from "./contextMenuStore"
import { getResolvedContextMenuOptions } from "./getResolvedContextMenuOptions"
import { useGetContextMenuContext } from "./useGetContextMenuContext"

export const useOpenContextMenu = <TData extends RowData>(table: Table<TData>) => {
  const openContextMenu = useContextMenuStore((state) => state.openContextMenu)

  const getContextMenuContext = useGetContextMenuContext(table)

  return useCallback(
    (event: MouseEvent) => {
      const target = getTarget(event)
      const context = getContextMenuContext(target)

      if (context.column?.columnDef.enableContextMenu === false) return

      if (!context.rangeSelection) {
        // reset selection if right-click happened outside a range selection
        const focusableElement = "[role=gridcell],[role=rowheader][aria-disabled=false]"
        target?.closest<HTMLElement>(focusableElement)?.focus()
      }

      const options = getResolvedContextMenuOptions(context)

      if (!options.length) return

      event.preventDefault() // prevent the browser's default context menu

      openContextMenu(event, options)
    },
    [getContextMenuContext, openContextMenu],
  )
}

/** Returns the closest table element to the mouse event (cell, row, header, etc) */
const getTarget = (event: MouseEvent): Element | null => {
  const elementsFromPoint = document.elementsFromPoint(event.clientX, event.clientY)
  const target = elementsFromPoint.find(
    (el) => el.hasAttribute("aria-colindex") || el.hasAttribute("aria-rowindex"),
  )
  return target || (event.target instanceof Element ? event.target : null)
}
