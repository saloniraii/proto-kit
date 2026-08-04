import React from "react"
import { Link } from "react-router-dom"
import { UserAvatar } from "shared/avatar/UserAvatar"

type UserAvatarNameProps = {
  cell: string
  link?: string
  path?: string
  row: any
}

export const UserAvatarName = ({ cell, row, link, path = "user" }: UserAvatarNameProps) => {
  const Avatar = () => (
    <div className="user-avatar-name">
      <UserAvatar
        size="small"
        user={{
          avatarUrl: row[`${path}.avatarUrl`],
          id: row[`${path}.id`],
          name: row[`${path}.name`],
        }}
      />
      <div>{cell}</div>
    </div>
  )

  if (link) {
    return (
      <Link to={link}>
        <Avatar />
      </Link>
    )
  }

  return <Avatar />
}
