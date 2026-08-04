import React from "react"
import { useTranslation } from "src/i18n"
import styles from "./LoadingBar.module.scss"

export const LoadingBar = () => {
  const { t } = useTranslation("common")

  return (
    <div
      aria-busy
      aria-label={t("Loading")}
      className={styles.overlay}
      data-cy="loading-bar"
      role="alert"
    >
      <div className={styles.loadingBar} />
    </div>
  )
}
