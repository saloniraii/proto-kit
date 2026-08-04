import React from "react"
import { BaseAvatarProps, Avatar } from "shared/avatar/Avatar"
import { userAvatarSettings } from "shared/avatar/helpers"
import { User } from "types"

export type UserAvatarProps = BaseAvatarProps & {
  user?: Partial<Pick<User, "id" | "name" | "avatarUrl" | "spiffNumber" | "email">>
}

export const UserAvatar = (props: UserAvatarProps) => {
  const { user } = props

  const { backgroundColor, imageSource, initials } = userAvatarSettings(user)

  return (
    <Avatar
      {...props}
      backgroundColor={backgroundColor}
      imageSource={imageSource}
      initials={initials}
      resource={user}
    />
  )
}
