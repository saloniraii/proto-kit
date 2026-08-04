import { RowData, TableOptionsResolved } from "@tanstack/react-table"

/**
 * Copyright (c) 2016 Tanner Linsley
 * @license MIT
 */
export function getMemoOptions<TData extends RowData>(
  tableOptions: Partial<TableOptionsResolved<TData>>,
  debugLevel: "debugAll" | "debugTable" | "debugColumns" | "debugRows" | "debugHeaders",
  key: string,
  onChange?: (result: any) => void,
) {
  return {
    debug: () => tableOptions?.debugAll ?? tableOptions[debugLevel],
    key: import.meta.env.DEV && key,
    onChange,
  }
}
