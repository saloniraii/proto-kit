import { TableInstance } from "react-table"

export const getRowCount = ({
  hasNext,
  initialLoadingRowCount = 25,
  loading,
  loadingRowCount = 5,
  onLoadNext,
  rows,
}: {
  hasNext?: boolean
  initialLoadingRowCount?: number
  loading?: boolean
  loadingRowCount?: number
  onLoadNext?: () => any
  rows: unknown[]
}) => {
  if (!onLoadNext) return loading ? loadingRowCount : rows.length // no infinite scroll
  if (!hasNext && !loading) return rows.length // last page
  if (!rows.length) return initialLoadingRowCount // first page
  return rows.length + loadingRowCount // can load next
}

export const getRowStyle = (style: React.CSSProperties) => ({
  position: "absolute" as const,
  left: 0,
  flex: "1 0 auto",
  width: "100%",
  ...style,
})

/**
 * Get the table's row scrolling element. Usually the table itself, but can be
 * customized via the `getVerticalScrollElement` option.
 */
export const getVerticalScrollElement = <D extends object>(
  instance: TableInstance<D>,
  tableRef: HTMLElement | null,
): HTMLElement | null => {
  if (!instance.getVerticalScrollElement) return tableRef
  if (instance.getVerticalScrollElement === "nearest")
    return (
      instance.verticalScrollElement ?? getNearestScrollElement<HTMLElement>(tableRef, "vertical")
    )
  return instance.getVerticalScrollElement()
}

/**
 * Calculate the distance between the top of the table and the top of the scroll element
 */
export const getVerticalScrollMargin = <D extends object>(
  instance: TableInstance<D>,
  tableRef: HTMLDivElement | null,
) => {
  if (!instance.getVerticalScrollElement) return 0

  const scrollElement = getVerticalScrollElement(instance, tableRef)
  const scrollElementRect = scrollElement?.getBoundingClientRect()
  const tableRect = tableRef?.getBoundingClientRect()

  if (!scrollElementRect || !scrollElement) {
    return tableRef?.offsetTop ?? 0
  }

  if (!tableRect || !tableRef) {
    return 0
  }

  const distance = scrollElementRect.top - scrollElement.scrollTop - tableRect.top

  return Math.abs(distance)
}

/**
 * Given an element, recursively search for the nearest scrollable ancestor.
 *
 * By default it will require both horizontal and vertical scrolling, but the
 * `direction` option can be used to limit the search to a single scroll axis.
 */
export const getNearestScrollElement = <T extends HTMLElement = HTMLElement>(
  element: T | null,
  direction?: "vertical" | "horizontal",
) => {
  if (!element) return null

  const property =
    direction === "vertical" ? "overflowY" : direction === "horizontal" ? "overflowX" : "overflow"

  let parent = element.parentElement
  while (parent) {
    const overflow = window.getComputedStyle(parent)[property]

    if (overflow.split(" ").every((o) => o === "auto" || o === "scroll")) {
      return parent as T
    }
    parent = parent.parentElement
  }

  return document.documentElement as T
}
