import React from "react"
import classNames from "classnames"
import { CellProps } from "react-table"
import { Chip, ChipTheme } from "shared/chips/Chip"
import { memoBy } from "utilities/memoBy"
import { Cell } from "./Cell"
import styles from "./StatusCell.module.scss"

type StatusCellProps<D extends object> = CellProps<D, string> & {
  chipClassName?: string
  format?: (status: string) => string
  theme?: ChipTheme | Record<string, ChipTheme>
}

export const StatusCell = memoBy(
  <D extends object = {}>({ chipClassName, format, theme, ...props }: StatusCellProps<D>) => {
    const status = props.cell.value
    const statusTheme = (typeof theme === "object" ? theme[status] : theme) || "light"

    return (
      <Cell {...props}>
        <Chip
          className={classNames(styles.chip, styles[statusTheme], chipClassName)}
          theme={statusTheme}
        >
          <div>{format ? format(status) : status}</div>
        </Chip>
      </Cell>
    )
  },
)
