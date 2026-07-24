import { useMemo } from "react"
import { ApolloError } from "@apollo/client"
import { filter, first, omit } from "lodash"
import { useCompanyTableObjectViews } from "shared/table-v2/core/persistence"
import { getEdgeNodes } from "utilities/queryUtilities"
import {
  getColumnOrderArrayFromSettings,
  getColumnWidthsFromSettings,
  getHiddenColumnsFromSettings,
} from "./helpers"
import { PersistenceOptions } from "./useColumnPersistence"

type UseTablePreferencesProps = {
  nonPersistedColumns?: ID[]
  persistenceOptions: PersistenceOptions | undefined
  skip?: boolean
}

export type TablePreferences = {
  columnOrder: string[]
  columnWidths: Record<string, number>
  error?: ApolloError
  hiddenColumns: string[]
  loading: boolean
}

export const useTablePreferences = ({
  nonPersistedColumns,
  persistenceOptions,
  skip,
}: UseTablePreferencesProps) => {
  if (!persistenceOptions && !skip) {
    console.warn("Failed to load table preferences because persistenceOptions is not defined.")
  }

  const { data, error, loading } = useCompanyTableObjectViews({
    fetchPolicy: "cache-first",
    skip: skip || !persistenceOptions,
    variables: {
      tableObjectId: persistenceOptions?.tableObjectId ?? "",
    },
  })

  const settings = first(getEdgeNodes(data, ["currentCompany", "tableObjectViews"]))
    ?.columnsSettings

  return useMemo((): TablePreferences => {
    if (!settings) {
      return { columnOrder: [], columnWidths: {}, error, hiddenColumns: [], loading }
    }

    const isPersisted = (columnId: ID) => !(nonPersistedColumns || []).includes(columnId)

    const columnOrder = filter(getColumnOrderArrayFromSettings(settings) || [], isPersisted)
    const hiddenColumns = filter(getHiddenColumnsFromSettings(settings) || [], isPersisted)

    const columnWidths = omit(getColumnWidthsFromSettings(settings), nonPersistedColumns || [])

    return { columnOrder, columnWidths, error, hiddenColumns, loading }
  }, [error, loading, nonPersistedColumns, settings])
}
