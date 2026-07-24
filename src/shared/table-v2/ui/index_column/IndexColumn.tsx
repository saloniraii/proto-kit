import React from "react"
import { Column, RowData, Row as RowType, Table } from "@tanstack/react-table"
import { VirtualItem } from "@tanstack/react-virtual"
import { getVirtualOffset } from "shared/table-v2/core"
import { Cell, Row, RowGroup } from "../common"
import { HiddenColumns } from "../header/hidden_columns"
import { RowCount } from "./RowCount"
import { RowMenuIcon } from "./RowMenuIcon"
import footerStyles from "../footer/Footer.module.scss"
import columnHeaderStyles from "../header/ColumnHeader.module.scss"
import headerStyles from "../header/Header.module.scss"
import styles from "./IndexColumn.module.scss"

type IndexColumnProps<TData extends RowData> = {
  enableContextMenu: boolean
  enableFooter: boolean
  enableRowIndexSelection: boolean
  getColumnsAfter: () => Column<TData>[]
  height: number
  rowCount: number | undefined
  rows: RowType<TData>[]
  setColumnVisibility: Table<TData>["setColumnVisibility"]
  virtualRows: VirtualItem[]
}

export const IndexColumn = <TData extends RowData>({
  enableContextMenu,
  enableFooter,
  enableRowIndexSelection,
  getColumnsAfter,
  height,
  rowCount,
  rows,
  setColumnVisibility,
  virtualRows,
}: IndexColumnProps<TData>) => {
  const [paddingTop, paddingBottom] = getVirtualOffset(virtualRows, height)

  return (
    <div className={styles.indexColumn}>
      <RowGroup className={headerStyles.header}>
        <Row style={{ height: "var(--header-height)" }}>
          <Cell className={columnHeaderStyles.columnHeaderCell} role="columnheader">
            {setColumnVisibility && (
              <HiddenColumns
                getColumnsAfter={getColumnsAfter}
                setColumnVisibility={setColumnVisibility}
              />
            )}
          </Cell>
        </Row>
      </RowGroup>
      <RowGroup style={{ height: "var(--body-height)", paddingBottom, paddingTop }}>
        {virtualRows.map((virtualRow) => {
          const row = rows[virtualRow.index]
          const canSelect = enableRowIndexSelection && row.getCanSelect()
          return (
            <Row
              key={virtualRow.index}
              aria-rowindex={virtualRow.index}
              style={{ height: virtualRow.size }}
            >
              <Cell
                aria-disabled={!canSelect}
                aria-selected={canSelect && row.getIsSelected()}
                role="rowheader"
                tabIndex={canSelect ? 0 : undefined}
              >
                {virtualRow.index + 1}
                {enableContextMenu && <RowMenuIcon row={row} />}
              </Cell>
            </Row>
          )
        })}
      </RowGroup>
      {enableFooter && (
        <RowGroup className={footerStyles.footer}>
          <Row style={{ height: "var(--footer-height)" }}>
            <Cell className={footerStyles.footerCell} data-cy="table-row-count" role="cell">
              {rowCount ? <RowCount count={rowCount} /> : null}
            </Cell>
          </Row>
        </RowGroup>
      )}
    </div>
  )
}
