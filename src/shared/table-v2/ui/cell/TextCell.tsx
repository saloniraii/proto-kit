import React from "react"
import { CellContext, RowData } from "@tanstack/react-table"

export type Value = Maybe<string>
type TextCellProps<TData extends RowData> = CellContext<TData, Value> & TextCellValueProps

export const TextCell = <TData extends RowData>({ column, getValue }: TextCellProps<TData>) => (
  <TextCellValue textOverflow={column.columnDef.textOverflow} value={getValue()} />
)

type TextCellValueProps = {
  textOverflow?: "clip" | "ellipsis"
}

const TextCellValue = ({ textOverflow, value }: TextCellValueProps & { value: Value }) => {
  if (value == null) return null

  return (
    <span className={textOverflow} title={value}>
      {value}
    </span>
  )
}

TextCell.Value = TextCellValue
