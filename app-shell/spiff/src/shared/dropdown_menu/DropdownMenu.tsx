import React, { ReactElement, ReactNode } from "react"
import * as RadixContextMenu from "design_system/lib/context_menu"
import * as RadixDropdownMenu from "design_system/lib/dropdown_menu"
import { Icon } from "shared/icons/Icon"
import { DropdownGroupProps } from "./DropdownGroup"
import { DropdownItemProps } from "./DropdownItem"
import { DropdownMenuContent } from "./DropdownMenuContent"
import { DropdownMenuRoot } from "./DropdownMenuRoot"
import { DropdownMenuTrigger } from "./DropdownMenuTrigger"

type WithLabel =
  | {
      ariaLabel?: string
      triggerContent: string
    }
  | {
      ariaLabel: string
      triggerContent?: ReactNode
    }

export type DropdownMenuChild =
  | ReactElement<DropdownItemProps | DropdownGroupProps>
  | undefined
  | false
  | string
  | null

export type DropdownMenuProps = {
  align?: "start" | "center" | "end"
  asChild?: boolean
  asContextMenu?: boolean
  children: DropdownMenuChild | DropdownMenuChild[]
  disabled?: boolean
  icon?: Icon
  menuClassName?: string
  onCloseAutoFocus?: (event: Event) => void
  onOpenChange?:
    | React.ComponentPropsWithoutRef<typeof RadixDropdownMenu.Root>["onOpenChange"]
    | React.ComponentPropsWithoutRef<typeof RadixContextMenu.Root>["onOpenChange"]
  open?: boolean
  side?: "bottom" | "top" | "left" | "right"
  sideOffset?: number
  size?: "small" | "medium"
  theme?: "dark" | "light"
  triggerClassName?: string
  useEllipsisIcon?: boolean
} & WithLabel

export const DropdownMenu = ({
  align = "start",
  ariaLabel,
  asChild,
  asContextMenu,
  children,
  disabled,
  icon,
  menuClassName,
  onCloseAutoFocus,
  onOpenChange,
  open,
  side = "bottom",
  sideOffset,
  size = "small",
  theme = "dark",
  triggerClassName,
  triggerContent,
  useEllipsisIcon,
}: DropdownMenuProps) => {
  return (
    <DropdownMenuRoot asContextMenu={asContextMenu} onOpenChange={onOpenChange} open={open}>
      <DropdownMenuTrigger
        ariaLabel={ariaLabel}
        asChild={asChild}
        asContextMenu={asContextMenu}
        className={triggerClassName}
        disabled={disabled}
        icon={icon}
        useEllipsisIcon={useEllipsisIcon}
      >
        {triggerContent}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={align}
        asContextMenu={asContextMenu}
        className={menuClassName}
        onCloseAutoFocus={onCloseAutoFocus}
        side={side}
        sideOffset={sideOffset}
        size={size}
        theme={theme}
      >
        {children}
      </DropdownMenuContent>
    </DropdownMenuRoot>
  )
}
