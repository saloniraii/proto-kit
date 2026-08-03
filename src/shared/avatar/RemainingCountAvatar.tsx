import React from "react"
import classnames from "classnames"
import { getAvatarStyles, getFontSize } from "shared/avatar/helpers"
import { useTranslation } from "src/i18n"
import { AvatarSize } from "./Avatar"
import classes from "./Avatar.module.scss"

type RemainingCountAvatarProps = {
  className?: string
  remainingCount: number
  size?: AvatarSize
}

// This component renders an Avatar sized disc that displays a "remaining"
// number of results (users, teams, etc). The font size is adjusted to fit
// the disc size and remaining count number
export const RemainingCountAvatar = ({
  className,
  remainingCount,
  size = "medium",
}: RemainingCountAvatarProps) => {
  const styles = getAvatarStyles({ size })
  const { t } = useTranslation("common")

  return (
    <div
      className={classnames(classes.avatar, "remaining-count-avatar", size, className)}
      style={styles.avatar}
    >
      <div>
        <div className="count" style={{ fontSize: getFontSize(size) }}>
          {`+${remainingCount}`}
        </div>
        {size !== "xxsmall" && <div className="more">{t("More")}</div>}
      </div>
    </div>
  )
}
