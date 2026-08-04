import React from "react"
import { Column, RowData } from "@tanstack/react-table"
import { useGetDefaultOptions } from "shared/table-v2/core/context_menu/useGetDefaultOptions"
import { ContextMenuTrigger } from "../context_menu"
import { useTableInstance } from "../table"

type HeaderMenuIconProps<TData extends RowData> = {
  column: Column<TData>
}

export const HeaderMenuIcon = <TData extends RowData>({ column }: HeaderMenuIconProps<TData>) => {
  const table = useTableInstance()

  const getDefaultOptions = useGetDefaultOptions()

  const context = {
    cell: null,
    column,
    rangeSelection: null,
    rangeSelectionMode: null,
    row: null,
    table,
  }
  const defaultOptions = getDefaultOptions(context)

  return <ContextMenuTrigger context={{ ...context, defaultOptions }} />
}
