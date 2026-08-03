import React from "react"
import classNames from "classnames"
import styles from "./ModalMessage.module.scss"

type Props = {
  message: string | JSX.Element
  messageClassName?: string
}

export const ModalMessage: React.FC<Props> = ({ message, messageClassName }) => {
  return <span className={classNames(styles.content, messageClassName)}>{message}</span>
}
