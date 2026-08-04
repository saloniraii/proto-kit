import { TableState } from "@tanstack/react-table"
import { client } from "utilities/apollo"
import { getEdgeNodes } from "utilities/queryUtilities"
import { CompanyTableObjectViews, CompanyTableObjectViewsDocument } from "./queries.generated"

export const loadTableObjectViews = ({
  onError,
  onLoad,
  tableObjectId,
}: {
  onError: (err: any) => void
  onLoad: (state: Partial<TableState>) => void
  tableObjectId: string
}) => {
  const observableQuery = client.watchQuery<CompanyTableObjectViews>({
    fetchPolicy: "cache-first",
    query: CompanyTableObjectViewsDocument,
    variables: { tableObjectId },
  })

  // watches the cache store of the query according to the options specified
  const subscription = observableQuery.subscribe({
    error: onError,
    next: ({ data }) => {
      const edgeNodes = getEdgeNodes(data, ["currentCompany", "tableObjectViews"])
      const columnsSettings = edgeNodes.at(0)?.columnsSettings || []

      const partialState = columnsSettings
        // avoid mutating apollo cache
        .slice()
        // place null indexes last
        .sort((a, b) => (a.index ?? Infinity) - (b.index ?? Infinity))
        .reduce(
          ({ columnOrder, columnSizing, columnVisibility }, columnSettings) => {
            const { columnId, index, visible, width } = columnSettings
            return {
              columnOrder: index != null ? [...(columnOrder || []), columnId] : columnOrder,
              columnSizing: width ? { ...columnSizing, [columnId]: width } : columnSizing,
              columnVisibility: !visible
                ? { ...columnVisibility, [columnId]: false }
                : columnVisibility,
            }
          },
          { columnOrder: [], columnSizing: {}, columnVisibility: {} } as Partial<TableState>,
        )

      onLoad(partialState)
    },
  })

  return () => subscription.unsubscribe()
}

/** Returns cached column settings */
export const getPreviousColumnsSettings = (tableObjectId: string) => {
  const data = client.readQuery<CompanyTableObjectViews>({
    query: CompanyTableObjectViewsDocument,
    variables: { tableObjectId },
  })
  const [tableObjectView] = getEdgeNodes(data, ["currentCompany", "tableObjectViews"])
  return tableObjectView?.columnsSettings || []
}
