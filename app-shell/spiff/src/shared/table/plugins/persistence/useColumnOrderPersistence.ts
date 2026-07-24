import { useEffect, useMemo, useRef, useState } from "react"
import { isEqual } from "lodash"
import { ensurePluginOrder, Hooks, TableInstance } from "react-table"
import {
  getColumnOrderArrayFromSettings,
  getColumnsSettingsFromColumnOrderArray,
  PersistencePluginOptions,
} from "./helpers"
import { useSaveTableObjectView, useTableObjectView } from "./hooks"

export type UseColumnOrderPersistenceOptions = PersistencePluginOptions

export type UseColumnOrderPersistenceInstanceProps = UseColumnOrderPersistenceOptions & {
  isLoadingColumnOrderPreferences: boolean
}

/**
 * @deprecated use `useColumnPersistence` instead.
 */
export const useColumnOrderPersistence = <D extends object>(hooks: Hooks<D>) => {
  hooks.useInstance.push(useInstance)
}

useColumnOrderPersistence.pluginName = "useColumnOrderPersistence"

function useInstance<D extends object>(instance: TableInstance<D>) {
  // nonPersistedColumns is used in depencency arrays and must remain stable
  const DEFAULT_NON_PERSISTED_COLUMNS = useMemo(() => [], [])

  const {
    disablePersistence: disabled,
    nonPersistedColumns = DEFAULT_NON_PERSISTED_COLUMNS,
    persistenceOptions,
    plugins,
    setColumnOrder,
    state,
  } = instance

  const columnOrder = useMemo(
    () => state.columnOrder?.filter((column) => !nonPersistedColumns.includes(column)),
    [nonPersistedColumns, state.columnOrder],
  )

  ensurePluginOrder(plugins, ["useColumnOrder"], "useColumnOrderPersistence")

  const [isLoading, setIsLoading] = useState(!disabled)

  instance.isLoadingColumnOrderPreferences = isLoading

  const tableObjectView = useTableObjectView({ disabled, persistenceOptions })

  const saveTableObjectView = useSaveTableObjectView({ disabled, persistenceOptions })

  // Set column order from stored table object view
  useEffect(() => {
    if (!tableObjectView || !tableObjectView.columnsSettings.length) return

    const columnOrder = getColumnOrderArrayFromSettings(tableObjectView.columnsSettings)

    if (columnOrder) {
      setColumnOrder(columnOrder)
    }

    setIsLoading(false)
  }, [setColumnOrder, tableObjectView])

  // Save column order when it is updated
  const prevColumnOrderRef = useRef(columnOrder)
  useEffect(() => {
    if (columnOrder.length && !isEqual(columnOrder, prevColumnOrderRef.current)) {
      const columnsSettings = getColumnsSettingsFromColumnOrderArray(columnOrder)
      saveTableObjectView(columnsSettings)
    }

    prevColumnOrderRef.current = columnOrder
  }, [columnOrder, saveTableObjectView])
}
