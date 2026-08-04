import React, { ComponentProps, Ref, forwardRef } from "react"
import { ColumnDef, RowData } from "@tanstack/react-table"
import classNames from "classnames"
import styles from "./Cell.module.scss"

type CellProps<TData extends RowData> = ComponentProps<"div"> & {
  columnDef?: ColumnDef<TData, unknown>
  /**
   * The role affects certain cell behaviors (e.g. cell selection)
   * - `cell` - the standard role for table cells
   * - `gridcell` - used by the table body
   * - `columnheader` - traditional header cells
   * - `rowheader` - row header cells (index column)
   */
  role: "cell" | "gridcell" | "columnheader" | "rowheader"
}

export const Cell = forwardRef(
  <TData extends RowData>(
    { className, columnDef, style, ...props }: CellProps<TData>,
    ref: Ref<HTMLDivElement>,
  ) => {
    return (
      <div
        className={classNames(styles.cell, className)}
        data-cy="table-cell"
        ref={ref}
        style={{
          justifyContent: columnDef?.align,
          padding: columnDef?.padding ?? "0 16px",
          textAlign: columnDef?.align,
          ...style,
        }}
        {...props}
      />
    )
  },
)
