import React from "react"
import { HeaderGroup, RowData, flexRender } from "@tanstack/react-table"
import { range } from "lodash"
import { Cell, Row, RowGroup } from "../common"
import styles from "./Footer.module.scss"

export type FooterProps<TData extends RowData> = {
  endIndex: number
  footerGroups: HeaderGroup<TData>[]
  startIndex: number
}

export const Footer = <TData extends RowData>({
  endIndex,
  footerGroups,
  startIndex,
}: FooterProps<TData>) => {
  return (
    <RowGroup className={styles.footer} data-cy="table-footer-row-group">
      {footerGroups.map((footerGroup) => (
        <Row key={footerGroup.id} style={{ height: "var(--footer-height)" }}>
          {range(startIndex, endIndex).map((index) => {
            const header = footerGroup.headers[index]
            return (
              <Cell
                key={header.id}
                aria-colindex={index}
                className={styles.footerCell}
                columnDef={header.column.columnDef}
                role="cell"
                style={{ width: header.column.getSize() }}
              >
                {header.isPlaceholder
                  ? null
                  : flexRender(header.column.columnDef.footer, header.getContext())}
              </Cell>
            )
          })}
        </Row>
      ))}
    </RowGroup>
  )
}
