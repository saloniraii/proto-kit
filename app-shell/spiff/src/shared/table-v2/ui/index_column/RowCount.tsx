import React from "react"
import { Tooltip } from "shared/tooltip/Tooltip"
import { useTranslation } from "src/i18n"
import styles from "./RowCount.module.scss"

type RowCountProps = {
  count: number
}

export const RowCount = ({ count }: RowCountProps) => {
  const { t } = useTranslation("shared", { keyPrefix: "table" })
  const label = getLabel(count)
  const tip = t("rowCount", { count, rowCount: count.toLocaleString() })

  return (
    <Tooltip
      tip={tip}
      trigger={
        <span aria-label={tip} className={styles.rowCount}>
          {label}
        </span>
      }
    />
  )
}

const getLabel = (count: number) => {
  if (count < 10_000) return `${count}`
  if (count < 1_000_000) return `${Math.floor(count / 1_000)}K`
  if (count < 1_000_000_000) return `${Math.floor(count / 1_000_000)}M`
  if (count < 1_000_000_000_000) return `${Math.floor(count / 1_000_000_000)}B`
  return `${Math.floor(count / 1_000_000_000_000)}T`
}
