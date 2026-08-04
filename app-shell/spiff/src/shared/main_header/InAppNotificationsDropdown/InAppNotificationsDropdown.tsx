import React from "react"
import { compact, isEmpty } from "lodash"
import { NavLink } from "react-router-dom"
import { IconButton } from "design_system/IconButton"
import { useCurrentUser } from "shared/hooks"
import { IconProps } from "shared/icons/Icon"
import BellIcon from "shared/icons/notifications/bell.svg?react"
import { OldTooltip } from "shared/tooltip/OldTooltip"
import { useTranslation } from "src/i18n"
import { BetaFeatureFlag, checkBetaFeatureFlag } from "utilities/featureFlagUtilities"
import { mcfeelyApolloHookOpts } from "utilities/mcfeely/hookOptions"
import { useGetNotificationsQueryForDropdown } from "../queries.generated"
import styles from "./InAppNotificationsDropdown.module.scss"

export const InAppNotificationsDropdown = () => {
  const isRightHandNavEnabled = checkBetaFeatureFlag(BetaFeatureFlag["SPLIT.DS_RIGHT_HAND_NAV"])
  const { currentUser } = useCurrentUser()
  const { data } = useGetNotificationsQueryForDropdown({
    ...mcfeelyApolloHookOpts,
    variables: {
      userId: currentUser?.id || "",
    },
    skip: isEmpty(currentUser?.id),
  })

  const { t } = useTranslation("shared", { keyPrefix: "main_header" })

  if (!data) {
    return null
  }

  const { notifications } = data || []

  const unReadNotifications = compact(notifications).filter((notification) => !notification.isRead)
  const unReadNotificationCount = unReadNotifications.length

  return isRightHandNavEnabled ? (
    <OldTooltip id="notification-center-tip" tip={t("Notifications")}>
      <IconButton
        aria-label={t("Notifications")}
        className={styles.notificationButton}
        icon={(props: IconProps) => (
          <>
            {unReadNotificationCount ? (
              <div className={styles.unReadCount}>{unReadNotificationCount}</div>
            ) : null}
            <BellIcon {...props} />
          </>
        )}
        id="notification-center-tip"
        priority="tertiary"
        size="large"
        to="/notifications"
        tone="neutral"
      />
    </OldTooltip>
  ) : (
    <OldTooltip id="notification-center-tip" tip={t("Notifications")}>
      <NavLink className={styles.bellIconLink} to="/notifications">
        <div className={styles.bellIconWrapper}>
          {unReadNotificationCount === 0 ? null : (
            <div className={styles.unreadIcon}>{unReadNotificationCount}</div>
          )}
          <BellIcon color="grey750" size="large" />
        </div>
      </NavLink>
    </OldTooltip>
  )
}
