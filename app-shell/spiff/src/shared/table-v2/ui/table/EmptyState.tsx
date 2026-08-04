import React from "react"
import InfoIcon from "shared/icons/notifications/info.svg?react"
import { useTranslation } from "src/i18n"
import styles from "./EmptyState.module.scss"

export const EmptyState = ({ text }: { text?: string }) => {
  const { t } = useTranslation("shared", { keyPrefix: "table" })

  return (
    <div className={styles.overlay} data-cy="table-empty-state">
      <div className={styles.emptyState}>
        <div className={styles.message} data-cy="table-empty-state-message">
          <InfoIcon color="grey600" />
          {text || t("No records found")}
        </div>
      </div>
    </div>
  )
}
