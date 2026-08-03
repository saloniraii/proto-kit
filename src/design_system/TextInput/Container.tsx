import React from "react"
import classNames from "classnames"
import styles from "./TextInput.module.scss"

interface ContainerProps {
  children?: React.ReactNode
  disabled?: boolean
  errored?: boolean
  size: "small" | "medium" | "large"
}

export const Container: React.FC<ContainerProps> = ({ children, disabled, errored, size }) => (
  <div
    className={classNames(styles.inputContainer, styles[size], {
      [styles.disabled]: disabled,
      [styles.errored]: errored,
    })}
    data-cy="text-input-wrapper"
    data-testid="text-input-wrapper"
  >
    {children}
  </div>
)
