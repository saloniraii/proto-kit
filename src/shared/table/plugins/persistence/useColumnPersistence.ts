import { useEffect, useMemo, useState } from "react"
import { difference, isEqual, isNil } from "lodash"
import {
  ActionType,
  Hooks,
  IdType,
  TableInstance,
  TableState,
  actions,
  ensurePluginOrder,
} from "react-table"
import { usePrevious } from "shared/hooks"
import { TableObjectType } from "types"
import { identity } from "utilities/identity"
import { INDEX_COLUMN_ID } from "../useIndexColumn"
import { useSaveTablePreferences } from "./useSaveTablePreferences"
import { useTablePreferences } from "./useTablePreferences"

export type PersistenceOptions = {
  /** @todo: "company" | "user" */
  preferenceType?: "company"
  tableObjectId: string
  tableObjectType: `${TableObjectType}`
}

export type UseColumnPersistenceOptions<D extends object> = Partial<{
  disableColumnOrderPersistence?: boolean
  disableColumnSizingPersistence?: boolean
  disableColumnVisibilityPersistence?: boolean
  /**
   * disableEditing: when true, preferences are loaded but not saved.
   * This is different from `disabled` set below which doesn't load preferences.
   */
  disableEditing?: boolean
  disablePersistence?: boolean
  nonPersistedColumns?: IdType<D>[]
  persistenceOptions?: PersistenceOptions
  /**
   * Changes the persisted column order before the table state is set.
   */
  setColumnOrderFromPreferences?: (persistedColumnOrder: string[]) => string[]
  /**
   * Changes the persisted column widths before the table state is set.
   */
  setColumnsWidthsFromPreferences?: (
    persistedColumnWidths: Record<string, number>,
  ) => Record<string, number>
  /**
   * Changes the persisted hidden columns before the table state is set.
   */
  setHiddenColumnsFromPreferences?: (persistedHiddenColumns: string[]) => string[]
}>

export type UseColumnPersistenceInstanceProps<D extends object> = UseColumnPersistenceOptions<D> & {
  /**
   * Indicate whether table preferences were loaded and set already or not.
   * This can be used for instance to not render the table until the column
   * order is set, avoiding columns to shift around.
   */
  preferencesLoaded: boolean
}

actions.setColumnWidths = "setColumnWidths"

export const useColumnPersistence = <D extends object>(hooks: Hooks<D>) => {
  hooks.stateReducers.push(reducer)
  hooks.useInstance.push(useInstance)
}
useColumnPersistence.pluginName = "useColumnPersistence"

function useInstance<D extends object>(instance: TableInstance<D>) {
  const {
    disableColumnOrderPersistence = false,
    disableColumnSizingPersistence = false,
    disableColumnVisibilityPersistence = false,
    disablePersistence = false,
    disableEditing = false,
    dispatch,
    persistenceOptions,
    plugins,
    setColumnOrder,
    setColumnOrderFromPreferences = identity,
    setColumnsWidthsFromPreferences = identity,
    setHiddenColumns,
    setHiddenColumnsFromPreferences = identity,
    state,
  } = instance

  ensurePluginOrder(
    plugins,
    ["useColumnHiding", "useColumnOrder", "useResizeColumns"],
    "useColumnPersistence",
  )

  const nonPersistedColumns = useMemo(
    () => [INDEX_COLUMN_ID, ...(instance.nonPersistedColumns || [])],
    [instance.nonPersistedColumns],
  )

  const allColumns = useMemo(() => {
    return instance.allColumns
      .map((column) => column.id)
      .filter((id) => !nonPersistedColumns.includes(id))
  }, [instance.allColumns, nonPersistedColumns])

  const disabled =
    disablePersistence ||
    (disableColumnOrderPersistence &&
      disableColumnSizingPersistence &&
      disableColumnVisibilityPersistence)

  const columnOrder = useMemo(() => {
    if (disabled || disableColumnOrderPersistence) {
      return undefined
    }
    return state.columnOrder?.filter((column) => !nonPersistedColumns.includes(column))
  }, [disableColumnOrderPersistence, disabled, nonPersistedColumns, state.columnOrder])

  const { columnWidths, resizingColumnId } = useMemo(() => {
    if (disabled || disableColumnSizingPersistence) {
      return { columnWidths: {} as Record<IdType<D>, number>, resizingColumnId: undefined }
    }

    const columnWidths = Object.keys(state.columnResizing?.columnWidths || {})
      .filter((columnId) => !nonPersistedColumns.includes(columnId))
      .reduce(
        (columnWidths, columnId) => ({
          ...columnWidths,
          [columnId]: state.columnResizing.columnWidths[columnId],
        }),
        {} as Record<IdType<D>, number>,
      )

    return { columnWidths, resizingColumnId: state.columnResizing?.isResizingColumn }
  }, [disableColumnSizingPersistence, disabled, nonPersistedColumns, state.columnResizing])

  const hiddenColumns = useMemo(() => {
    if (disabled || disableColumnVisibilityPersistence) {
      return undefined
    }
    return state.hiddenColumns?.filter((column) => !nonPersistedColumns.includes(column))
  }, [disableColumnVisibilityPersistence, disabled, nonPersistedColumns, state.hiddenColumns])

  const preferences = useTablePreferences({
    nonPersistedColumns,
    persistenceOptions,
    skip: disabled,
  })

  const previousPreferencesColumnOrder = usePrevious(preferences.columnOrder)
  const previousPreferencesColumnWidths = usePrevious(preferences.columnWidths)
  const previousPreferencesHiddenColumns = usePrevious(preferences.hiddenColumns)

  const [preferencesLoaded, setPreferencesLoaded] = useState(disabled)

  /**
   * Updates table state when persisted preferences changes.
   */
  useEffect(() => {
    if (preferences.loading || preferences.error) return

    if (
      !disableColumnOrderPersistence &&
      !isEqual(columnOrder, preferences.columnOrder) &&
      !isEqual(preferences.columnOrder, previousPreferencesColumnOrder)
    ) {
      setColumnOrder(setColumnOrderFromPreferences(preferences.columnOrder))
    }

    if (
      !disableColumnSizingPersistence &&
      !resizingColumnId &&
      !isEqual(columnWidths, preferences.columnWidths) &&
      !isEqual(preferences.columnWidths, previousPreferencesColumnWidths)
    ) {
      dispatch({
        type: actions.setColumnWidths,
        columnWidths: setColumnsWidthsFromPreferences(preferences.columnWidths),
      })
    }

    if (
      !disableColumnVisibilityPersistence &&
      !isEqual(hiddenColumns, preferences.hiddenColumns) &&
      !isEqual(preferences.hiddenColumns, previousPreferencesHiddenColumns)
    ) {
      setHiddenColumns(setHiddenColumnsFromPreferences(preferences.hiddenColumns))
    }

    if (!preferences.loading) {
      setPreferencesLoaded(true)
    }
  }, [
    columnOrder,
    columnWidths,
    disableColumnOrderPersistence,
    disableColumnSizingPersistence,
    disableColumnVisibilityPersistence,
    dispatch,
    hiddenColumns,
    preferences.columnOrder,
    preferences.columnWidths,
    preferences.error,
    preferences.hiddenColumns,
    preferences.loading,
    previousPreferencesColumnOrder,
    previousPreferencesColumnWidths,
    previousPreferencesHiddenColumns,
    resizingColumnId,
    setColumnOrder,
    setColumnOrderFromPreferences,
    setColumnsWidthsFromPreferences,
    setHiddenColumns,
    setHiddenColumnsFromPreferences,
  ])

  const saveTablePreferences = useSaveTablePreferences({ persistenceOptions })

  const previousColumnOrder = usePrevious(preferencesLoaded ? columnOrder : [])
  const previousHiddenColumns = usePrevious(preferencesLoaded ? hiddenColumns : [])
  const previousResizingColumnId = usePrevious(preferencesLoaded ? resizingColumnId : undefined)

  /**
   * Persist preferences when table state changes.
   */
  useEffect(() => {
    if (!preferencesLoaded || disabled || disableEditing) return

    if (
      (!disableColumnOrderPersistence &&
        !isEqual(columnOrder, previousColumnOrder) &&
        !isEqual(columnOrder, preferences.columnOrder)) ||
      (!disableColumnVisibilityPersistence &&
        !isEqual(hiddenColumns, previousHiddenColumns) &&
        !isEqual(hiddenColumns, preferences.hiddenColumns)) ||
      (!disableColumnSizingPersistence &&
        !isNil(previousResizingColumnId) &&
        isNil(resizingColumnId))
    ) {
      saveTablePreferences({ columnOrder, columnWidths, hiddenColumns, preferences })
    }
  }, [
    columnOrder,
    columnWidths,
    disableColumnOrderPersistence,
    disableColumnSizingPersistence,
    disableColumnVisibilityPersistence,
    disabled,
    disableEditing,
    hiddenColumns,
    preferences,
    preferencesLoaded,
    previousColumnOrder,
    previousHiddenColumns,
    previousResizingColumnId,
    resizingColumnId,
    saveTablePreferences,
  ])

  const previousPreferencesLoaded = usePrevious(preferencesLoaded)
  /**
   * Updates the column order once loaded when new columns have been added.
   */
  useEffect(() => {
    if (!preferencesLoaded || previousPreferencesLoaded) return

    if (!disabled && !disableColumnOrderPersistence) {
      const additionalColumns = allColumns.filter((id) => !columnOrder?.includes(id))

      if (additionalColumns.length > 0) {
        setColumnOrder((columnOrder) => [...columnOrder, ...additionalColumns])
      }
    }
  }, [
    allColumns,
    columnOrder,
    disableColumnOrderPersistence,
    disabled,
    preferencesLoaded,
    previousPreferencesLoaded,
    setColumnOrder,
  ])

  const previousAllColumns = usePrevious(allColumns)
  /**
   * Removes preferences when a column has been removed.
   */
  useEffect(() => {
    if (!preferencesLoaded || disabled || disableEditing) return

    if (previousAllColumns && allColumns.length < previousAllColumns.length) {
      const columnIdsToDelete = difference(previousAllColumns, allColumns)
      if (columnIdsToDelete.length > 0) {
        saveTablePreferences({ columnIdsToDelete })
      }
    }
  }, [
    allColumns,
    disabled,
    disableEditing,
    preferencesLoaded,
    previousAllColumns,
    saveTablePreferences,
  ])

  Object.assign(instance, { preferencesLoaded })
}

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
