import React from "react"
import { CellProps } from "react-table"
import { Flex } from "design_system/Flex"
import { UserAvatar } from "shared/avatar/UserAvatar"
import { Cell } from "shared/table"

export const UserNameCell = <T extends { id: ID; name: string }>(props: CellProps<T>) => {
  return (
    <Cell {...props}>
      <Flex align="center" gap={4}>
        <UserAvatar size="xxxsmall" user={props.row.original} />
        {props.cell.value}
      </Flex>
    </Cell>
  )
}
