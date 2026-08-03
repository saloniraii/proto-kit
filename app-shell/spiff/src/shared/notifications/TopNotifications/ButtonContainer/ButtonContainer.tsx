import React from "react"
import { canEditManualImports, canViewTrace } from "utilities/policies"
import { ActionButton } from "./ActionButton/ActionButton"
import { DismissButton } from "./DismissButton/DismissButton"
import styles from "./ButtonContainer.module.scss"

export type ButtonContainerProps = {
  action?: () => void
  actionButton?: JSX.Element
  actionMessage?: string
  alternateMessage?: string
  dismissible?: boolean
  dismissibleButton?: JSX.Element
  drawerKey: string
  isStatementError?: boolean
}

export const ButtonContainer = ({
  action,
  actionButton,
  actionMessage,
  alternateMessage,
  dismissible = true,
  dismissibleButton,
  drawerKey,
  isStatementError,
}: ButtonContainerProps) => {
  return (
    <div className={styles.buttonContainer}>
      {alternateMessage && !isStatementError && (
        <ActionButton
          action={action}
          actionButton={actionButton}
          actionMessage={actionMessage}
          policy={canEditManualImports}
        />
      )}

      {alternateMessage && isStatementError && (
        <ActionButton
          action={action}
          actionButton={actionButton}
          actionMessage={actionMessage}
          policy={canViewTrace}
        />
      )}

      {!alternateMessage && (
        <ActionButton action={action} actionButton={actionButton} actionMessage={actionMessage} />
      )}

      {dismissible && <>{dismissibleButton ?? <DismissButton drawerKey={drawerKey} />}</>}
    </div>
  )
}
