import { CellContext, ColumnDefTemplate, RowData } from "@tanstack/react-table"
import { EditMode } from "./editingStore"

export interface EditingOptions {
  /** Enables/disables column editing for all columns. */
  enableColumnEditing: boolean
}

export interface EditingColumn {
  /** Returns true if the column can be edited. */
  getCanEdit: () => boolean
}

export interface EditingCell {
  /** Returns whether or not this cell is being edited. */
  getIsEditing: () => boolean
}

export interface EditingColumnDef<TData extends RowData, TValue = unknown> {
  /** Enables/disables editing for this column. */
  enableEditing?: boolean
  /** Cell editing input renderer. */
  input?: ColumnDefTemplate<CellInputContext<TData, TValue>>
}

export interface CellInputContext<TData extends RowData, TValue = unknown>
  extends CellContext<TData, TValue> {
  editMode: EditMode
  isFocused: boolean
  onFinishEditing: () => void
}
