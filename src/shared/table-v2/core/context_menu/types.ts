import { Cell, Column, Row, RowData, Table } from "@tanstack/react-table"
import { DropdownItemProps } from "shared/dropdown_menu"
import { Index } from "shared/table-v2/types"
import { RangeSelectionMode } from "../selection"

type ContextMenuOptionWithSubMenu = DropdownItemProps & {
  subMenu?: ContextMenuOption[]
}

export type ContextMenuOption =
  | ContextMenuOptionWithSubMenu
  | "separator"
  | undefined
  | false
  | ""
  | null

export type DefaultContextMenuOption =
  | "separator"
  | (ContextMenuOptionWithSubMenu & {
      id:
        | "copy"
        | "freeze"
        | "hide"
        | "remove-filter"
        | "set-filter"
        | "sort-asc"
        | "sort-desc"
        | "unfreeze"
    })

export interface ContextMenuOptionsContext<TData extends RowData> {
  /** The cell that was right-clicked, if any */
  cell: Cell<TData, unknown> | null
  /** The column that was right-clicked, if any */
  column: Column<TData, unknown> | null
  /** Built-in context menu options */
  defaultOptions: DefaultContextMenuOption[]
  /** The range selection that was right-clicked, if any */
  rangeSelection: Index[] | null
  /** Whether it's a cell selection, row selection (TODO: or column selection) */
  rangeSelectionMode: RangeSelectionMode | null
  /** The row that was right-clicked, if any */
  row: Row<TData> | null
  /** The table instance */
  table: Table<TData>
}

export type GetContextMenuOptions<TData extends RowData> = (
  context: ContextMenuOptionsContext<TData>,
) => ContextMenuOption[]

export interface ContextMenuOptions<TData extends RowData> {
  /**
   * Enable/disable context menu for the table.
   */
  enableContextMenu: boolean
  /**
   * Optional callback to override the default context menu options.
   * If provided, only options included in the returned array will be shown.
   */
  getContextMenuOptions: GetContextMenuOptions<TData>
}

export interface ContextMenuColumnDef {
  /**
   * Enable/disable context menu for the column.
   * @default true
   */
  enableContextMenu?: boolean
}
