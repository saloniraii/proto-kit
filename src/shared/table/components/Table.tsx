import React, { createContext, forwardRef, HTMLAttributes, Ref, useContext, useState } from "react"
import { Virtualizer } from "@tanstack/react-virtual"
import classnames from "classnames"
import { TableProps as ReactTableProps } from "react-table"
import { useCombineRefs } from "shared/hooks"
import { useTableColumnVirtualizer } from "../plugins/useVirtualization"
import { TablePortal } from "./TablePortal"
import { Body } from "./body/Body"
import { CellContextMenu } from "./cell/components/CellContextMenu"
import { Footer } from "./footer/Footer"
import { Header } from "./header/Header"
import styles from "./Table.module.scss"

type TableProps<D extends object> = HTMLAttributes<HTMLDivElement> &
  ReactTableProps<D> & {
    /** render vertical column dividers */
    dividers?: boolean
    stretchy?: boolean
  }

const TableWithRef = <D extends object>(
  {
    children,
    className,
    dividers,
    instance,
    style: styleProp = {},
    stretchy = false,
    ...props
  }: TableProps<D>,
  ref: Ref<HTMLDivElement>,
) => {
  const [tableRef, setTableRef] = useState<HTMLDivElement | null>(null)

  const combinedRef = useCombineRefs<HTMLDivElement>(
    ref,
    setTableRef,
    (node) => instance.registerScrollElement(node ?? tableRef),
    (node) => instance.registerTableRef(node ?? tableRef),
  )

  // minWidth is applied by useFlexLayout and does not play nicely with frozen columns
  const { minWidth: _ignored, ...style } = styleProp

  const columnVirtualizer = useTableColumnVirtualizer(instance, tableRef)

  const tableContextValue: TableContextValue = {
    columnVirtualizer: instance.shouldVirtualizeColumns ? columnVirtualizer : null,
    stretchy,
    tableRef,
  }

  return (
    <div
      className={classnames(
        styles.table,
        dividers && styles.dividers,
        stretchy && styles.stretchy,
        Boolean(instance.getVerticalScrollElement) && styles.withCustomScroll,
        className,
      )}
      {...props}
      data-cy="table-container"
      ref={combinedRef}
      style={style}
    >
      <TableContext.Provider value={tableContextValue}>{children}</TableContext.Provider>
      <TablePortal tableRef={tableRef} />
      {instance.isUsingContextMenu && <CellContextMenu instance={instance} />}
    </div>
  )
}

export const Table = Object.assign(forwardRef(TableWithRef), {
  Header,
  Body,
  Footer,
})

type TableContextValue = {
  columnVirtualizer: Virtualizer<HTMLElement, Element> | null
  stretchy: boolean
  tableRef: HTMLDivElement | null
}

const TableContext = createContext<TableContextValue>({
  columnVirtualizer: null,
  stretchy: false,
  tableRef: null,
})

export const useTableRef = () => useContext(TableContext).tableRef
export const useTableContext = () => useContext(TableContext)
