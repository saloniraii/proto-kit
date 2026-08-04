import React from "react"
import * as RadixContextMenu from "design_system/lib/context_menu"
import * as RadixDropdownMenu from "design_system/lib/dropdown_menu"

type DropdownMenuRootProps = (
  | React.ComponentPropsWithoutRef<typeof RadixDropdownMenu.Root>
  | React.ComponentPropsWithoutRef<typeof RadixContextMenu.Root>
) & {
  asContextMenu?: boolean
}

export const DropdownMenuRoot = ({ asContextMenu, children, ...rest }: DropdownMenuRootProps) => {
  const Menu = asContextMenu ? RadixContextMenu : RadixDropdownMenu
  return <Menu.Root {...rest}>{children}</Menu.Root>
}
