import { CSSProperties } from "react"
import { ColumnDefTemplate, HeaderContext, RowData } from "@tanstack/react-table"

export interface ColumnHighlightOptions {
  /** Enables/disables column highlighting for all columns. */
  enableColumnHighlighting: boolean
}

export interface ColumnHighlightColumn {
  /** Returns whether or not this column can be highlighted. */
  getCanHighlight: () => boolean
}

export interface ColumnHighlightColumnDef<TData extends RowData, TValue> {
  columnHighlight?: ColumnDefTemplate<HeaderContext<TData, TValue> & { style: CSSProperties }>
  /** Enables/disables column highlighting for this column. */
  enableHighlighting?: boolean
}
