import { useContext } from "react"
import { RowData, Table } from "@tanstack/react-table"
import { omit } from "lodash"
import { create } from "zustand"
import { TableId } from "shared/table-v2/types"
import { TableInstanceContext } from "shared/table-v2/ui"
import { createContextMenuStore } from "../context_menu"
import { createEditingStore } from "../editing"
import { createFilteringStore } from "../filtering"
import { createSelectionStore } from "../selection"

export function createTableStore<TData extends RowData>(table: Table<TData>) {
  return {
    contextMenu: createContextMenuStore(),
    editing: createEditingStore(),
    filtering: createFilteringStore(),
    instance: table,
    selection: createSelectionStore(),
  }
}

type TableStore<TData extends RowData = any> = ReturnType<typeof createTableStore<TData>>

type TableStoreModule<TData extends RowData = any> = Exclude<keyof TableStore<TData>, "instance">

type State = {
  createStore: (tableId: TableId, store: TableStore) => void
  destroyStore: (tableId: TableId) => void
  stores: Record<TableId, TableStore | undefined>
}

export const useTableStores = create<State>((set) => ({
  createStore: (tableId, store) =>
    set((state) => ({ stores: { ...state.stores, [tableId]: store } })),
  destroyStore: (tableId) => set((state) => ({ stores: omit(state.stores, tableId) })),
  stores: {},
}))

/**
 * Get table store.
 *
 * @example
 * `const useSelectionStore = useTableStore(tableId, "selection")`
 * `const useSelectionStore = useTableStore("selection")`
 */
export function useTableStore<K extends TableStoreModule<TData>, TData extends RowData = any>(
  tableId: TableId,
  module: K,
): TableStore<TData>[K] | undefined
export function useTableStore<K extends TableStoreModule<TData>, TData extends RowData = any>(
  module: K,
): TableStore<TData>[K]
export function useTableStore<K extends TableStoreModule<TData>, TData extends RowData = any>(
  tableIdOrModule: TableId | K,
  maybeModule?: K,
) {
  const isInTableContext = maybeModule === undefined

  const tableContext = useContext(TableInstanceContext)
  const tableId = isInTableContext ? tableContext?.id : tableIdOrModule
  if (!tableId) {
    throw new Error(
      "useTableStore should be used within a table context or table id must be provided.",
    )
  }
  const store = useTableStores((state) => state.stores[tableId])

  // Does not throw when store is missing and table id was provided.
  if (!store && !isInTableContext) {
    return undefined
  }

  // Throws if store is missing in context.
  if (!store) {
    throw new Error(`Table store for tableId={${tableId}} is missing.`)
  }

  const module = maybeModule || (tableIdOrModule as K)
  return store[module]
}

/**
 * Get table store.
 *
 * @example
 * `const tableStore = getTableStore(tableId)`
 * `const selectionStore = getTableStore(tableId, "selection")`
 */
export function getTableStore<TData extends RowData = any>(
  tableId: TableId,
): TableStore<TData> | undefined
export function getTableStore<K extends TableStoreModule<TData>, TData extends RowData = any>(
  tableId: TableId,
  module: K,
): TableStore<TData>[K] | undefined
export function getTableStore<K extends TableStoreModule<TData>, TData extends RowData = any>(
  tableId: TableId,
  module?: K,
) {
  const state = useTableStores.getState()
  const store = state.stores[tableId]
  if (module) return store?.[module]
  return store
}

/**
 * Enable access to table instance outside of the table context.
 *
 * @example
 * `const table = getTableInstance(tableId)`
 */
export function getTableInstance<TData extends RowData = any>(
  tableId: TableId,
): Table<TData> | undefined {
  const store = getTableStore<TData>(tableId)
  return store?.instance
}

// Add debugging tools to window
if (import.meta.env.DEV) {
  window.getTableInstance = getTableInstance
  window.getTableStore = getTableStore
}
