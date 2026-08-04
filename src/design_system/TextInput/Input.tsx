import React, { forwardRef } from "react"
import classNames from "classnames"
import styles from "./TextInput.module.scss"

export type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, disabled, id, onKeyDown, ...rest }, ref) => {
    return (
      <input
        className={classNames(styles.input, className)}
        data-cy="text-input"
        disabled={disabled}
        id={id}
        onKeyDown={onKeyDown}
        ref={ref}
        {...rest}
      />
    )
  },
)
