import React, { ComponentType } from "react"
import classNames from "classnames"
import { Icon } from "shared/icons/Icon"
import CircleCheckedIcon from "shared/icons/basic/circle-checked.svg?react"
import AlertCircleIcon from "shared/icons/notifications/alert-circle.svg?react"
import AlertTriangleIcon from "shared/icons/notifications/alert-triangle.svg?react"
import { SpinnerProps } from "shared/loaders/Spinner"
import { PermissionsVisibilityWrapper } from "utilities/PermissionsVisibilityWrapper"
import { PolicyFn } from "utilities/policies"
import { NotificationType } from "../types"
import { getIconColor } from "./Message.helpers"
import styles from "./Message.module.scss"

type MessageProps = {
  className?: string
  icon?: Icon | ComponentType<SpinnerProps>
  iconType?: NotificationType
  message: string
  policy?: PolicyFn
}

export const Message = ({ icon, iconType, message, policy }: MessageProps) => {
  const Icon = icon || (iconType && iconComponent[iconType])
  const iconColor = getIconColor(iconType)

  return (
    <PermissionsVisibilityWrapper policy={policy}>
      <div className={classNames(styles.message)}>
        {Icon && (
          <div className={styles.iconContainer}>
            <Icon color={iconColor} data-testid="manual-importer-first-svg" />
          </div>
        )}

        <div>{message}</div>
      </div>
    </PermissionsVisibilityWrapper>
  )
}

const iconComponent = {
  error: AlertTriangleIcon,
  info: AlertCircleIcon,
  success: CircleCheckedIcon,
}
