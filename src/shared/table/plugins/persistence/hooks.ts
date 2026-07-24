import { useCallback } from "react"
import { first } from "lodash"
import { useCurrentUser } from "shared/hooks"
import {
  optimisticResponse,
  useCompanyTableObjectViews,
  useSaveCompanyTableObjectViews,
} from "shared/table-v2/core/persistence"
import { TableObjectViewColumnSettingsInput } from "types"
import { canManageDesigner } from "utilities/policies"
import { getEdgeNodes } from "utilities/queryUtilities"
import { PersistenceOptions } from "./useColumnPersistence"

export const useTableObjectView = ({
  disabled,
  persistenceOptions,
}: {
  disabled?: boolean
  persistenceOptions: PersistenceOptions | undefined
}) => {
  // After user queries are implemented, use preferenceType from instance to use hooks for user or company
  return useCompanyTableObjectView({ disabled, persistenceOptions })
}

export const useSaveTableObjectView = ({
  disabled,
  persistenceOptions,
}: {
  disabled?: boolean
  persistenceOptions: PersistenceOptions | undefined
}) => {
  const { currentUser } = useCurrentUser()
  // Mirrors the backend designer:manage gate to skip guaranteed-reject requests.
  const isDisabled = disabled || !canManageDesigner(currentUser)

  // After user queries are implemented, use user or company hook depending on preferenceType
  const [saveTableObjectView] = useSaveCompanyTableObjectViews()

  const {
    tableObjectId,
    tableObjectType,
    preferenceType: _preferenceType,
  } = persistenceOptions ?? {}

  return useCallback(
    (columnsSettings?: TableObjectViewColumnSettingsInput[], columnIdsToDeleteSettings?: ID[]) => {
      if (isDisabled) return

      if (!tableObjectId || !tableObjectType) {
        console.warn("Trying to save the table preferences but persistenceOptions is undefined.")
        return
      }

      saveTableObjectView({
        optimisticResponse,
        variables: {
          tableObjectId,
          tableObjectType,
          columnsSettings: columnsSettings ?? [],
          columnIdsToDeleteSettings,
        },
      })
    },
    [isDisabled, saveTableObjectView, tableObjectId, tableObjectType],
  )
}

export const useCompanyTableObjectView = ({
  disabled,
  persistenceOptions,
}: {
  disabled?: boolean
  persistenceOptions: PersistenceOptions | undefined
}) => {
  if (!persistenceOptions && !disabled) {
    console.warn("Trying to load the table preferences but persistenceOptions is undefined.")
  }

  const { data } = useCompanyTableObjectViews({
    variables: {
      tableObjectId: persistenceOptions?.tableObjectId ?? "",
    },
    fetchPolicy: "cache-first",
    skip: disabled || !persistenceOptions,
  })
  // should just be getting 1 tableObjectView, so take the first node
  return first(getEdgeNodes(data, ["currentCompany", "tableObjectViews"]))
}
