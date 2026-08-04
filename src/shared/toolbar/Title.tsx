import React, { HTMLAttributes, ReactNode } from "react"
import classnames from "classnames"
import { Icon } from "shared/icons/Icon"
import { ToolbarTheme } from "./Toolbar"
import styles from "./Title.module.scss"

type TitleProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  icon?: Icon
  theme?: ToolbarTheme
  title?: ReactNode
}

export const Title = ({
  children,
  className,
  icon: Icon,
  theme = "primary",
  title,
  ...props
}: TitleProps) => (
  <div className={classnames(styles.title, styles[theme], className)} {...props}>
    {Icon && <Icon className={styles.icon} />}
    {title}
    {children}
  </div>
)
