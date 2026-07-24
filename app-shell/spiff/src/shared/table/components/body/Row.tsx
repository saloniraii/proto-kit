import React, { KeyboardEvent, MouseEvent, SyntheticEvent, useCallback } from "react"
import { Virtualizer } from "@tanstack/react-virtual"
import classnames from "classnames"
import { Row as ReactTableRow, TableInstance } from "react-table"
import { RowCell } from "./RowCell"
import { getRowStyle } from "./bodyHelpers"
import styles from "./Row.module.scss"

export type RowProps<D extends object = {}> = Pick<TableInstance<D>, "prepareRow"> & {
  className?: string
  columnVirtualizer?: Virtualizer<HTMLElement, Element> | null
  height: number
  index: number
  onPressed?: (row: ReactTableRow<D>, event: SyntheticEvent<HTMLElement>) => void
  row: ReactTableRow<D>
  top: number
}

export const Row = <D extends object = {}>({
  className,
  columnVirtualizer,
  height,
  onPressed,
  prepareRow,
  row,
  top,
}: RowProps<D>) => {
  prepareRow(row)

  const handleClick = useCallback(
    (event: MouseEvent<HTMLElement>) => onPressed?.(row, event),
    [onPressed, row],
  )

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (event.key !== " " && event.key !== "Enter") return
      if (isInteractableElement(event.target)) return
      onPressed?.(row, event)
    },
    [onPressed, row],
  )

  const cells = columnVirtualizer
    ? columnVirtualizer.getVirtualItems().map((item) => row.cells[item.index])
    : row.cells

  const style = getRowStyle({ height, top })

  return (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div
      className={classnames(styles.row, row.hasValidationErrors && styles.hasError, className)}
      data-cy="table-row"
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- onPressed makes this interactive
      tabIndex={onPressed && 0}
      {...row.getRowProps({ style })}
    >
      {cells.map((cell) => {
        return <RowCell cell={cell} {...cell.getCellProps()} />
      })}
    </div>
  )
}

/** Currently very naive, please expand as needed */
const isInteractableElement = (target: EventTarget) =>
  [HTMLInputElement, HTMLButtonElement].some((elementType) => target instanceof elementType)
