import React, { ComponentProps, KeyboardEvent, MouseEvent, forwardRef, useCallback } from "react"
import classNames from "classnames"
import styles from "./Row.module.scss"

type RowProps = ComponentProps<"div"> & {
  onPressed?: (event: MouseEvent<HTMLDivElement>) => void
}

export const Row = forwardRef<HTMLDivElement, RowProps>(
  ({ className, onPressed, ...props }, ref) => {
    const handleClick = useCallback(
      (event: MouseEvent<HTMLDivElement>) => onPressed?.(event),
      [onPressed],
    )

    const handleKeyDown = useCallback(
      (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key !== " " && event.key !== "Enter") return
        if (event.target instanceof HTMLButtonElement || event.target instanceof HTMLInputElement)
          return
        onPressed?.(event as unknown as MouseEvent<HTMLDivElement>)
      },
      [onPressed],
    )

    return (
      <div
        className={classNames(styles.row, className)}
        data-cy="table-row"
        onClick={onPressed ? handleClick : undefined}
        onKeyDown={onPressed ? handleKeyDown : undefined}
        ref={ref}
        role="row"
        tabIndex={onPressed ? 0 : undefined}
        {...props}
      />
    )
  },
)
