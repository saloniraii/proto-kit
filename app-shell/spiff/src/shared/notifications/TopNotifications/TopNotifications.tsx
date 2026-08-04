import React, { useEffect, useRef } from "react"
import { TopNotification, TopNotificationProps } from "./TopNotification"
import { setupStyles } from "./TopNotifications.helpers"
import { NotificationType } from "./types"
import styles from "./TopNotifications.module.scss"

export type { NotificationType }

export type TopNotificationsProps = {
  drawerList: TopNotificationProps[]
}

export const TopNotifications = ({ drawerList }: TopNotificationsProps) => {
  const errorRef = useRef<HTMLDivElement>(null)

  // Because the error messages are of variable height, we have to offset the "top" on the drawer slider
  // to be the negative amount of how much we're pushing the body down. We also have to remove the pushed
  // amount if there's no error message

  useEffect(() => {
    let height = 0

    if (errorRef.current) {
      errorRef.current?.childNodes.forEach((child) => {
        const clientHeight = (child as HTMLElement).clientHeight
        height += clientHeight
      })
    }

    setupStyles(height, "static")

    return () => {
      const height = 0
      setupStyles(height, "relative")
    }
  }, [drawerList.length])

  return (
    <div
      className={styles["top-notifications"]}
      data-cy="top-notifications"
      data-testid="TopNotifcations"
      ref={errorRef}
    >
      {drawerList.map((drawer) => (
        <TopNotification key={drawer.drawerKey} {...drawer} />
      ))}
    </div>
  )
}
