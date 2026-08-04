import React, { useState } from "react"
import CircleChevronBottomIcon from "shared/icons/arrows/circle-chevron-bottom.svg?react"
import CircleChevronTopIcon from "shared/icons/arrows/circle-chevron-top.svg?react"
import AlertTriangleIcon from "shared/icons/notifications/alert-triangle.svg?react"
import styles from "./ExpandingCard.module.scss"

type ExpandingCardProps = {
  children: React.ReactNode
  title: React.ReactNode
  trigger: string
}

export const ExpandingCard = ({ children, title, trigger }: ExpandingCardProps) => {
  const [isExpanded, setExpanded] = useState(false)
  return (
    <div className={styles.card}>
      <div>
        <p className={styles.title}>
          <span className={styles.icon}>
            <AlertTriangleIcon color="conch600" size="small" />
          </span>{" "}
          {title}
        </p>
        <button className={styles.trigger} onClick={() => setExpanded(!isExpanded)}>
          {trigger}
          {isExpanded ? (
            <CircleChevronTopIcon className={styles.toggleIcon} color="grey500" size="x-small" />
          ) : (
            <CircleChevronBottomIcon className={styles.toggleIcon} color="grey500" size="x-small" />
          )}
        </button>
      </div>
      {isExpanded && <div className={styles.cardContent}>{children}</div>}
    </div>
  )
}
