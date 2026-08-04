import React, { ComponentType } from "react"
import classNames from "classnames"
import { DRAWER_DIRECTION } from "shared/drawer_slider/const"
import { Icon } from "shared/icons/Icon"
import { SpinnerProps } from "shared/loaders/Spinner"
import { ButtonContainer } from "./ButtonContainer/ButtonContainer"
import { MessageContainer } from "./MessageContainer/MessageContainer"
import { NotificationType } from "./types"
import styles from "./TopNotification.module.scss"

export type TopNotificationProps = {
  action?: () => void
  actionButton?: JSX.Element
  actionMessage?: string
  alternateMessage?: string
  containerClassName: string
  dismissible?: boolean
  dismissibleButton?: JSX.Element
  drawerDirection: DRAWER_DIRECTION
  drawerKey: string
  icon?: Icon | ComponentType<SpinnerProps>
  iconType?: NotificationType
  isStatementError?: boolean
  message: string
  offClickDismiss?: boolean
}

export const TopNotification = ({
  action,
  actionButton,
  actionMessage,
  alternateMessage,
  containerClassName,
  dismissible = true,
  dismissibleButton,
  drawerKey,
  icon,
  iconType,
  isStatementError,
  message,
}: TopNotificationProps) => {
  return (
    <div className={classNames(styles["top-notification"], containerClassName)}>
      <MessageContainer
        alternateMessage={alternateMessage}
        data-cy="top-notifcation-container"
        icon={icon}
        iconType={iconType}
        isStatementError={isStatementError}
        message={message}
      />
      <ButtonContainer
        action={action}
        actionButton={actionButton}
        actionMessage={actionMessage}
        alternateMessage={alternateMessage}
        data-cy="top-notification-button-container"
        dismissible={dismissible}
        dismissibleButton={dismissibleButton}
        drawerKey={drawerKey}
        isStatementError={isStatementError}
      />
    </div>
  )
}
