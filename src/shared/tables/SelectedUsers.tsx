import React from "react"
import { useTranslation } from "src/i18n"
import { SelectedRows } from "./SelectedRows"

export const SelectedUsers = () => {
  const { t } = useTranslation("shared", { keyPrefix: "tables" })

  return <SelectedRows title={t("Selected Users")}>{(user) => user.name}</SelectedRows>
}
