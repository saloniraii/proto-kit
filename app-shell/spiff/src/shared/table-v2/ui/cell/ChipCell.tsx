import React from "react"
import { Cell, CellContext, RowData } from "@tanstack/react-table"
import classNames from "classnames"
import { Chip, ChipTheme } from "shared/chips/Chip"
import styles from "./ChipCell.module.scss"

export type Value = Maybe<string>
export type ChipCellTheme<TData extends RowData> =
  | ChipTheme
  | ((cell: Cell<TData, Value>) => ChipTheme)

type ChipCellProps<TData extends RowData> = CellContext<TData, Value> & {
  theme?: ChipCellTheme<TData>
}

export const ChipCell = <TData extends RowData>({
  cell,
  column,
  getValue,
  theme = "light",
}: ChipCellProps<TData>) => {
  const { textOverflow } = column.columnDef
  const chipTheme = typeof theme === "function" ? theme(cell) : theme
  const value = getValue()

  if (!value) return null

  return (
    <Chip className={classNames(styles.chip, styles[chipTheme], textOverflow)} title={value}>
      {value}
    </Chip>
  )
}
