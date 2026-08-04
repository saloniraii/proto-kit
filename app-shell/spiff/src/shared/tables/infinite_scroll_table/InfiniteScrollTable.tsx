import React, { PropsWithChildren, useCallback, useEffect, useRef } from "react"
import classNames from "classnames"
import { underscore } from "inflection"
import { isEmpty, throttle } from "lodash"
import {
  BootstrapTable,
  BootstrapTableProps,
  Options,
  RemoteObjSpec,
  SortOrder,
} from "react-bootstrap-table"
import { useDispatch } from "react-redux"
import { useEventListener } from "shared/hooks"
import { loadNextBatch } from "shared/tables/infinite_scroll_table/helpers"
import { useCoreSelector } from "src/redux/helpers"
import { newBatchRequested, newBatchLoaded } from "src/redux/table/tableActions"
import { camelize } from "utilities/stringUtilities"

type SortConfig = { column: string; direction: "ASC" | "DESC" }

type InfiniteScrollTableProps<T extends object> = Partial<BootstrapTableProps> &
  PropsWithChildren<{
    batchLoadInfo?: any
    columnMapping?: Record<string, string>
    customBatchLoad?: () => void
    displayItems?: T[]
    initialSortConfig?: SortConfig
    items: T[]
    onSortChange?: (config: SortConfig) => void
    prefetchDistance?: number
    scrollContainer?: string
    tableClassName?: string
    tableOptions?: Options<T>
  }>

/**
 * This component provides a table with infinite scroll behavior. Data fetching
 * and transformation must be done on a parent component.
 */
export const InfiniteScrollTable = <T extends object>({
  batchLoadInfo,
  children,
  columnMapping = {},
  customBatchLoad,
  initialSortConfig,
  items,
  displayItems = [],
  onSortChange,
  tableClassName,
  tableOptions,
  scrollContainer,
  prefetchDistance = 350,
  ...tableProps
}: InfiniteScrollTableProps<T>) => {
  const dispatch = useDispatch()
  const tableContainerRef = useRef<HTMLDivElement>(null)

  const isNewBatchRequested = useCoreSelector((state) => state.table.newBatchRequested)

  const isScrolledToBatchLoadPosition = useCallback(() => {
    const scrollElement = scrollContainer
      ? document.querySelector(scrollContainer)
      : tableContainerRef.current

    if (!scrollElement) return false

    const scrolledHeight = scrollElement.clientHeight + scrollElement.scrollTop

    return scrolledHeight + prefetchDistance >= scrollElement.scrollHeight
  }, [prefetchDistance, scrollContainer])

  const handleScroll = useCallback(() => {
    if (!isNewBatchRequested && isScrolledToBatchLoadPosition()) {
      // prevent loading of new batches until the last batch request has finished

      dispatch(newBatchRequested())

      if (batchLoadInfo) return loadNextBatch(batchLoadInfo)

      return customBatchLoad?.()
    }
  }, [batchLoadInfo, customBatchLoad, dispatch, isNewBatchRequested, isScrolledToBatchLoadPosition])

  const throttledHandleScroll = useCallback(throttle(handleScroll, 150), [handleScroll])

  useEventListener("scroll", throttledHandleScroll, window, true)

  useEffect(() => {
    // A new batch was requested, and server results are available with `items`
    // TODO: Use better condition, length is unreliable

    if (isNewBatchRequested) {
      dispatch(newBatchLoaded())
    }
  }, [items.length, isNewBatchRequested, dispatch])

  // The column and direction returned from the onSortChange event
  // are transformed to strings that the db can sort by on the backend.

  const handleSortChange = (rawColumn: keyof T, rawDirection: SortOrder) => {
    // "overwrittenBy.name" => "users.name"
    const column = columnMapping[String(rawColumn)] || underscore(String(rawColumn))
    // "asc" => "ASC"
    const direction = rawDirection === "asc" ? "ASC" : "DESC"

    onSortChange?.({ column, direction })
  }

  // Convert the intialSortConfig values from graphQL to
  // bootstrap format before setting them to defaults
  const options: Options<T> = {
    ...tableOptions,
    defaultSortName: camelize(initialSortConfig?.column) as keyof T,
    defaultSortOrder: initialSortConfig?.direction === "DESC" ? "desc" : "asc",
    onSortChange: handleSortChange,
  }

  // Prevents the table from sorting data internally
  const remote = (remoteObj: RemoteObjSpec) => {
    remoteObj.sort = true
    return remoteObj
  }

  // items: items from the last server call
  // displayItems: items from redux. These include edit/ selection state
  const data = isEmpty(displayItems) ? items : displayItems

  return (
    <div
      className="infinite-scroll-table paginated-table-container"
      data-cy="paginated-table-container"
      ref={tableContainerRef}
      style={scrollContainer ? {} : { height: "100%", overflowY: "auto" }}
    >
      <BootstrapTable
        {...tableProps}
        containerClass={classNames("paginated-table", "without-hover-highlight", tableClassName)}
        data={data}
        options={options}
        remote={remote}
      >
        {children}
      </BootstrapTable>
    </div>
  )
}
