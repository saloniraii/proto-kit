import { useCallback } from "react"
import { isUndefined, omitBy } from "lodash"
import { IdType } from "react-table"
import {
  optimisticResponse,
  updateCache,
  useSaveCompanyTableObjectViews,
} from "shared/table-v2/core/persistence"
import { PersistenceOptions } from "./useColumnPersistence"

type UseSaveColumnPreferencesProps = {
  persistenceOptions: PersistenceOptions | undefined
}

export const useSaveColumnPreferences = ({ persistenceOptions }: UseSaveColumnPreferencesProps) => {
  const [saveTableObjectView] = useSaveCompanyTableObjectViews()

  return useCallback(
    <D extends object>({
      columnId,
      index,
      visible,
      width,
    }: {
      columnId: IdType<D>
      index?: number
      visible?: boolean
      width?: number
    }) => {
      if (!persistenceOptions) {
        return Promise.reject(
          new Error("Failed to save column preferences because persistenceOptions is not defined."),
        )
      }

      const settings = { columnId, ...omitBy({ index, visible, width }, isUndefined) }

      return saveTableObjectView({
        optimisticResponse,
        update: updateCache,
        variables: {
          columnsSettings: [settings],
          tableObjectId: persistenceOptions.tableObjectId,
          tableObjectType: persistenceOptions.tableObjectType,
        },
      })
    },
    [persistenceOptions, saveTableObjectView],
  )
}
