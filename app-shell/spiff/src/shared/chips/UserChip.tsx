import React from "react"
import classNames from "classnames"
import { UserAvatar } from "shared/avatar/UserAvatar"
import { User } from "types"
import { InputChip, InputChipProps } from "./InputChip"
import styles from "./UserChip.module.scss"

type UserChipProps = Omit<InputChipProps, "children" | "theme" | "size"> & {
  user: Pick<User, "id" | "name">
}

export const UserChip = ({ user, ...inputChipProps }: UserChipProps) => {
  return (
    <InputChip
      {...inputChipProps}
      className={classNames(inputChipProps?.className, styles.userChip)}
      size="medium"
      theme="light"
    >
      <>
        <UserAvatar size="xxsmall" user={user} />
        <div className={styles.name}>{user.name}</div>
      </>
    </InputChip>
  )
}
