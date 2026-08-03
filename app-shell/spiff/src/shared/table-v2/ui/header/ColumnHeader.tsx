import React from "react"
import { Header, RowData, Table, flexRender } from "@tanstack/react-table"
import classNames from "classnames"
import SortAscendingIcon from "shared/icons/inline/sort-ascending.svg?react"
import SortDescendingIcon from "shared/icons/inline/sort-descending.svg?react"
import { useFilteringStore } from "shared/table-v2/core"
import { Cell } from "../common"
import { HeaderMenuIcon } from "./HeaderMenuIcon"
import { HeaderResizeHandle } from "./HeaderResizeHandle"
import { ColumnFilterIcon, ColumnFilterInput } from "./filtering"
import { HiddenColumns } from "./hidden_columns"
import styles from "./ColumnHeader.module.scss"

type ColumnHeaderProps<TData extends RowData> = {
  enableContextMenu?: boolean
  header: Header<TData, unknown>
  index: number
  measureColumn: (node: Element | null) => void
  setColumnVisibility: Table<TData>["setColumnVisibility"]
}

export const ColumnHeader = <TData extends RowData>({
  enableContextMenu,
  header,
  index,
  measureColumn,
  setColumnVisibility,
}: ColumnHeaderProps<TData>) => {
  const { column } = header
  const { columnDef } = column
  const { onSelect, textOverflow = "clip" } = columnDef

  const isSelected = column.getIsSelected()

  const SortIcon = column.getIsSorted() === "desc" ? SortDescendingIcon : SortAscendingIcon

  const showFilterInput = useFilteringStore((state) => state.showFilterInputFor === column.id)

  const iconColor = isSelected ? "white" : "grey750"

  return (
    <Cell
      aria-colindex={index}
      aria-selected={isSelected}
      className={classNames(styles.columnHeaderCell, textOverflow === "clip" && styles.clip)}
      columnDef={columnDef}
      data-index={index} // the 'data-index' attribute is required to measure element
      onClick={!isSelected ? onSelect : undefined}
      ref={measureColumn}
      role="columnheader"
      style={{ height: "var(--header-height)", width: column.getSize() }}
      tabIndex={onSelect ? 0 : undefined}
    >
      {column.getIsFiltered() && (
        <ColumnFilterIcon color={iconColor} columnId={column.id} value={column.getFilterValue()} />
      )}

      {column.getIsSorted() && <SortIcon color={iconColor} />}

      <div className={classNames(styles.columnHeader, textOverflow)}>
        {header.isPlaceholder ? null : flexRender(columnDef.header, header.getContext())}
      </div>

      {enableContextMenu && <HeaderMenuIcon column={column} />}

      {column.getCanResize() && <HeaderResizeHandle header={header} />}

      {showFilterInput && <ColumnFilterInput column={column} />}

      {column.getIsVisible() && setColumnVisibility && (
        <HiddenColumns
          getColumnsAfter={column.getColumnsAfter}
          setColumnVisibility={setColumnVisibility}
        />
      )}
    </Cell>
  )
}
