import React, { ComponentType } from "react"
import { Icon } from "shared/icons/Icon"
import { SpinnerProps } from "shared/loaders/Spinner"
import {
  canEditManualImports,
  canNotEditManualImports,
  canNotUpdateStatements,
  canViewTrace,
} from "utilities/policies"
import { Message } from "../Message/Message"
import { NotificationType } from "../types"
import styles from "./MessageContainer.module.scss"

export type MessageContainerProps = {
  alternateMessage?: string
  icon?: Icon | ComponentType<SpinnerProps>
  iconType?: NotificationType
  isStatementError?: boolean
  message: string
}

export const MessageContainer = ({
  alternateMessage,
  icon,
  iconType,
  isStatementError,
  message,
}: MessageContainerProps) => {
  return (
    <>
      <div className={styles["message-container"]}>
        {alternateMessage && !isStatementError && (
          <>
            <Message
              icon={icon}
              iconType={iconType}
              message={message}
              policy={canEditManualImports}
            />
            <Message
              icon={icon}
              iconType={iconType}
              message={alternateMessage}
              policy={canNotEditManualImports}
            />
          </>
        )}

        {alternateMessage && isStatementError && (
          <>
            <Message icon={icon} iconType={iconType} message={message} policy={canViewTrace} />
            <Message
              iconType={iconType}
              message={alternateMessage}
              policy={canNotUpdateStatements}
            />
          </>
        )}

        {!alternateMessage && <Message icon={icon} iconType={iconType} message={message} />}
      </div>
    </>
  )
}
