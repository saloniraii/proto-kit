import React from "react"
import { CellProps } from "react-table"
import { Flex } from "design_system/Flex"
import { TeamAvatar } from "shared/avatar/TeamAvatar"
import { Cell } from "shared/table"
import styles from "./TeamNameCell.module.scss"

export const TeamNameCell = <T extends { id: ID; name: string }>(props: CellProps<T>) => {
  return (
    <Cell {...props}>
      <Flex align="center" gap={4}>
        <TeamAvatar size="xxxsmall" team={props.row.original} />
        <span className={styles.teamName}>{props.cell.value}</span>
      </Flex>
    </Cell>
  )
}
