import React from "react"
import classNames from "classnames"
import { getAvatarStyles } from "shared/avatar/helpers"
import UserIcon from "shared/icons/basic/user.svg?react"
import { EditButton } from "./EditButton"
import classes from "./Avatar.module.scss"

// To create a gradient border outside of a white border, two discs are
// layered underneath the Avatar

export type AvatarSize =
  | "xxxxsmall"
  | "xxxsmall"
  | "xxsmall"
  | "xsmall"
  | "small"
  | "medium"
  | "large"
  | "xlarge"
  | "xxlarge"

export type BaseAvatarProps = {
  backgroundColor?: string
  borderColor?: "orange" | "blue" | "darkGray" | "white"
  borderWidth?: number
  className?: string
  editable?: boolean
  hasBorder?: boolean
  hasSpacer?: boolean
  size?: AvatarSize
}

export type AvatarProps = BaseAvatarProps & {
  imageSource?: string
  initials?: string
  resource?: Object | null
}

export const Avatar = (props: AvatarProps) => {
  const { className, editable, imageSource, initials, resource } = props

  const styles = getAvatarStyles(props)

  let avatarContent
  if (!imageSource) {
    avatarContent = initials ?? <UserIcon color="white" size="xx-large" />
  }

  return (
    // Expose "avatar" global class to support existing style override in SASS
    <div
      className={classNames(classes.avatar, "avatar", className)}
      data-cy="avatar"
      style={styles.avatar}
    >
      <div className={classes.borderSpacer} style={styles.borderSpacer}>
        <div className={classes.content} data-cy="avatar-content" style={styles.content}>
          {avatarContent}
        </div>
      </div>
      {editable && <EditButton imageSource={imageSource} resource={resource} />}
    </div>
  )
}

Avatar.defaultProps = {
  borderColor: "orange",
  borderWidth: 3,
  size: "medium",
}
