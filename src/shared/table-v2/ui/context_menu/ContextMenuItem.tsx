import React from "react"
import { DropdownItem, DropdownItemSubMenu, DropdownMenuSeparator } from "shared/dropdown_menu"
import { ContextMenuOption, useContextMenuStore } from "shared/table-v2/core"

type ContextMenuItemProps = {
  option: ContextMenuOption
}

export const ContextMenuItem = ({ option }: ContextMenuItemProps) => {
  const closeContextMenu = useContextMenuStore((state) => state.closeContextMenu)

  if (!option) return null

  return option === "separator" ? (
    <DropdownMenuSeparator />
  ) : option.subMenu ? (
    <DropdownItemSubMenu {...option}>
      {option.subMenu.map((subMenuOption, index) => (
        <ContextMenuItem key={index} option={subMenuOption} />
      ))}
    </DropdownItemSubMenu>
  ) : (
    <DropdownItem
      {...option}
      onClick={(event) => {
        event?.preventDefault()
        const result = option.onClick?.(event)
        if (result instanceof Promise) {
          // return promise to use default loading state
          return result.then(closeContextMenu)
        }
        closeContextMenu()
      }}
    />
  )
}
