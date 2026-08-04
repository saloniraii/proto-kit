import { useEffect, useState } from "react"
import { throttle } from "lodash"
import { PageInfo } from "types"
import { camelize, snakeCamelCase } from "utilities/stringUtilities"

export const useInfiniteScroll = ({
  columnMapping = {},
  containerSelector = ".content",
  sorting = {},
}: {
  columnMapping?: Record<string, string>
  containerSelector?: string
  sorting?: any
}) => {
  // Internal states for logic and values
  const [shouldFetchMore, setShouldFetchMore] = useState(false)
  const [sortColumn, setSortColumn] = useState((sorting as any)?.sortColumn)
  const [sortDirection, setSortDirection] = useState((sorting as any)?.sortDirection)

  // Helper methods to convert the query column and direction
  // into the format used in the table.
  const getDefaultSortName = (column: string) => camelize(column)
  const getDefaultSortOrder = (direction: string) => (direction ? direction.toLowerCase() : "")

  // Method to determine if table is scrolled to the bottom
  const checkScroll = () => {
    const scrollElement = document.querySelector(containerSelector)

    const scrollTop = scrollElement?.scrollTop ?? 0
    const clientHeight = scrollElement?.clientHeight ?? 0
    const scrollHeight = scrollElement?.scrollHeight ?? 0

    const scrolledHeight = clientHeight + scrollTop

    return scrolledHeight >= scrollHeight
  }

  // Listener method to be called on scroll event
  // and set `shouldFetchMore` to true if at the bottom.
  const handleScroll = throttle(() => {
    const isScrolled = checkScroll()

    if (isScrolled !== shouldFetchMore) {
      setShouldFetchMore(isScrolled)
    }
  }, 300)

  // Method returned that is passed to the table to handle sort
  // and format the colum and direction for the query.
  const handleSortChange = (newColumn: string, newDirection: string) => {
    setSortColumn(columnMapping[newColumn] || snakeCamelCase(newColumn))
    setSortDirection(newDirection.toUpperCase())
  }

  // Method to be passed to table that sets the sorting to be handled externally.
  const remoteSort = (remoteObj: any) => {
    return {
      ...remoteObj,
      sort: true,
    }
  }

  const useFetchMoreEffect = ({
    fetchMore,
    pageInfo,
    searchTerm,
  }: {
    fetchMore: (options: { variables: { cursor: string; searchTerm: string } }) => void
    pageInfo: PageInfo
    searchTerm: string
  }) => {
    const hasNextPage = pageInfo?.hasNextPage
    const cursor = pageInfo?.endCursor

    useEffect(() => {
      if (hasNextPage && shouldFetchMore && cursor) {
        setShouldFetchMore(false)
        fetchMore({ variables: { searchTerm, cursor } })
      }
    })
  }

  const useScrollListenerEffect = () => {
    useEffect(() => {
      window.addEventListener("scroll", handleScroll, true)

      return () => {
        window.removeEventListener("scroll", handleScroll, true)
      }
    })
  }

  return {
    remoteSort,
    sortQuery: { sortColumn, sortDirection },
    tableOptions: {
      defaultSortName: getDefaultSortName(sortColumn),
      defaultSortOrder: getDefaultSortOrder(sortDirection),
      onSortChange: handleSortChange,
    },
    useFetchMoreEffect,
    useScrollListenerEffect,
  }
}
