import React from "react"
import { mergeProps } from "@react-aria/utils"
import classnames from "classnames"
import { Cell, TableCellProps } from "react-table"
import { useCanCellAutoFill, useSelectionCellProps } from "shared/table/plugins/useSelection"
import { BetaFeatureFlag, checkBetaFeatureFlag } from "utilities/featureFlagUtilities"
import styles from "./RowCell.module.scss"

type RowCellProps<D extends object, V> = TableCellProps<D> & {
  /** For testing purposes only */
  as?: "div" | "td"
  cell: Cell<D, V>
}

/**
 * Light wrapper around a table cell that provides basic styles and functionality. Should only be
 * used as part of a table Row.
 */
export const RowCell = <D extends object, V>({ instance, ...props }: RowCellProps<D, V>) => {
  if (instance.isSelectionEnabled) {
    return <RowCellWithSelection instance={instance} {...props} />
  }
  return <PureRowCell canAutoFill={props.cell.canAutoFill} {...props} />
}

const RowCellWithSelection = <D extends object, V>({
  cell,
  instance,
  ...rest
}: RowCellProps<D, V>) => {
  const selectionProps = useSelectionCellProps(cell, instance)
  const props = mergeProps(rest, selectionProps)
  const canAutoFill = useCanCellAutoFill(cell, instance, props["data-selected"])
  return <PureRowCell canAutoFill={canAutoFill} cell={cell} {...props} />
}

type PureRowCellProps<D extends object, V> = Omit<RowCellProps<D, V>, "instance"> & {
  canAutoFill?: boolean
}

const PureRowCell = <D extends object, V>({
  as: Component = "div",
  canAutoFill,
  cell,
  ...rest
}: PureRowCellProps<D, V>) => {
  const isLargerTableFontEnabled = checkBetaFeatureFlag(
    BetaFeatureFlag["SPLIT.LARGER_TABLE_FONT_ENABLED"],
  )

  return (
    <Component
      className={classnames(
        styles.cell,
        isLargerTableFontEnabled && styles.largerFont,
        cell.canSelect && styles.selectable,
        cell.column.isIndex && styles.indexCell,
        cell.isEditing && styles.editing,
        cell.validationMessages?.length && styles.hasError,
        cell.column.disableResizing && styles.fixedSize,
      )}
      data-column-highlighted={cell.column.isHighlighted}
      data-cy="table-row-cell"
      data-index-cell-wrapper={cell.column.isIndex}
      {...rest}
    >
      {cell.render("Cell")}

      {canAutoFill && !cell.isEditing && (
        <div className={styles.autoFillHandler} {...cell.getAutoFillProps()} />
      )}
    </Component>
  )
}
