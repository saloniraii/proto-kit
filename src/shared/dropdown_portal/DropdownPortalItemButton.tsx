import React from "react"
import classNames from "classnames"
import { DropdownItem } from "./DropdownPortal"

type DropdownPortalItemButtonProps = {
  item: DropdownItem
}

export const DropdownPortalItemButton = ({ item }: DropdownPortalItemButtonProps) => {
  return (
    <button
      className={classNames("dropdown-portal-item", { selected: item.selected })}
      onClick={() => item.onChange(item.value)}
      type="button"
    >
      {item.label}
    </button>
  )
}
