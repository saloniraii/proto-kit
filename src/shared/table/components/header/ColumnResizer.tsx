import React, { MouseEvent, MouseEventHandler, useCallback } from "react"
import classNames from "classnames"
import { TableResizerProps } from "react-table"
import styles from "./ColumnResizer.module.scss"

type ColumnResizerProps = TableResizerProps & {
  isResizing?: boolean
  onMouseDown?: MouseEventHandler
}

export const ColumnResizer = React.memo(
  ({ isResizing, onMouseDown, ...props }: ColumnResizerProps) => {
    /**
     * Clicks on the resizer element should not bubble up to the column header.
     */
    const handleClick = useCallback((e: MouseEvent) => {
      e.stopPropagation()
    }, [])

    /**
     * Stop the column from beginning a drag interaction when resizing
     */
    const handleMouseDown = useCallback(
      (e: MouseEvent) => {
        e.preventDefault()
        onMouseDown?.(e)
      },
      [onMouseDown],
    )

    return (
      // The click event here has no effect so a keyboard event is unnecessary.
      // eslint-disable-next-line jsx-a11y/click-events-have-key-events
      <div
        className={classNames(styles.resizer, isResizing && styles.resizing)}
        onClick={handleClick}
        onMouseDown={handleMouseDown}
        role="separator"
        {...props}
      />
    )
  },
)
