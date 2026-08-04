import { RowData, Table, TableOptions, TableState } from "@tanstack/react-table"

export interface PersistenceModel<TData extends RowData>
  extends Pick<
    TableOptions<TData>,
    | "onColumnFiltersChange"
    | "onColumnOrderChange"
    | "onColumnPinningChange"
    | "onColumnSizingChange"
    | "onColumnVisibilityChange"
    | "onGlobalFilterChange"
    | "onSortingChange"
    | "loadState"
  > {}

export interface PersistenceTableState {
  isStateLoaded: boolean
}

export interface PersistenceOptions<TData extends RowData> {
  /** Enables/disables table state persistence. */
  enablePersistence: boolean
  /** This option is a factory for the persistence model, responsible for loading and saving state. */
  getPersistenceModel?: (table: Table<TData>) => PersistenceModel<TData>
  /**
   * Load or subscribe to table state changes. This function will be called on table mount and may
   * return a callback to unsubscribe on table unmount.
   */
  loadState?: (options: {
    onError: (err: any) => void
    onLoad: (state: Partial<TableState>) => void
  }) => (() => void) | void
}

export interface PersistenceInstance {
  /** Returns whether the initial state is loaded. */
  getIsStateLoaded: () => boolean
  /** Loads the initial state if needed. */
  loadState: () => (() => void) | void
}
