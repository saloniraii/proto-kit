import React from "react"
import { ErrorTooltip } from "shared/error_tooltip"
import { useTranslation } from "src/i18n"
import styles from "./ErrorCell.module.scss"

type ErrorCellProps = {
  errorMessage: Maybe<string>
  label?: string
}

export const ErrorCell = ({ errorMessage, label }: ErrorCellProps) => {
  const { t } = useTranslation("common")
  const error = errorMessage?.trim() || ""

  return (
    <ErrorTooltip errors={error} triggerClassName={styles.errorCell}>
      {label || t("Error")}
      {error && <span className={styles.errorIndicator} data-cy="error-indicator" />}
    </ErrorTooltip>
  )
}
