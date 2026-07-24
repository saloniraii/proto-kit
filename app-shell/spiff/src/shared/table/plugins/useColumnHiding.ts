import { Hooks, TableInstance } from "react-table"

export type UseColumnHidingOptions = Partial<{
  disableColumnHiding: boolean
}>

export type UseColumnHidingColumnOptions = Partial<{
  disableHiding: boolean
}>

export interface UseColumnHidingColumnProps {
  canHide: boolean
}

/**
 * Implement ability to disable column hiding.
 * Hiding is provided out of the box by react-table.
 */
export const useColumnHiding = <D extends object>(hooks: Hooks<D>) => {
  hooks.useInstance.push(useInstance)
}

useColumnHiding.pluginName = "useColumnHiding"

function useInstance<D extends object>(instance: TableInstance<D>) {
  const { allColumns, disableColumnHiding } = instance

  allColumns.forEach((column) => {
    column.canHide = !disableColumnHiding && !column.disableHiding
  })
}
