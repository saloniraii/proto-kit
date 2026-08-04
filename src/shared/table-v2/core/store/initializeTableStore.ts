import { RowData, Table } from "@tanstack/react-table"
import { createTableStore, useTableStores } from "./tableStore"

/**
 * Creates a new store for this table if it doesn't exist yet and returns a callback
 * to delete the table store.
 */
export const initializeTableStore = <TData extends RowData>(table: Table<TData>) => {
  const { createStore, destroyStore, stores } = useTableStores.getState()

  if (!stores[table.id]) {
    createStore(table.id, createTableStore(table))
  }

  return () => destroyStore(table.id)
}
