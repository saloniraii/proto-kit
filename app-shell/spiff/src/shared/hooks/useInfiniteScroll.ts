import { RefObject, useCallback, useEffect, useRef, useState } from "react"
import { QueryResult } from "@apollo/client"
import { PageInfo } from "types"

/**
 * Handles infinite scroll with GraphQL.
 * @param fetchMore is the apollo function `fetchMore`
 * @param pageInfo this is the `pageInfo` object from the query response
 *
 * @example
 * const { data, fetchMore } = useSomeQuery()
 * const [scrollRef, loading] = useInfiniteScroll(fetchMore, data.pageInfo)
 *
 * return (
 *   <div ref={scrollRef}>
 *     {data.items.map((item) => <div>{item.name}</div>)}
 *     {loading && "Loading more..."}
 *   </div>
 * )
 */
export const useInfiniteScroll = <T extends HTMLElement = HTMLDivElement>(
  fetchMore: QueryResult["fetchMore"],
  pageInfo?: Pick<PageInfo, "endCursor" | "hasNextPage">,
): [RefObject<T>, boolean] => {
  const [loading, setLoading] = useState(false)
  const scrollElementRef = useRef<T>(null)

  const handleScroll = useCallback(() => {
    const element = scrollElementRef.current

    if (loading || !pageInfo?.hasNextPage || !element) return

    const scrolled = element.clientHeight + element.scrollTop

    if (scrolled >= element.scrollHeight) {
      setLoading(true)
      fetchMore({ variables: { cursor: pageInfo?.endCursor } }).then(() => setLoading(false))
    }
  }, [fetchMore, loading, pageInfo])

  useEffect(() => {
    const element = scrollElementRef.current

    element?.addEventListener("scroll", handleScroll, { passive: true })
    return () => element?.removeEventListener("scroll", handleScroll)
  }, [handleScroll])

  return [scrollElementRef, loading]
}
