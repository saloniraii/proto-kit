import React, { Fragment, useEffect, useRef } from "react"
import classNames from "classnames"
import { partition } from "lodash"
import { HeaderGroup as HeaderGroupType, TableHeaderProps } from "react-table"
import { useTableContext, useTableRef } from "../Table"
import styles from "./HeaderGroup.module.scss"

type HeaderGroupProps<D extends object = {}> = TableHeaderProps & {
  headerGroup: HeaderGroupType<D>
}

export const HeaderGroup = <D extends object = {}>({
  headerGroup,
  frozenHeadersWidth,
  nonFrozenHeadersWidth,
  ...props
}: HeaderGroupProps<D>) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const tableRef = useTableRef()

  const columnVirtualizer = useTableContext().columnVirtualizer
  const visibleHeaders = columnVirtualizer
    ? columnVirtualizer.getVirtualItems().map((item) => headerGroup.headers[item.index])
    : headerGroup.headers
  const [frozenHeaders, headers] = partition(visibleHeaders, "isFrozen")

  useEffect(() => {
    const container = containerRef.current

    if (tableRef && container) {
      // manual DOM manipulation here instead of local state for better performance
      const resizeObserver = new ResizeObserver(() => {
        const subGroups = Array.from(container.children) as HTMLElement[]
        const columnHeaders = Array.from(
          container.querySelectorAll<HTMLElement>(`[role="columnheader"]`),
        )
        const height = Math.max(...columnHeaders.map(measureHeight))

        // ensure all subgroups have equal height
        subGroups.forEach((subGroup) => (subGroup.style.height = `${height}px`))

        // ensure that parent pushes the content down
        const parent = container.parentElement as HTMLElement
        parent.style.height = `${height}px`

        // ensure floating header element has same height as table
        container.style.height = "auto"
        container.style.height = `${tableRef.scrollHeight}px`
      })

      resizeObserver.observe(container)
      resizeObserver.observe(tableRef)
      // it's not possible to directly monitor scrollHeight changes, so we need
      // to detect body height changes too
      const body = tableRef?.querySelector<HTMLElement>("[role='rowgroup']")
      if (body) resizeObserver.observe(body)

      return () => resizeObserver.disconnect()
    }
  }, [tableRef])

  const renderSubGroup = (
    headers: HeaderGroupType<D>[],
    { offsetLeft = 0, width }: { offsetLeft?: number; width: number | undefined },
  ) => {
    const transform = offsetLeft ? `translateX(${offsetLeft}px)` : undefined

    return (
      <div
        className={classNames("header-subgroup", styles.subGroup)}
        data-cy="table-header-subgroup"
        style={{ transform, width }}
      >
        {headers.map((column) => (
          <Fragment key={column.id}>{column.render("Header")}</Fragment>
        ))}
      </div>
    )
  }

  return (
    <div className={classNames("header-group", styles.headerGroup)} ref={containerRef} {...props}>
      {renderSubGroup(frozenHeaders, { width: frozenHeadersWidth })}
      {renderSubGroup(headers, {
        offsetLeft: frozenHeadersWidth ? 0 - frozenHeadersWidth : 0,
        width: nonFrozenHeadersWidth,
      })}
    </div>
  )
}

// mesure element's height (includes padding and border if box-sizing: border-box)
const measureHeight = (header: HTMLElement) => header.getBoundingClientRect().height
