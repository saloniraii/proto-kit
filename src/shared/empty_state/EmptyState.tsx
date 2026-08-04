import React, { ReactNode } from "react"
import PictureFrame from "images/PictureFrame.svg?react"
import { useTranslation } from "src/i18n"

type EmptyStateProps = {
  children?: ReactNode
  message?: string
}

export const EmptyState = ({ children, message }: EmptyStateProps) => {
  const { t } = useTranslation("shared", { keyPrefix: "EmptyState" })
  return (
    <div className="empty-state">
      <div className="empty-state-container">
        <PictureFrame />
        <div className="empty-state-title">{t("Nothin’ to see here")}</div>
        <div className="empty-state-message">{message}</div>
        <div className="empty-state-children">{children}</div>
      </div>
    </div>
  )
}
