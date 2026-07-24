import { useCallback, useEffect, useMemo, useState } from "react"
import { TableInstance } from "react-table"
import { throttleRaf } from "utilities/throttleRaf"
import { useGetLatest } from "utilities/useGetLatest"
import { getVerticalScrollElement, getVerticalScrollMargin } from "./bodyHelpers"

/**
 * Calculate the row virtualizer's scroll margin. Watches the table and scroll
 * element for changes.
 */
export const useVerticalScrollMargin = <D extends object>(
  instance: TableInstance<D>,
  tableRef: HTMLDivElement | null,
) => {
  const [scrollMargin, setScrollMargin] = useState(0)
  const getInstance = useGetLatest(instance)
  const getTableRef = useGetLatest(tableRef)

  const measure = useCallback(
    throttleRaf(() => {
      setScrollMargin(getVerticalScrollMargin(getInstance(), getTableRef()))
    }),
    [getInstance, getTableRef],
  )

  const resizeObserver = useMemo(() => new ResizeObserver(measure), [measure])

  /** Watch the scroll element for size changes */
  useEffect(() => {
    const verticalScrollElement = getVerticalScrollElement(getInstance(), tableRef)

    if (!verticalScrollElement) return

    resizeObserver.observe(verticalScrollElement)

    return () => {
      resizeObserver.unobserve(verticalScrollElement)
    }
  }, [getInstance, resizeObserver, tableRef])

  /** Watch the table itself for size changes */
  useEffect(() => {
    if (!tableRef) return

    resizeObserver.observe(tableRef)

    return () => {
      resizeObserver.unobserve(tableRef)
    }
  }, [resizeObserver, tableRef])

  /**
   * We also need to know if things move around in side the scroll container,
   * potentially moving the table up or down. We can't monitor the container's
   * scroll height directly, but we can monitor its children's heights.
   */
  useEffect(() => {
    const { verticalScrollElement } = getInstance()

    if (!verticalScrollElement) return

    const children = Array.from(verticalScrollElement.children)
    children.forEach((child) => resizeObserver.observe(child))

    return () => {
      children.forEach((child) => resizeObserver.unobserve(child))
    }
  }, [getInstance, resizeObserver, tableRef])

  return scrollMargin
}
