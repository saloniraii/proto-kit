import React from "react"
import { useTranslation } from "src/i18n"
import PersonOnError from "src/images/PersonOnError.svg?react"
import styles from "./ErrorState.module.scss"

export const ErrorState = () => {
  // @ts-expect-error Expect this line to error until we fix translation types
  const { t } = useTranslation("shared", { keyPrefix: "error_boundary" })

  return (
    <div className={styles.root} data-cy="error-state">
      <div className={styles.illustration}>
        <PersonOnError aria-hidden="true" />
      </div>
      <h1 className={styles.title}>
        {t("Sorry, something went wrong.", "Sorry, something went wrong.")}
      </h1>
      <p className={styles.subtitle}>
        {t(
          "Dang! There's an issue with the server, but we'll get it sorted!",
          "Dang! There's an issue with the server, but we'll get it sorted!",
        )}
      </p>
    </div>
  )
}
