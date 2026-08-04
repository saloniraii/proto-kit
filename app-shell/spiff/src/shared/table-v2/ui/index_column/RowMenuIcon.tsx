import React from "react"
import { Row, RowData } from "@tanstack/react-table"
import { useGetDefaultOptions } from "shared/table-v2/core/context_menu/useGetDefaultOptions"
import { ContextMenuTrigger } from "../context_menu"
import { useTableInstance } from "../table"

type RowMenuIconProps<TData extends RowData> = {
  row: Row<TData>
}

export const RowMenuIcon = <TData extends RowData>({ row }: RowMenuIconProps<TData>) => {
  const table = useTableInstance()

  const getDefaultOptions = useGetDefaultOptions()

  const context = {
    cell: null,
    column: null,
    rangeSelection: null,
    rangeSelectionMode: null,
    row,
    table,
  }
  const defaultOptions = getDefaultOptions(context)

  return <ContextMenuTrigger context={{ ...context, defaultOptions }} />
}
