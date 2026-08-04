import React, { ComponentType } from "react"
import { Icon } from "shared/icons/Icon"
import { SpinnerProps } from "shared/loaders/Spinner"
import styles from "./DropdownItem.module.scss"

type DropdownItemIconProps = {
  icon: Icon | ComponentType<SpinnerProps>
  theme: "light" | "dark"
}

export const DropdownItemIcon = ({ icon, theme }: DropdownItemIconProps) => {
  const Icon = icon

  const color = theme === "dark" ? "grey200" : "grey750"

  return <Icon className={styles.icon} color={color} size="small" />
}
