import React from "react"
import { CellContext, RowData } from "@tanstack/react-table"
import { IconButton } from "design_system/IconButton"
import ChevronBottomIcon from "shared/icons/arrows/chevron-bottom.svg?react"
import ChevronRightIcon from "shared/icons/arrows/chevron-right.svg?react"
import { useTranslation } from "src/i18n"
import styles from "./ExpandToggleCell.module.scss"

type ExpandToggleCellProps<TData extends RowData> = CellContext<TData, unknown>

export const ExpandToggleCell = <TData extends RowData>({ row }: ExpandToggleCellProps<TData>) => {
  const { t } = useTranslation("shared", { keyPrefix: "table" })

  if (!row.getIsGrouped()) {
    return null
  }

  return (
    <IconButton
      aria-label={row.getIsExpanded() ? t("Collapse row group") : t("Expand row group")}
      className={styles.expandToggle}
      icon={row.getIsExpanded() ? ChevronBottomIcon : ChevronRightIcon}
      onClick={() => row.toggleExpanded()}
      priority="tertiary"
      size="medium"
      tone="neutral"
      type="button"
    />
  )
}
