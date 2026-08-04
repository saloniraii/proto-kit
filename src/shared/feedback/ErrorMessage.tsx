import React, { ReactNode } from "react"
import classNames from "classnames"
import AlertCircleIcon from "shared/icons/notifications/alert-circle.svg?react"
import styles from "./ErrorMessage.module.scss"

type ErrorMessageProps = {
  className?: string
  error: ReactNode
}

export const ErrorMessage = ({ className, error }: ErrorMessageProps) => {
  return (
    <div className={classNames(styles.error, className)}>
      <AlertCircleIcon className={styles.icon} color="conch600" size="small" />
      {error}
    </div>
  )
}
