import React from "react"
import { RowData, Row as RowType } from "@tanstack/react-table"
import { VirtualItem } from "@tanstack/react-virtual"
import { Checkbox } from "shared/form_fields/checkbox/Checkbox"
import { getVirtualOffset } from "shared/table-v2/core"
import { RowSelectionOptions } from "shared/table-v2/types"
import { Tooltip } from "shared/tooltip"
import { useTranslation } from "src/i18n"
import { Cell, Row, RowGroup } from "../common"
import footerStyles from "../footer/Footer.module.scss"
import columnHeaderStyles from "../header/ColumnHeader.module.scss"
import headerStyles from "../header/Header.module.scss"
import styles from "./RowCheckboxColumn.module.scss"

type RowCheckboxColumnProps<TData extends RowData> = {
  enableFooter?: boolean
  enableSubRowSelection: boolean | ((row: RowType<TData>) => boolean)
  height: number
  isAllRowsSelected: boolean
  isSomeRowsSelected: boolean
  onToggleAllRowsSelected: (event: unknown) => void
  rowSelectionOptions?: RowSelectionOptions
  rows: RowType<TData>[]
  virtualRows: VirtualItem[]
}

export const RowCheckboxColumn = <TData extends RowData>({
  rowSelectionOptions,
  enableFooter,
  enableSubRowSelection,
  height,
  isAllRowsSelected,
  isSomeRowsSelected,
  onToggleAllRowsSelected,
  rows,
  virtualRows,
}: RowCheckboxColumnProps<TData>) => {
  const { t } = useTranslation("shared", { keyPrefix: "table" })
  const {
    hideDisabledCheckboxes = false,
    disabledTooltipText,
    checkDisabledCheckboxes = false,
  } = rowSelectionOptions || {}
  const [paddingTop, paddingBottom] = getVirtualOffset(virtualRows, height)

  return (
    <div className={styles.rowCheckboxColumn}>
      <RowGroup className={headerStyles.header}>
        <Row style={{ height: "var(--header-height)" }}>
          <Cell className={columnHeaderStyles.columnHeaderCell} role="columnheader">
            <Checkbox
              aria-label={t("Select All Rows")}
              checked={isAllRowsSelected}
              indeterminate={isSomeRowsSelected}
              onChange={onToggleAllRowsSelected}
            />
          </Cell>
        </Row>
      </RowGroup>
      <RowGroup style={{ height: "var(--body-height)", paddingBottom, paddingTop }}>
        {virtualRows.map((virtualRow) => {
          const row = rows[virtualRow.index]
          const enableSubRowForThisRow =
            typeof enableSubRowSelection === "function"
              ? enableSubRowSelection(row)
              : enableSubRowSelection
          return (
            <Row
              key={virtualRow.index}
              aria-rowindex={virtualRow.index}
              style={{ height: virtualRow.size }}
            >
              <Cell role="rowheader">
                {!row.getCanSelect() ? (
                  hideDisabledCheckboxes ? null : (
                    <Tooltip disabled={!disabledTooltipText} tip={disabledTooltipText}>
                      <Checkbox checked={checkDisabledCheckboxes} disabled />
                    </Tooltip>
                  )
                ) : enableSubRowForThisRow && row.subRows.length > 0 ? (
                  <Checkbox
                    checked={row.getIsAllSubRowsSelected()}
                    /**
                     * When selecting a parent row with sub-rows, TanStack Table incorrectly
                     * adds the parent row ID to selection state instead of the sub-rows.
                     * This causes inconsistencies between individual row selection and "select all"
                     * behavior.
                     *
                     * Workaround: Manually toggle all sub-rows when parent checkbox is clicked,
                     * ensuring consistent selection state across the table.
                     *
                     * Related issues:
                     * - https://github.com/TanStack/table/issues/4759
                     * - https://github.com/TanStack/table/issues/4878
                     * - https://github.com/TanStack/table/issues/4879
                     *
                     * TODO: Remove when TanStack Table fixes grouped row selection
                     */
                    onChange={(event) =>
                      row.subRows.forEach((subRow) => subRow.toggleSelected(event.target.checked))
                    }
                  />
                ) : (
                  <Checkbox
                    checked={row.getIsSelected()}
                    onChange={row.getToggleSelectedHandler()}
                  />
                )}
              </Cell>
            </Row>
          )
        })}
      </RowGroup>
      {enableFooter && (
        <RowGroup className={footerStyles.footer}>
          <Row style={{ height: "var(--footer-height)" }}>
            <Cell className={footerStyles.footerCell} role="cell" />
          </Row>
        </RowGroup>
      )}
    </div>
  )
}
