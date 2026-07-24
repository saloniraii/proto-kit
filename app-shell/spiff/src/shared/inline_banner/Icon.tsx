import React from "react"
import { Color, Icon as IconType } from "shared/icons/Icon"
import CircleCheckedIcon from "shared/icons/basic/circle-checked.svg?react"
import AlertTriangleIcon from "shared/icons/notifications/alert-triangle.svg?react"
import InfoIcon from "shared/icons/notifications/info.svg?react"
import styles from "./InlineBanner.module.scss"

type types = "danger" | "info" | "success" | "warning"

type IconProps = {
  icon?: IconType
  iconColor?: Color
  theme?: "designer"
  type?: types
}

const colorsLibrary: Record<types, Color> = {
  danger: "conch600",
  info: "scuba500",
  success: "bahamas600",
  warning: "coral600",
}

const iconLibrary: Record<types, IconType> = {
  danger: AlertTriangleIcon,
  info: InfoIcon,
  success: CircleCheckedIcon,
  warning: AlertTriangleIcon,
}

export const Icon = ({ icon, iconColor, theme, type }: IconProps) => {
  const size = theme === "designer" ? "medium" : "large"
  const color = iconColor ?? (type ? colorsLibrary[type] : "grey750")
  const Icon = icon ?? (type && iconLibrary[type])

  if (!Icon) return null

  return <Icon className={styles["inline-banner-icon"]} color={color} size={size} />
}
