import { get, cloneDeep } from "lodash"

// This helper queries for, and appends, the next batch of results to an
// existing apollo query. `fetchMore` requires only the cursor of the last
// item received as the original query (data) provides all other
// information about the query: query doc, batch size, `searchTerm`, `sort`, etc.
// The last cursor can be found by adding the `pageInfo` object to the query
// with the `endCursor field`

// Parameters:
//   - data: the root data object returned by apollo
//     - for a component with a single query: `this.props.data`
//     - for a component with named queries: `this.props.dealsIndexQuery`
//   - fetchMore: the apollo function `fetchMore` that is called to oddly enough
//     fetch more data. For standard queries, this is contained in the data object,
//     but for the new `useQuery` method, it is outside the data structure, so we
//     break it out separately to this can be used for both.
//   - pathToItems: a string representing the object path to where items
//     to be paginated can be found (and merged) in the apollo response
//      i.e. "currentUser.company.deals"
//   - afterBatchReceived: a callback fired after receiving the next batch of
//     data this can be useful to add behavior with the newEdges received

export const loadNextBatch = ({ data, fetchMore, pathToItems, afterBatchReceived }) => {
  const prevEdges = get(data, pathToItems).edges
  const prevPageInfo = get(data, pathToItems).pageInfo

  if (!prevPageInfo.hasNextPage) {
    return
  }

  return fetchMore({
    variables: { cursor: prevPageInfo.endCursor },
    updateQuery: (previousResult, { fetchMoreResult }) => {
      const newEdges = get(fetchMoreResult, pathToItems).edges
      const newPageInfo = get(fetchMoreResult, pathToItems).pageInfo

      const combinedResult = cloneDeep(previousResult)

      get(combinedResult, pathToItems).edges = [...prevEdges, ...newEdges]
      get(combinedResult, pathToItems).pageInfo = newPageInfo

      afterBatchReceived && afterBatchReceived(prevEdges, newEdges)

      return combinedResult
    },
  })
}
