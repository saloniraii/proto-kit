import React from "react"
import { CellProps, TableToggleRowsSelectedProps } from "react-table"
import { Checkbox } from "shared/form_fields/checkbox/Checkbox"
import { Cell } from "./Cell"
import styles from "./RowCheckboxCell.module.scss"

type RowCheckboxCellProps<D extends object> = CellProps<D> & TableToggleRowsSelectedProps

export const RowCheckboxCell = <D extends object>({
  checked,
  className,
  column,
  onChange,
  indeterminate,
  title,
  ...props
}: RowCheckboxCellProps<D>) => {
  /**
   * Allow the consumer to control the checkbox by passing checkbox props,
   * otherwise let the table instance control it.
   */
  const toggleRowSelectedProps =
    onChange && checked !== undefined
      ? { checked, onChange, indeterminate, title }
      : props.row.getToggleRowSelectedProps()

  return (
    <Cell className={styles.cell} {...props}>
      <Checkbox
        className={styles.checkbox}
        inputClassName={styles.input}
        {...toggleRowSelectedProps}
      />
    </Cell>
  )
}
