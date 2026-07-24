import React from "react"
import classNames from "classnames"
import styles from "./HotKey.module.scss"

type HotKeyType = {
  className?: string
  keyName: string
  theme?: "light" | "dark"
}

export const HotKey = ({ className, keyName, theme = "light" }: HotKeyType) => {
  return <span className={classNames(styles.hotkey, styles[theme], className)}>{keyName}</span>
}
