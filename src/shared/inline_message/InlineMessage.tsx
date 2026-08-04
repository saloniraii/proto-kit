import React, { ComponentType, ReactNode } from "react"
import classNames from "classnames"
import CircleCheckedIcon from "shared/icons/basic/circle-checked.svg?react"
import AlertCircleIcon from "shared/icons/notifications/alert-circle.svg?react"
import AlertTriangleIcon from "shared/icons/notifications/alert-triangle.svg?react"
import styles from "./InlineMessage.module.scss"
import type { Color, IconProps } from "shared/icons/Icon"

export type InlineMessageType = "info" | "warning" | "error" | "success"

type IconComponent = ComponentType<IconProps>

type InlineMessageProps = {
  className?: string
  icon?: IconComponent
  message?: ReactNode
  type?: InlineMessageType
}

const iconByType: Record<InlineMessageType, IconComponent> = {
  error: AlertTriangleIcon,
  info: AlertCircleIcon,
  success: CircleCheckedIcon,
  warning: AlertCircleIcon,
}

const iconColorByType: Record<InlineMessageType, Color> = {
  error: "coral600",
  warning: "coral600",
  info: "urchin600",
  success: "scuba600",
}

export const InlineMessage = ({ className, icon, message, type = "info" }: InlineMessageProps) => {
  const Icon = icon || iconByType[type]
  const iconColor = iconColorByType[type]

  return (
    <div
      aria-live="polite"
      className={classNames(styles.container, styles[type], className)}
      role="status"
    >
      {Icon && (
        <span className={styles.icon}>
          <Icon color={iconColor} />
        </span>
      )}
      <div className={styles.text}>{message}</div>
    </div>
  )
}
