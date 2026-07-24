import React, { forwardRef, HTMLAttributes, Ref } from "react"
import classnames from "classnames"
import { ColumnInstance } from "react-table"
import { Portal } from "shared/portal"
import { useTableContext } from "../Table"
import { useCalculatedHeight } from "./ColumnSnapshot.hooks"
import styles from "./ColumnSnapshot.module.scss"

type ColumnSnapshotProps<D extends object = {}> = HTMLAttributes<HTMLElement> & {
  className?: string
  column: ColumnInstance<D>
  portal?: string
  visible?: boolean
}

/**
 * The column snapshot is a ghost component that represents the entire column,
 * including header, body and footer. We can use it for column highlighting,
 * dragging effect, etc.
 */
const ColumnSnapshotWithRef = <D extends object = {}>(
  { className, column, portal, style, visible, ...props }: ColumnSnapshotProps<D>,
  ref: Ref<HTMLDivElement>,
) => {
  const { stretchy, tableRef } = useTableContext()
  const height = useCalculatedHeight(tableRef)
  const { minWidth, width = column.totalWidth, flex } = column.getHeaderProps().style || {}

  const classNames = classnames(styles.columnSnapshot, !visible && styles.hidden, className)

  return !portal ? (
    <div className={classNames} ref={ref} style={{ height, ...style }} {...props} />
  ) : (
    <Portal container={tableRef?.querySelector(portal)}>
      <div
        className={classnames(classNames, stretchy && styles.stretchy)}
        data-is-frozen={column.isFrozen || false}
        ref={ref}
        style={{ height, flex, left: column.totalLeft, minWidth, width, ...style }}
        {...props}
      />
    </Portal>
  )
}

export const ColumnSnapshot = forwardRef(ColumnSnapshotWithRef)
