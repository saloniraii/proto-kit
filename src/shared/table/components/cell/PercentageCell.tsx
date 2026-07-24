import React from "react"
import { CellProps } from "react-table"
import { DataFormatEnum } from "types"
import { memoBy } from "utilities/memoBy"
import { formatValueByType } from "utilities/standardFormatter"
import { Cell } from "./Cell"

type PercentageCellProps<D extends object = {}> = CellProps<D, number | null> & {
  isNormalized?: boolean
  scale?: Maybe<number>
}

export const PercentageCell = memoBy(
  <D extends object = {}>({ cell, isNormalized, scale, ...props }: PercentageCellProps<D>) => {
    const format = isNormalized ? DataFormatEnum.NormalizedPercent : DataFormatEnum.Percent

    const formattedValue = formatValueByType(cell.value, format, { precision: scale })

    return (
      <Cell {...props} cell={cell}>
        {cell.isEditing ? (
          <Cell.Input cell={cell} type="number" />
        ) : (
          <div title={formattedValue}>{formattedValue}</div>
        )}
      </Cell>
    )
  },
)
