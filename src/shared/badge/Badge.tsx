import React from "react"
import classNames from "classnames"
import styles from "./Badge.module.scss"

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode
  size?: "small" | "medium"
  theme?:
    | "focusBlue"
    | "green"
    | "sunrise"
    | "inactive"
    | "conch"
    | "scuba"
    | "urchin"
    | "coral"
    | "lowGreen"
}

export const Badge = ({
  children,
  className,
  size = "small",
  theme = "sunrise",
  ...rest
}: BadgeProps) => {
  return (
    <span
      className={classNames("spiff-badge", styles.badge, styles[size], styles[theme], className)}
      {...rest}
    >
      {children}
    </span>
  )
}
