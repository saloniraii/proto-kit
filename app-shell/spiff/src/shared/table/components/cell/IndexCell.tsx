import React from "react"
import { CellProps } from "react-table"
import { Flex } from "design_system/Flex"
import { memoBy } from "utilities/memoBy"

type IndexCellProps<D extends object = {}> = CellProps<D, number>

export const IndexCell = memoBy(<D extends object = {}>({ value }: IndexCellProps<D>) => (
  <Flex align="center" grow={1} justify="center">
    {value}
  </Flex>
))
