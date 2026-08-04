import React, { ReactElement } from "react"
import classNames from "classnames"
import { Group } from "design_system/lib/dropdown_menu"
import { DropdownItemProps } from "./DropdownItem"
import styles from "./DropdownGroup.module.scss"

export type DropdownGroupChild = ReactElement<DropdownItemProps> | undefined | false | string | null

export type DropdownGroupProps = {
  asContextMenu?: boolean
  children: DropdownGroupChild | DropdownGroupChild[]
  className?: string
  size?: "small" | "medium"
  theme?: "light" | "dark"
}

export const DropdownGroup = ({
  asContextMenu,
  children,
  className,
  size,
  theme = "dark",
  ...props
}: DropdownGroupProps) => {
  return (
    <Group
      className={classNames(styles.group, styles[theme], className)}
      data-cy="group"
      {...props}
    >
      {React.Children.map(
        children,
        (child) =>
          child &&
          typeof child !== "string" &&
          React.cloneElement(child, { asContextMenu, size, theme }),
      )}
    </Group>
  )
}
