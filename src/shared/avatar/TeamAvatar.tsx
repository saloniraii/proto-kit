import React from "react"
import { BaseAvatarProps, Avatar } from "shared/avatar/Avatar"
import { teamAvatarSettings } from "shared/avatar/helpers"

type TeamAvatarProps = BaseAvatarProps & {
  team: { id: ID; name: string }
}

export const TeamAvatar = (props: TeamAvatarProps) => {
  const { team } = props
  const { backgroundColor, initials } = teamAvatarSettings(team)
  return <Avatar {...props} backgroundColor={backgroundColor} initials={initials} resource={team} />
}
