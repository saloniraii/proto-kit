import { useCallback } from "react"
import {
  // This is the only valid import of useTable
  // eslint-disable-next-line no-restricted-imports
  useTable,
  TableInstance,
  Hooks,
  Meta,
  Cell,
  Row,
  useGetLatest,
  TableState,
} from "react-table"
import { useWarnOnRapidPropChanges } from "shared/hooks"
import { _fixAbsolutePositioningLayoutIssues } from "./features/layout/fixAbsolutePositioning"
import { useWarnColumnHidingPluginMissing } from "./features/visibility/useWarnColumnHidingPluginMissing"
import { useVirtualization } from "./plugins/useVirtualization"
import { TableStore, useCurrentTableStore } from "./store/store"

/**
 * Provides logic and data structures for a table component.
 */
export const useSpiffTable: typeof useTable = (options, ...plugins) => {
  _fixAbsolutePositioningLayoutIssues(options.shouldVirtualizeColumns, plugins)

  useWarnOnRapidPropChanges(options.columns, "columns")
  useWarnOnRapidPropChanges(options.data, "data")

  return useTable(
    options,
    useCommon,
    ...plugins,
    useWarnColumnHidingPluginMissing,
    useVirtualization,
  )
}

//

type CombinedTableState<D extends object> = TableState<D> & ReturnType<TableStore["getState"]>

export interface UseCommonInstanceProps<D extends object> {
  /**
   * Access the table's zustand store. Not intended for use outside library code
   * @protected
   */
  _useTableStore: TableStore
  /**
   * Get a snapshot of the table's current state, both internal table instance state
   * and any state held in the zustand store.
   */
  getState: () => CombinedTableState<D>
  registerTableRef: (node: HTMLDivElement | null) => void
  /** The outer table DOM element provided on the instance for convenience */
  tableRef: HTMLDivElement | null
  /**
   * Hook for subscribing to and accessing table state within components.
   *
   * @description
   * If the state you're accessing is part of internal table state, this hook will be
   * executed whenever the top-level `useTable` triggers a re-render of its host
   * component. If you touch any state in the zustand store, your component will be
   * subscribed to its changes, so even if the top-level hook does not update, zustand
   * store changes will trigger granular re-renders of deep components.
   *
   * As a consumer you don't need to worry about this, it should "just work".
   *
   * @example
   * ```tsx
   * const MyCell = ({ cell, instance }) => {
   *   const isSelected = instance.useTableSelector((state) => {
   *     const { selectedCells } = state
   *     return Boolean(selectedCells.find((index) => isEqual(index, cell.index)))
   *   })
   *   return <div className={isSelected && "isSelected"}>{cell.value}</div>
   * }
   * ```
   */
  useTableSelector: <T>(
    selector: (state: CombinedTableState<D>) => T,
    equals?: (a: T, b: T) => boolean,
  ) => T
}

export interface UseCommonTableProps<D extends object> {
  instance: TableInstance<D>
}

export interface UseCommonTableBodyProps<D extends object> {
  instance: TableInstance<D>
}

export interface UseCommonColumnProps {
  index: number
}

export interface UseCommonRowProps {
  /**
   * The row's current index, taking into account sort and filter. This contrasts
   * with `row.index`, which is the row's index in the original data array.
   */
  currentIndex: number
}

/**
 * Simple plugin to provide common behavior needed by all tables.
 */
const useCommon = <D extends object>(hooks: Hooks<D>) => {
  hooks.getCellProps.push(getCellProps)
  hooks.getTableProps.push(getTableProps)
  hooks.getTableBodyProps.push(getTableBodyProps)
  hooks.prepareRow.push(prepareRow)
  hooks.useInstance.push(useInstance)
  hooks.useFinalInstance.push(useFinalInstance)
}

useCommon.pluginName = "useCommon"

const getCellProps = <D extends object, V>(
  props: Record<string, unknown>,
  { cell, instance }: Meta<D, { cell: Cell<D, V> }>,
) => {
  return [
    props,
    {
      "data-index": cell.index.join("-"),
      instance,
    },
  ]
}

const getTableProps = <D extends object>(props: Record<string, unknown>, { instance }: Meta<D>) => {
  return [props, { instance }]
}

const getTableBodyProps = <D extends object>(
  props: Record<string, unknown>,
  { instance }: Meta<D>,
) => {
  return [props, { instance }]
}

function prepareRow<D extends object>(row: Row<D>) {
  row.cells.forEach((cell, index) => {
    cell.id = `${row.id}@${cell.column.id}`
    cell.index = [row.currentIndex, index]
  })
}

const useInstance = <D extends object>(instance: TableInstance<D>) => {
  const getInstance = useGetLatest(instance)

  const useTableStore: TableInstance<D>["_useTableStore"] = useCurrentTableStore()

  const getState: TableInstance<D>["getState"] = useCallback(
    () => ({ ...useTableStore.getState(), ...getInstance().state }),
    [getInstance, useTableStore],
  )

  const useTableSelector: TableInstance<D>["useTableSelector"] = useCallback(
    function useTableSelector(selector, equals) {
      return useTableStore((state) => selector({ ...state, ...getInstance().state }), equals)
    },
    [getInstance, useTableStore],
  )

  instance.visibleColumns.forEach((column, index) => (column.index = index))

  instance.registerTableRef = (node: HTMLDivElement | null) => (instance.tableRef = node)

  Object.assign(instance, {
    _useTableStore: useTableStore,
    getState,
    useTableSelector,
  })
}

const useFinalInstance = <D extends object>({ flatRows }: TableInstance<D>) => {
  // Calculate current index in `useFinalInstance` so it happens after sorting/filtering
  flatRows.forEach((row, index) => {
    row.currentIndex = index
  })
}
