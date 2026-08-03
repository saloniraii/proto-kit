import { QueryHookOptions, TypedDocumentNode, useQuery } from "@apollo/client"
import { ClickHandlerProps } from "./ServerPaginationNav.types"

type PaginationVariables = {
  after: Maybe<string>
  before: Maybe<string>
  first: Maybe<number>
  last: Maybe<number>
}

export const useServerPaginationQuery = (
  queryDocument: TypedDocumentNode,
  options: QueryHookOptions = {},
) => {
  const { data, loading, fetchMore } = useQuery(queryDocument, options)

  // this resets the pagination variables from the previous search
  const resetVariables: PaginationVariables = {
    first: null,
    last: null,
    before: null,
    after: null,
  }

  const onNextClick = ({ endCursor, pageCount }: ClickHandlerProps) => {
    const nextVariables = {
      ...resetVariables,
      first: pageCount,
      after: endCursor,
    }

    fetchMore({
      variables: nextVariables,
      updateQuery: (_previous, { fetchMoreResult }) => fetchMoreResult,
    })
  }

  const onPreviousClick = ({ startCursor, pageCount }: ClickHandlerProps) => {
    const previousVariables = {
      ...resetVariables,
      last: pageCount,
      before: startCursor,
    }

    fetchMore({
      variables: previousVariables,
      updateQuery: (_previous, { fetchMoreResult }) => fetchMoreResult,
    })
  }

  return { data, loading, onNextClick, onPreviousClick }
}
