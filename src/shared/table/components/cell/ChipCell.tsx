import React from "react"
import { CellProps } from "react-table"
import { Chip, ChipProps } from "shared/chips/Chip"
import { memoBy } from "utilities/memoBy"
import { Cell } from "./Cell"

type ChipCellProps<D extends object = {}> = CellProps<D, string> & {
  chipClassName?: string
  theme?: ChipProps["theme"]
}

export const ChipCell = memoBy(
  <D extends object = {}>({ chipClassName, theme, ...props }: ChipCellProps<D>) => {
    return (
      <Cell {...props}>
        <Chip className={chipClassName} theme={theme}>
          <div>{props.cell.value}</div>
        </Chip>
      </Cell>
    )
  },
)
