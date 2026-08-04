import React from "react"
import { Column, RowData, Table } from "@tanstack/react-table"
import { omit, takeWhile } from "lodash"
import { Flex } from "design_system/Flex"
import CaretLeftIcon from "shared/icons/inline/caret-left.svg?react"
import CaretRightIcon from "shared/icons/inline/caret-right.svg?react"
import { useTranslation } from "src/i18n"
import { HiddenColumnsTooltip } from "./HiddenColumnsTooltip"
import styles from "./HiddenColumns.module.scss"

type HiddenColumnsProps<TData extends RowData> = {
  getColumnsAfter: () => Column<TData>[]
  setColumnVisibility: Table<TData>["setColumnVisibility"]
}

export const HiddenColumns = <TData extends RowData>({
  getColumnsAfter,
  setColumnVisibility,
}: HiddenColumnsProps<TData>) => {
  const { t } = useTranslation("shared", { keyPrefix: "table" })

  // hidden columns to the right
  const hiddenColumns = takeWhile(getColumnsAfter(), (column) => !column.getIsVisible()).filter(
    (column) => column.getCanHide(),
  )

  if (!hiddenColumns.length) return null

  const handleShowColumns = (columnIds: string[]) => {
    setColumnVisibility((visibilityState) => omit(visibilityState, columnIds))
  }

  const count = hiddenColumns.length > 9 ? "9+" : hiddenColumns.length

  return (
    <>
      <HiddenColumnsTooltip
        hiddenColumns={hiddenColumns}
        onShowColumns={handleShowColumns}
        triggerClassName={styles.button}
      >
        <Flex
          align="center"
          aria-label={t("Hidden Columns")}
          data-cy="hidden-columns"
          grow={1}
          justify="space-around"
          onClick={(event) => {
            event.stopPropagation() // prevent column selection
            handleShowColumns(hiddenColumns.map((column) => column.id))
          }}
        >
          <CaretLeftIcon color="white" size="x-small" />
          {count}
          <CaretRightIcon color="white" size="x-small" />
        </Flex>
      </HiddenColumnsTooltip>

      <div className={styles.columnLine} />
    </>
  )
}
