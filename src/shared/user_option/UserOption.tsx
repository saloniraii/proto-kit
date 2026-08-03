import React from "react"
import classNames from "classnames"
import { UserAvatar } from "shared/avatar/UserAvatar"
import { HighlightFuzzy } from "shared/highlight_matches/HighlightFuzzy"
import { User } from "types"
import styles from "./UserOption.module.scss"

type UserData = Pick<User, "id" | "name" | "email">

type UserOptionProps = {
  data: UserData
  innerProps: object
  innerRef: React.Ref<any>
  isDisabled: boolean
  isFocused: boolean
  selectProps: any
}

/*
    Used as a react-select custom option component
*/
export const UserOption = ({
  data,
  isFocused,
  isDisabled,
  innerRef,
  innerProps,
  selectProps,
}: UserOptionProps) => {
  const { inputValue } = selectProps
  const classes = classNames({
    [styles.userOption]: true,
    [styles.focused]: isFocused,
    [styles.disabled]: isDisabled,
  })
  const avatarImageClasses = classNames(styles.avatar, {
    [styles.avatarDisabled]: isDisabled,
  })

  return (
    <div ref={innerRef} {...innerProps} className={classes} title={`${data.name}-${data.email}`}>
      <UserAvatar className={avatarImageClasses} size="xsmall" user={data} />
      <HighlightFuzzy searchTerm={inputValue} string={data.name} /> - {data.email}
    </div>
  )
}
