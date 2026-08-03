import React from "react"
import { CellContext, RowData } from "@tanstack/react-table"
import { Link } from "react-router-dom"
import { Flex } from "design_system/Flex"
import { UserAvatar } from "shared/avatar/UserAvatar"
import { EllipsisText } from "shared/ellipsis_text/EllipsisText"

export type Value = Maybe<{ avatarUrl?: Maybe<string>; name: string; url?: string }>
type UserCellProps<TData extends RowData> = CellContext<TData, Value>

export const UserCell = <TData extends RowData>({ column, getValue }: UserCellProps<TData>) => {
  const { textOverflow } = column.columnDef
  const user = getValue()

  if (!user) return null

  const NameContent = user.url ? (
    <Link to={user.url}>
      <EllipsisText>{user.name}</EllipsisText>
    </Link>
  ) : (
    <span className={textOverflow} title={user.name}>
      {user.name}
    </span>
  )

  return (
    <Flex align="center" className={textOverflow} gap={5}>
      <UserAvatar size="xxsmall" user={user} />
      {NameContent}
    </Flex>
  )
}
