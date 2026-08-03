import React from "react"
import { NavLink } from "react-router-dom"
import { documentSignatureRequestsPath, documentTemplatesPath } from "routes/pathHelpers"
import { useCurrentUser } from "shared/hooks"
import { useTranslation } from "src/i18n"
import { canManageDocuments, canViewDocuments } from "utilities/policies"

export const DocumentsTab = () => {
  const { currentUser } = useCurrentUser()
  const { t } = useTranslation("common")

  if (!canViewDocuments(currentUser)) return null

  const documentsPath = canManageDocuments(currentUser)
    ? documentTemplatesPath()
    : documentSignatureRequestsPath()

  return (
    <li className="main-nav-link" data-cy="top-nav-contracts">
      <NavLink to={documentsPath}>{t("Documents")}</NavLink>
    </li>
  )
}
