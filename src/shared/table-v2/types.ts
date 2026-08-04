import { CSSProperties, RefObject, SyntheticEvent } from "react"
import {
  Cell,
  Column,
  ColumnDef,
  DeepKeys,
  OnChangeFn,
  RowData,
  Table,
  Updater,
} from "@tanstack/react-table"
import {
  ClipboardCell,
  ClipboardColumnDef,
  ClipboardInstance,
  ClipboardOptions,
  ColumnFlexSizingColumnDef,
  ColumnFlexSizingInstance,
  ColumnFlexSizingTableState,
  ColumnHighlightColumn,
  ColumnHighlightColumnDef,
  ColumnHighlightOptions,
  ColumnOrderColumn,
  ColumnOrderColumnDef,
  ColumnOrderInstance,
  ColumnOrderOptions,
  ContextMenuColumnDef,
  ContextMenuOptions,
  EditingCell,
  EditingColumn,
  EditingColumnDef,
  EditingOptions,
  PaginationOptions,
  PersistenceInstance,
  PersistenceOptions,
  PersistenceTableState,
  SelectionOptions,
  VirtualizationOptions,
} from "./core"

export type TableId = string

interface SpiffColumnDefBase<TData extends RowData, TValue>
  extends ClipboardColumnDef<TData, TValue>,
    ColumnFlexSizingColumnDef,
    ColumnHighlightColumnDef<TData, TValue>,
    ColumnOrderColumnDef,
    ContextMenuColumnDef,
    EditingColumnDef<TData, TValue> {
  /** @default "left" */
  align?: "left" | "center" | "right"
  cellClassName?: string | ((cell: Cell<TData, TValue>) => string | undefined)
  /** A visual label for the column required when the provided header is not a string. */
  label?: Maybe<string> | ((column: Column<TData, TValue>, table: Table<TData>) => string)
  /** If provided, this function will be called when the header is clicked. */
  onSelect?: () => void
  /** @default "0 16px" */
  padding?: CSSProperties["padding"]
  /**
   * Text overflow mode for this column.
   * Custom cell components may need to inherit or include additional CSS for nested elements.
   * @default clip
   */
  textOverflow?: "clip" | "ellipsis"
}

export interface RowSelectionOptions {
  /** Whether the disabled checkboxes are displayed as checked. */
  checkDisabledCheckboxes?: boolean
  /**
   * Text to display in a tooltip when hovering over a disabled checkbox.
   * If not provided, the tooltip will be disabled.
   */
  disabledTooltipText?: string
  /** When true, the cell will not render a disabled checkbox. */
  hideDisabledCheckboxes?: boolean
}

interface SpiffTableOptions<TData extends RowData>
  extends ClipboardOptions,
    ColumnHighlightOptions,
    ColumnOrderOptions,
    ContextMenuOptions<TData>,
    EditingOptions,
    PaginationOptions,
    PersistenceOptions<TData>,
    SelectionOptions,
    VirtualizationOptions {
  /**
   * By default, the table will show dividers between columns. Providing the `enableDividers` option
   * will override the default behavior and force their visibility.
   */
  enableDividers: boolean
  /**
   * Enables/Disables the table footer.
   */
  enableFooter: boolean
  /**
   * Enables/Disables the index column.
   */
  enableIndexColumn: boolean
  /**
   * Enables/Disables checkbox selection for all rows. Use `enableRowSelection` and/or `enableMultiRowSelection`
   * to enable/disable selection for specific rows.\
   * **If enabled, the row index will _not_ be selectable.**
   */
  enableRowCheckboxSelection: boolean
  /** @default 44 */
  footerHeight: number
  /**
   * Custom handler for toggling all rows selection. If provided, this will override the default
   * TanStack Table handler. Useful when you need custom logic for "Select All" checkbox behavior.
   */
  getToggleAllRowsSelectedHandler?: (table: Table<TData>) => () => void
  /** @default 44 */
  headerHeight: number
  /** @default 54 */
  indexColumnSize: number
  /**
   * If provided, this function will be called with an updaterFn when internal `columns` changes. This is useful
   * to control column definitions from inside the table, however, using `options.columns` is recommended
   * for most use cases.
   * **Any updates to `options.columns` will reset the internal `columns` state.**
   */
  onColumnsChange?: OnChangeFn<ColumnDef<TData>[]>

  onRowPressed?: (
    row: import("@tanstack/react-table").Row<TData>,
    event: SyntheticEvent<HTMLElement>,
  ) => void

  /** @default 50 */
  rowCheckboxColumnSize: number
  /**
   * Options for customizing the row selection experience. See `RowSelectionOptions` above for more details.
   */
  rowSelectionOptions?: RowSelectionOptions

  /** The unique identifier for the table. If not provided, an id is generated. */
  tableId: TableId
}

interface SpiffTable<TData extends RowData>
  extends ClipboardInstance,
    ColumnFlexSizingInstance,
    ColumnOrderInstance,
    PersistenceInstance {
  /** Returns a flat array of leaf-node columns respecting column order and column pinning states. */
  getAllOrderedLeafColumns: () => Column<TData, unknown>[]
  /** Returns the cell with the given ID. */
  getCell: (id: string) => Cell<TData, unknown> | undefined
  /** Returns the cell with the given index. */
  getCellByIndex: (index: Index) => Cell<TData, unknown> | undefined
  /** Returns the total size of all footer groups. */
  getFooterTotalSize: () => number
  /** Returns the total size of all header groups. */
  getHeaderTotalSize: () => number
  /**
   * The unique identifier for the table resolved in this priority:
   * - A manual `tableId` property from the table options
   * - A generated unique identifier
   */
  id: string
  /** Sets or updates the array of column definitions provided to the table. */
  setColumns: (updater: Updater<ColumnDef<TData>[]>) => void
  /** A reference to the table's DOM element.  */
  tableRef: RefObject<HTMLDivElement>
}

interface SpiffTableState extends ColumnFlexSizingTableState, PersistenceTableState {}

interface SpiffColumn<TData extends RowData, _TValue>
  extends ColumnHighlightColumn,
    ColumnOrderColumn,
    EditingColumn {
  /** Returns a flat array of following leaf-node columns respecting column order. */
  getColumnsAfter: () => Column<TData, unknown>[]
  /** Returns a flat array of preceding leaf-node columns respecting column order. */
  getColumnsBefore: () => Column<TData, unknown>[]
  /** Whether or not this column is selected. */
  getIsSelected: () => boolean
  /** Returns the label defined in the columnDef. If not defined, fallback to the string header or column id. */
  getLabel: () => string
}

interface SpiffCell extends ClipboardCell, EditingCell {
  getIndex: () => Index
}

declare module "@tanstack/table-core" {
  interface TableMeta<TData extends RowData> {
    footerData?: TData[]
    selectedColumnId?: string
  }

  interface ColumnDefBase<TData extends RowData, TValue = unknown>
    extends SpiffColumnDefBase<TData, TValue> {}

  interface TableOptionsResolved<TData extends RowData> extends SpiffTableOptions<TData> {}

  interface Table<TData extends RowData> extends SpiffTable<TData> {}

  interface TableState extends SpiffTableState {}

  interface Column<TData extends RowData, TValue> extends SpiffColumn<TData, TValue> {}

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface Cell<TData extends RowData, TValue> extends SpiffCell {}
}

export type Index = [rowIndex: number, columnIndex: number]

/**
 * A type that extends DeepKeys from @tanstack/react-table to only include keys for certain value types.
 *
 * @example
 * type Address = { street: string; zip: number }
 * type Person = { name: string; age: number; address: Address }
 *
 * type StringKeys = DeepKeysByType<Person, string> // "name" | "address.street"
 * type NumberKeys = DeepKeysByType<Person, number> // "age" | "address.zip"
 */
export type DeepKeysByType<T, TValue> = DeepKeys<T> extends infer K
  ? K extends string
    ? T extends object
      ? {
          [P in keyof T]: T[P] extends TValue
            ? P extends string
              ? P
              : never
            : T[P] extends object
            ? `${P extends string ? P : never}.${DeepKeysByType<T[P], TValue>}`
            : never
        }[keyof T]
      : never
    : never
  : never
