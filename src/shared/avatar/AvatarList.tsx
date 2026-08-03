import React from "react"
import classNames from "classnames"
import { RemainingCountAvatar } from "shared/avatar/RemainingCountAvatar"
import { TeamAvatar } from "shared/avatar/TeamAvatar"
import { UserAvatar } from "shared/avatar/UserAvatar"
import { AvatarSize } from "./Avatar"

// TODO: type this stricter
type AvatarListProps = {
  hasSpacer?: boolean
  size: AvatarSize
  teams?: any[]
  totalCount?: number
  users?: any[]
}

export const AvatarList = ({
  teams = [],
  users = [],
  size,
  hasSpacer = true,
  totalCount,
}: AvatarListProps) => {
  const avatars: JSX.Element[] = []
  const single = teams.length + users.length <= 1

  teams.forEach((team) =>
    avatars.push(<TeamAvatar key={team.id} hasSpacer={hasSpacer} size={size} team={team} />),
  )
  users.forEach((user) =>
    avatars.push(<UserAvatar key={user.id} hasSpacer={hasSpacer} size={size} user={user} />),
  )

  return (
    <div className={classNames("avatar-list", { single })} data-cy="avatar-list">
      {avatars.length > 3 ? renderLimitedList(avatars, size, totalCount) : avatars}
    </div>
  )
}

//-----------------------------------------------------------------------------------

export const renderLimitedList = (
  avatars: JSX.Element[],
  size: AvatarSize,
  totalCount?: number,
) => {
  const total = totalCount || avatars.length
  return [
    avatars[0],
    avatars[1],
    <RemainingCountAvatar key="remaining" remainingCount={total - 2} size={size} />,
  ]
}
