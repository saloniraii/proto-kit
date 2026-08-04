import React, { CSSProperties } from "react"
import { DropdownMenuContent, DropdownMenuRoot, DropdownMenuTrigger } from "shared/dropdown_menu"
import { useContextMenuStore } from "shared/table-v2/core"
import { ContextMenuItem } from "./ContextMenuItem"

export const ContextMenu = () => {
  const closeContextMenu = useContextMenuStore((state) => state.closeContextMenu)
  const open = useContextMenuStore((state) => state.open)
  const options = useContextMenuStore((state) => state.options)
  const event = useContextMenuStore((state) => state.event)
  const eventTarget = event?.target

  // avoid rendering the context menu unnecessarily
  if (!open || !event || !(eventTarget instanceof Element)) return null

  const getStyle = (): CSSProperties | undefined => {
    // fallback to target's position if the event was triggered by keyboard
    const rect = eventTarget.getBoundingClientRect()
    return {
      left: event.x || rect.left,
      position: "fixed",
      top: event.y || rect.bottom,
    }
  }

  return (
    <DropdownMenuRoot onOpenChange={closeContextMenu} open={open}>
      <DropdownMenuTrigger style={getStyle()} />
      <DropdownMenuContent
        align="start"
        onCloseAutoFocus={(e) => e.preventDefault()}
        sideOffset={10}
      >
        {options.map((option, index) => (
          <ContextMenuItem key={index} option={option} />
        ))}
      </DropdownMenuContent>
    </DropdownMenuRoot>
  )
}
