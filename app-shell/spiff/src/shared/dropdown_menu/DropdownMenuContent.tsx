import React, { forwardRef, Ref } from "react"
import classNames from "classnames"
import * as RadixContextMenu from "design_system/lib/context_menu"
import * as RadixDropdownMenu from "design_system/lib/dropdown_menu"
import { DropdownMenuChild } from "./DropdownMenu"
import styles from "./DropdownMenuContent.module.scss"

type DropdownMenuContentProps = (
  | Omit<React.ComponentPropsWithoutRef<typeof RadixDropdownMenu.Content>, "children">
  | Omit<React.ComponentPropsWithoutRef<typeof RadixContextMenu.Content>, "children">
) & {
  align?: "start" | "center" | "end"
  asContextMenu?: boolean
  children: DropdownMenuChild | DropdownMenuChild[]
  className?: string
  side?: "bottom" | "top" | "left" | "right"
  size?: "small" | "medium"
  theme?: "dark" | "light"
}

export const DropdownMenuContent = forwardRef(
  (
    {
      align,
      asContextMenu,
      children,
      className,
      side = "bottom",
      size = "small",
      theme = "dark",
      ...rest
    }: DropdownMenuContentProps,
    ref: Ref<HTMLDivElement>,
  ) => {
    const Menu = asContextMenu ? RadixContextMenu : RadixDropdownMenu

    return (
      <Menu.Content
        align={align}
        className={classNames(styles.menu, styles[theme], className)}
        data-cy="dropdown-menu"
        loop
        ref={ref}
        side={side}
        sideOffset={5}
        {...rest}
      >
        {React.Children.map(
          children,
          (child) =>
            child &&
            typeof child !== "string" &&
            React.cloneElement(child, { asContextMenu, size, theme }),
        )}
      </Menu.Content>
    )
  },
)
