import React from "react"
import { Button } from "design_system/Button"
import { PermissionsVisibilityWrapper } from "utilities/PermissionsVisibilityWrapper"
import { PolicyFn } from "utilities/policies"
import styles from "./ActionButton.module.scss"

type ActionButtonProps = {
  action?: () => void
  actionButton?: JSX.Element
  actionMessage?: string
  policy?: PolicyFn
}

export const ActionButton = ({
  action,
  actionButton,
  actionMessage,
  policy,
}: ActionButtonProps) => {
  return (
    <PermissionsVisibilityWrapper policy={policy}>
      <>
        {actionButton ??
          (actionMessage && (
            <Button className={styles.actionButton} onClick={action} type="button">
              {actionMessage}
            </Button>
          ))}
      </>
    </PermissionsVisibilityWrapper>
  )
}
