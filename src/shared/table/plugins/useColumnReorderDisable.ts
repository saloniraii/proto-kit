import { Hooks, TableInstance } from "react-table"

export type UseColumnReorderDisableOptions = Partial<{
  /** Disable column reorder for the entire table. */
  disableColumnReorder: boolean
}>

export interface UseColumnReorderDisableColumnProps {
  disableReorder: boolean
}

/**
 * Implement ability to disable column reoder at the table-level.
 * Column reorder itself is provided by the built-in `useColumnReorder` plugin.
 */
export const useColumnReorderDisable = <D extends object>(hooks: Hooks<D>) => {
  hooks.useInstance.push(useInstance)
}

useColumnReorderDisable.pluginName = "useColumnReorderDisable"

function useInstance<D extends object>(instance: TableInstance<D>) {
  const { allColumns, disableColumnReorder } = instance

  allColumns.forEach((column) => {
    column.disableReorder = !!disableColumnReorder
  })
}
