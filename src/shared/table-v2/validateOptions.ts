import { ColumnDef, RowData, TableOptions } from "@tanstack/react-table"

export const validateOptions = <TData extends RowData>(options: TableOptions<TData>) => {
  if (import.meta.env.NODE_ENV !== "development") return

  options.columns.forEach((columnDef) => validateColumnDef(columnDef, options))
}

const validateColumnDef = <TData extends RowData>(
  columnDef: ColumnDef<TData>,
  options: TableOptions<TData>,
) => {
  if (!columnDef.label && typeof columnDef.header !== "string") {
    throw new Error(
      `Column must have a label: "${columnDef.id}". Provide a "label" to the column definition or use a string header.`,
    )
  }

  if (options.enableColumnEditing && columnDef.enableEditing !== false && !columnDef.input) {
    throw new Error(
      `Column must have an input: "${columnDef.id}". Provide an "input" to the column definition or disable editing for this column.`,
    )
  }
}
