import { ApolloCache, DefaultContext, MutationUpdaterFunction } from "@apollo/client"
import {
  CompanyTableObjectViews,
  CompanyTableObjectViewsDocument,
  SaveCompanyTableObjectViews,
  SaveCompanyTableObjectViewsVariables,
} from "./queries.generated"

export const updateCache: MutationUpdaterFunction<
  SaveCompanyTableObjectViews,
  SaveCompanyTableObjectViewsVariables,
  DefaultContext,
  ApolloCache<any>
> = (cache, { data }) => {
  const tableObjectView = data?.saveTableObjectViewSettings?.tableObjectView
  const tableObjectId = tableObjectView?.tableObjectId

  const cached = cache.readQuery<CompanyTableObjectViews>({
    query: CompanyTableObjectViewsDocument,
    variables: { tableObjectId },
  })

  if (!cached) return

  cache.writeQuery<CompanyTableObjectViews>({
    data: {
      __typename: "Query",
      currentCompany: {
        ...cached.currentCompany,
        tableObjectViews: {
          __typename: "TableObjectViewConnection",
          edges: [{ __typename: "TableObjectViewEdge", node: tableObjectView }],
        },
      },
    },
    query: CompanyTableObjectViewsDocument,
    variables: { tableObjectId },
  })
}
