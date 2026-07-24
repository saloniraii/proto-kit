import React from "react"
import { HeaderGroup, RowData, Table } from "@tanstack/react-table"
import { range } from "lodash"
import { Row, RowGroup } from "../common"
import { Draggable, DragItemType } from "../dnd"
import { ColumnHeader } from "./ColumnHeader"
import styles from "./Header.module.scss"

export type HeaderProps<TData extends RowData> = {
  enableContextMenu?: boolean
  endIndex: number
  headerGroups: HeaderGroup<TData>[]
  measureColumn: (node: Element | null) => void
  setColumnVisibility: Table<TData>["setColumnVisibility"]
  startIndex: number
}

export const Header = <TData extends RowData>({
  enableContextMenu,
  endIndex,
  headerGroups,
  measureColumn,
  setColumnVisibility,
  startIndex,
}: HeaderProps<TData>) => {
  return (
    <RowGroup className={styles.header} data-cy="table-header-row-group">
      {headerGroups.map((headerGroup) => (
        <Row key={headerGroup.id} style={{ height: "var(--header-height)" }}>
          {range(startIndex, endIndex).map((index) => {
            const header = headerGroup.headers[index]
            const column = header.column
            return (
              <Draggable
                key={header.id}
                data={column}
                enabled={column.getCanReorder()}
                type={DragItemType.Column}
              >
                <ColumnHeader
                  enableContextMenu={enableContextMenu}
                  header={header}
                  index={index}
                  measureColumn={measureColumn}
                  setColumnVisibility={setColumnVisibility}
                />
              </Draggable>
            )
          })}
        </Row>
      ))}
    </RowGroup>
  )
}
