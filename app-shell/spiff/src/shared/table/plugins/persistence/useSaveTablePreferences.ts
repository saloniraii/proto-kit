import { useCallback } from "react"
import { difference, isUndefined, omitBy, union } from "lodash"
import { IdType } from "react-table"
import {
  optimisticResponse,
  useSaveCompanyTableObjectViews,
} from "shared/table-v2/core/persistence"
import { PersistenceOptions } from "./useColumnPersistence"
import { TablePreferences } from "./useTablePreferences"

type UseSaveTablePreferencesProps = {
  persistenceOptions: PersistenceOptions | undefined
}

export const useSaveTablePreferences = ({ persistenceOptions }: UseSaveTablePreferencesProps) => {
  const [saveTableObjectView] = useSaveCompanyTableObjectViews()

  return useCallback(
    <D extends object>({
      columnIdsToDelete,
      columnOrder,
      columnWidths,
      hiddenColumns,
      preferences,
    }: {
      columnIdsToDelete?: IdType<D>[]
      columnOrder?: IdType<D>[]
      columnWidths?: Record<IdType<D>, number>
      hiddenColumns?: IdType<D>[]
      preferences?: TablePreferences
    }) => {
      if (!persistenceOptions) {
        return Promise.reject(
          new Error("Failed to save table preferences because persistenceOptions is not defined."),
        )
      }

      const previousColumnIds = union(
        preferences?.columnOrder,
        preferences?.hiddenColumns,
        Object.keys(preferences?.columnWidths || {}),
      )
      const columnIds = union(columnOrder, hiddenColumns, Object.keys(columnWidths || {}))

      const columnsSettings = columnIds
        .map((columnId) => ({
          columnId,
          index: columnOrder?.indexOf(columnId),
          visible: hiddenColumns !== undefined ? !hiddenColumns?.includes(columnId) : undefined,
          width: columnWidths?.[columnId],
        }))
        .map(({ columnId, ...settings }) => ({ columnId, ...omitBy(settings, isUndefined) }))

      const columnIdsToDeleteSettings =
        columnIdsToDelete || difference(previousColumnIds, columnIds)

      return saveTableObjectView({
        optimisticResponse,
        variables: {
          tableObjectId: persistenceOptions.tableObjectId,
          tableObjectType: persistenceOptions.tableObjectType,
          columnsSettings,
          columnIdsToDeleteSettings,
        },
      })
    },
    [persistenceOptions, saveTableObjectView],
  )
}
