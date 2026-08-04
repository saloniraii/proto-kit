import { keyBy } from "lodash"
import { client } from "utilities/apollo"
import { getEdgeNodes } from "utilities/queryUtilities"
import {
  CompanyTableObjectViews,
  CompanyTableObjectViewsDocument,
  SaveCompanyTableObjectViews,
  SaveCompanyTableObjectViewsVariables,
} from "./queries.generated"

/**
 * Returns optimistic response for SaveCompanyTableObjectViews mutation.
 */
export const optimisticResponse = (
  variables: SaveCompanyTableObjectViewsVariables,
): SaveCompanyTableObjectViews => {
  const { tableObjectId, tableObjectType } = variables

  const query = client.readQuery<CompanyTableObjectViews>({
    query: CompanyTableObjectViewsDocument,
    variables: { tableObjectId },
  })
  const [tableObjectView] = getEdgeNodes(query, ["currentCompany", "tableObjectViews"])

  const oldSettingsByColumnId = keyBy(tableObjectView?.columnsSettings, "columnId")
  const newSettingsByColumnId = keyBy([variables.columnsSettings].flat(), "columnId")

  const columnIds = Object.keys({ ...oldSettingsByColumnId, ...newSettingsByColumnId })
  const columnIdsToDelete = [variables.columnIdsToDeleteSettings].flat()

  const columnsSettings = columnIds
    .filter((columnId) => !columnIdsToDelete.includes(columnId))
    .map((columnId) => {
      const oldSettings = oldSettingsByColumnId[columnId]
      const newSettings = newSettingsByColumnId[columnId]
      return {
        __typename: "TableObjectColumnSettings" as const,
        columnId,
        frozen: newSettings?.frozen ?? oldSettings?.frozen ?? false,
        id: oldSettings?.id ?? `temp-${columnId}`,
        index: newSettings?.index ?? oldSettings?.index ?? null,
        sortDirection: newSettings?.sortDirection ?? oldSettings?.sortDirection ?? null,
        visible: newSettings?.visible ?? oldSettings?.visible ?? true,
        width: newSettings?.width ?? oldSettings?.width ?? null,
      }
    })

  return {
    __typename: "Mutation",
    saveTableObjectViewSettings: {
      __typename: "saveTableObjectViewSettingsPayload",
      tableObjectView: {
        __typename: "TableObjectView",
        id: tableObjectView?.id || "temp-id",
        columnsSettings,
        tableObjectId,
        tableObjectType,
      },
    },
  }
}
