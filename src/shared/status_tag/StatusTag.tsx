import React from "react"
import classNames from "classnames"
import { useTranslation } from "src/i18n"
import styles from "./StatusTag.module.scss"

type StatusTagProps = {
  isArchived: boolean
}

export const StatusTag = ({ isArchived }: StatusTagProps) => {
  const { t: tApprovals } = useTranslation("common")

  const statusText = isArchived ? tApprovals("Archived") : tApprovals("Active")
  const style = isArchived ? "archived" : "active"

  return (
    <div className={classNames(styles.statusTag, styles[style])}>
      <div className={styles.text}>{statusText}</div>
    </div>
  )
}
