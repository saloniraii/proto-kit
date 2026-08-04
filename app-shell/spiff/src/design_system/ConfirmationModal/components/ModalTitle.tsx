import React, { ReactNode } from "react"
import classNames from "classnames"
import styles from "./ModalTitle.module.scss"

export enum ModalIcons {
  info = "info",
  warning = "warning",
}

type Props = {
  icon?: ReactNode
  title: string
  titleClassName?: string
}

export const ModalTitle = ({ icon, title, titleClassName }: Props) => {
  return (
    <>
      <div className={styles.icon}>{icon}</div>
      <div className={styles.titleWrapper}>
        <span className={classNames(styles.title, titleClassName)}>{title}</span>
      </div>
    </>
  )
}
