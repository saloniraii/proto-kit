import React, { ComponentPropsWithoutRef } from "react"
import { RowData } from "@tanstack/react-table"
import { CellInputContext } from "shared/table-v2/core"
import { TextCellValue } from "../cell"

type TextCellInputProps<TData extends RowData> = CellInputContext<TData, TextCellValue> &
  ComponentPropsWithoutRef<"input">

export const TextCellInput = <TData extends RowData>({
  cell,
  column: _column,
  editMode,
  getValue,
  onBlur,
  onChange,
  onFinishEditing,
  renderValue: _renderValue,
  row: _row,
  table: _table,
  ...props
}: TextCellInputProps<TData>) => {
  const value = getValue() || ""
  const defaultValue = editMode === "normal" ? value : ""

  return (
    <input
      autoFocus
      defaultValue={defaultValue}
      onBlur={(event) => {
        onChange?.(event)
        onBlur?.(event)
        onFinishEditing()
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          return onFinishEditing()
        }
      }}
      type="text"
      {...props}
    />
  )
}
