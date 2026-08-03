import React, { ComponentType, ReactElement, ReactNode } from "react"
import classNames from "classnames"
import * as RadixContextMenu from "design_system/lib/context_menu"
import * as RadixDropdownMenu from "design_system/lib/dropdown_menu"
import { Icon } from "shared/icons/Icon"
import ChevronRightIcon from "shared/icons/arrows/chevron-right.svg?react"
import { SpinnerProps } from "shared/loaders/Spinner"
import { DropdownItemIcon } from "./DropdownItemIcon"
import styles from "./DropdownItemSubMenu.module.scss"

type DropdownItemSubMenuProps = {
  alignOffset?: number
  asContextMenu?: boolean
  children?: ReactNode
  className?: string
  contentTheme?: "light" | "dark"
  icon?: Icon | ComponentType<SpinnerProps>
  label?: string | ReactElement
  size?: "small" | "medium"
  theme?: "light" | "dark"
}

export const DropdownItemSubMenu = ({
  alignOffset,
  asContextMenu,
  className,
  label,
  icon,
  theme = "dark",
  contentTheme = "dark",
  size = "small",
  children,
}: DropdownItemSubMenuProps) => {
  const Menu = asContextMenu ? RadixContextMenu : RadixDropdownMenu

  return (
    <Menu.Sub>
      <Menu.SubTrigger
        className={classNames(styles[theme], styles.item, styles[size], className)}
        data-cy="submenu-item"
      >
        {icon ? <DropdownItemIcon icon={icon} theme={theme} /> : null}
        <span className={styles.label}>{label}</span>
        <ChevronRightIcon className={styles.chevronIcon} color="grey200" size="small" />
      </Menu.SubTrigger>
      <Menu.SubContent
        alignOffset={alignOffset}
        className={classNames(styles.menu, styles[contentTheme])}
        loop
      >
        {children}
      </Menu.SubContent>
    </Menu.Sub>
  )
}
