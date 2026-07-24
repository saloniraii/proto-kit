import React from "react"
import classNames from "classnames"
import { CellProps } from "react-table"
import { UserAvatar } from "shared/avatar/UserAvatar"
import { User } from "types"
import { memoBy } from "utilities/memoBy"
import { Cell } from "./Cell"
import styles from "./UserCell.module.scss"

type UserWithRequired = Partial<User> & { avatarUrl: string; name: string }

type UserCellProps<D extends object = {}> = CellProps<D, UserWithRequired> & {
  avatarClassName?: string
  displayValue?: (value: UserWithRequired) => string
  valueClassName?: string
}

export const UserCell = memoBy(
  <D extends object = {}>({
    displayValue,
    avatarClassName,
    valueClassName,
    ...props
  }: UserCellProps<D>) => {
    const name = displayValue ? displayValue(props.cell.value) : props.cell.value.name
    return (
      <Cell {...props} wrap="nowrap">
        <UserAvatar
          className={classNames(styles.avatar, avatarClassName)}
          size="xxsmall"
          user={props.cell.value}
        />
        <span className={classNames(valueClassName, styles.value)} title={name}>
          {name}
        </span>
      </Cell>
    )
  },
)
