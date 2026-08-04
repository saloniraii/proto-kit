import React from "react"
import { Color } from "shared/icons/Icon"
import FilterIcon from "shared/icons/shopping/filter.svg?react"
import { useFilteringStore } from "shared/table-v2/core"
import { Tooltip } from "shared/tooltip"
import { useTranslation } from "src/i18n"

type ColumnFilterIconProps = {
  color: Color
  columnId: string
  value?: unknown
}

export const ColumnFilterIcon = ({ color, columnId, value = "" }: ColumnFilterIconProps) => {
  const { t } = useTranslation("shared", { keyPrefix: "table" })

  const openFilterInput = useFilteringStore((state) => state.openFilterInput)

  return (
    <Tooltip tip={t("Filtered by {{value}}", { value })}>
      <button
        aria-haspopup="true"
        aria-label={t("Edit Filter")}
        className="flex-center-children"
        onClick={() => openFilterInput(columnId)}
      >
        <FilterIcon color={color} size="x-small" />
      </button>
    </Tooltip>
  )
}
