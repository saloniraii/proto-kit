import React, { HTMLAttributes } from "react"
import classNames from "classnames"
import { IconProps } from "shared/icons/Icon"
import styles from "./Spinner.module.scss"
import colors from "styles/sass_abstracts/colors.module.scss"

export type SpinnerProps = HTMLAttributes<HTMLElement> & Pick<IconProps, "color" | "size">

export const Spinner = ({
  className,
  color = "grey650",
  size = "medium",
  ...props
}: SpinnerProps) => (
  <div
    className={classNames(styles.spinner, styles[size], className)}
    data-cy="spinner"
    style={{ color: color === "currentColor" ? color : colors[color] }}
    {...props}
  />
)
