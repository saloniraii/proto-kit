import { isEmpty } from "lodash"
import { client } from "utilities/apollo"
import { optimisticResponse } from "./optimisticResponse"
import {
  SaveCompanyTableObjectViewsDocument,
  SaveCompanyTableObjectViewsVariables,
} from "./queries.generated"
import { updateCache } from "./updateCache"

/** Sends a mutation to save table columns settings with optimistic response */
export const saveTableObjectViews = (variables: SaveCompanyTableObjectViewsVariables) => {
  const { columnIdsToDeleteSettings, columnsSettings } = variables

  if (isEmpty(columnIdsToDeleteSettings) && isEmpty(columnsSettings)) return

  client.mutate({
    mutation: SaveCompanyTableObjectViewsDocument,
    optimisticResponse,
    update: updateCache,
    variables,
  })
}
