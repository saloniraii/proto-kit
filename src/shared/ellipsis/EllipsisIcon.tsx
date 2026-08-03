import React from "react"
import classNames from "classnames"
import styles from "./EllipsisIcon.module.scss"

type EllipsisIconProps = {
  className?: string
  size?: "medium" | "small"
  theme?: "light" | "scuba"
}

export const EllipsisIcon = ({
  className,
  size = "medium",
  theme = "light",
}: EllipsisIconProps) => {
  return (
    <span className={classNames(className, styles.ellipsisButton, styles[size], styles[theme])}>
      <span>&middot;&middot;&middot;</span>
    </span>
  )
}
