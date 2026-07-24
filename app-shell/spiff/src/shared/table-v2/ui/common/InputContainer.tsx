import React, { HTMLAttributes } from "react"
import classNames from "classnames"
import styles from "./InputContainer.module.scss"

type InputContainerProps = HTMLAttributes<HTMLDivElement>

export const InputContainer = ({ className, ...props }: InputContainerProps) => {
  return (
    <div
      {...props}
      className={classNames(styles.inputContainer, className)}
      data-cy="input-container"
    />
  )
}
