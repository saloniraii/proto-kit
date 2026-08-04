import React, { useRef, useState } from "react"
import { Column, RowData } from "@tanstack/react-table"
import { Button } from "design_system/Button"
import * as Popover from "design_system/lib/popover"
import FilterIcon from "shared/icons/shopping/filter.svg?react"
import { useFilteringStore } from "shared/table-v2/core"
import { useTranslation } from "src/i18n"
import styles from "./ColumnFilterInput.module.scss"

type ColumnFilterInputProps<TData extends RowData> = {
  column: Column<TData>
}

export const ColumnFilterInput = <TData extends RowData>({
  column,
}: ColumnFilterInputProps<TData>) => {
  const { t } = useTranslation("shared", { keyPrefix: "table" })

  const inputRef = useRef<HTMLInputElement>(null)
  const [value, setValue] = useState<string>(String(column.getFilterValue() || ""))

  const closeFilterInput = useFilteringStore((state) => state.closeFilterInput)

  const handleSubmit = () => {
    column.setFilterValue(value)
    closeFilterInput()
  }

  return (
    <Popover.Root open>
      <Popover.Anchor style={{ bottom: 0, left: -25, position: "absolute", width: "100%" }} />
      <Popover.Content
        align="start"
        className={styles.content}
        data-cy="column-filter-input"
        onEscapeKeyDown={closeFilterInput}
        onOpenAutoFocus={(event) => event.preventDefault()}
        onPointerDownOutside={closeFilterInput}
        side="bottom"
      >
        <form className={styles.form} onSubmit={handleSubmit}>
          <FilterIcon color="grey400" size="small" />
          <input
            autoFocus
            className={styles.input}
            data-cy="column-header-input"
            onChange={(e) => setValue(e.target.value)}
            placeholder={t("Filter")}
            ref={inputRef}
            type="text"
            value={value}
          />
          <Button data-cy="column-filter-apply-button" size="small" type="submit">
            {t("Apply")}
          </Button>
        </form>
      </Popover.Content>
    </Popover.Root>
  )
}
