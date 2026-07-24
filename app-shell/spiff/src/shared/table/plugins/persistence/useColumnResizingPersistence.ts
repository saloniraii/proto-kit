import { useEffect, useState } from "react"
import {
  actions,
  ActionType,
  ensurePluginOrder,
  Hooks,
  TableInstance,
  TableState,
} from "react-table"
import { usePrevious } from "shared/hooks"
import { getColumnWidthsFromSettings, PersistencePluginOptions } from "./helpers"
import { useTableObjectView, useSaveTableObjectView } from "./hooks"

export type UseColumnResizingPersistenceOptions = PersistencePluginOptions

export type UseColumnResizingPersistenceInstanceProps = UseColumnResizingPersistenceOptions & {
  isLoadingColumnWidthsPreferences: boolean
}

actions.setColumnWidths = "setColumnWidths"

/**
 * @deprecated use `useColumnPersistence` instead.
 */
export const useColumnResizingPersistence = <D extends object>(hooks: Hooks<D>) => {
  hooks.stateReducers.push(reducer)
  hooks.useInstance.push(useInstance)
}

useColumnResizingPersistence.pluginName = "useColumnResizingPersistence"

function reducer<D extends object>(state: TableState<D>, action: ActionType) {
  switch (action.type) {
    case actions.setColumnWidths:
      return {
        ...state,
        columnResizing: {
          ...state.columnResizing,
          columnWidths: action.columnWidths,
        },
      }
    default:
      return state
  }
}

function useInstance<D extends object>(instance: TableInstance<D>) {
  const {
    disablePersistence: disabled,
    dispatch,
    persistenceOptions,
    plugins,
    state: { columnResizing },
  } = instance

  ensurePluginOrder(plugins, ["useResizeColumns"], "useColumnResizingPersistence")

  const [isLoading, setIsLoading] = useState(!disabled)

  instance.isLoadingColumnWidthsPreferences = isLoading

  const tableObjectView = useTableObjectView({ disabled, persistenceOptions })

  const saveTableObjectView = useSaveTableObjectView({ disabled, persistenceOptions })

  // Set column width from stored table object view
  useEffect(() => {
    if (!tableObjectView) return

    const columnWidths = getColumnWidthsFromSettings<D>(tableObjectView.columnsSettings)

    dispatch({ type: actions.setColumnWidths, columnWidths })

    setIsLoading(false)
  }, [dispatch, tableObjectView])

  const resizedColumnId = usePrevious(columnResizing.isResizingColumn)
  const { columnWidths, isResizingColumn } = columnResizing

  // Save column width when it is updated
  useEffect(() => {
    if (isResizingColumn) return

    if (resizedColumnId) {
      const columnSettings = {
        columnId: resizedColumnId,
        width: columnWidths[resizedColumnId],
      }
      saveTableObjectView([columnSettings])
    }
  }, [columnWidths, isResizingColumn, resizedColumnId, saveTableObjectView])
}
