import { useEffect, useMemo, useRef, useState } from "react"
import { getIsPageIndexTooLarge } from "./helpers"

type PaginationNavProps = {
  endIndex: number
  onNextClick: () => void
  onPreviousClick: () => void
  startIndex: number
  totalCount: number
}

type UsePaginationNavParams<T> = {
  count?: number
  items: T[]
}

export const usePaginationNav = <T>({
  items,
  count = 50,
}: UsePaginationNavParams<T>): [T[], PaginationNavProps] => {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const hasMultiplePages = index >= count
    if (hasMultiplePages) {
      const isOutOfScope = getIsPageIndexTooLarge(index, items.length)
      if (isOutOfScope) setIndex(index - count)
    }
  }, [count, index, items.length])

  const onNextClick = () => setIndex(index + count)
  const onPreviousClick = () => setIndex(index - count)

  const paginatedItems = items.slice(index, index + count)
  const paginationNavProps = {
    startIndex: index,
    endIndex: index + count,
    totalCount: items.length,
    onNextClick,
    onPreviousClick,
  }

  return [paginatedItems, paginationNavProps]
}

export const usePagination = (
  items: Array<any>,
  { enabled = false, searchTerm }: { enabled: boolean; searchTerm: string },
) => {
  const [page, setPage] = useState(0)
  const debouncedPage = useDebouncedValue(page)

  const debouncedSearchTerm = useDebouncedValue(searchTerm, 500)
  useEffect(() => {
    setPage(0)
  }, [debouncedSearchTerm])

  return useMemo(() => {
    const PER_PAGE = 30
    const maxPages = Math.ceil(items.length / PER_PAGE)
    const hasPages = items.length > PER_PAGE
    const paginatedLines = enabled
      ? items.slice(debouncedPage * PER_PAGE, debouncedPage * PER_PAGE + PER_PAGE)
      : items

    return [paginatedLines, { hasPages, maxPages, page, setPage }]
  }, [debouncedPage, enabled, items, page])
}

export const useDebouncedValue = <T extends any>(value: T, delay = 200): T => {
  const timeoutRef = useRef<number | null>(null)
  const [debouncedValue, set] = useState(value)

  useEffect(() => {
    if (value !== debouncedValue) {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
      timeoutRef.current = window.setTimeout(() => {
        set(value)
      }, delay)
    }
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [debouncedValue, delay, value])

  return debouncedValue
}
