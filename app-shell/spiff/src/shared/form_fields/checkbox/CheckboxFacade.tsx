import React, { ReactNode } from "react"
import classNames from "classnames"
import CheckedIcon from "images/checkbox/checked.svg?react"
import IndeterminateIcon from "images/checkbox/indeterminate.svg?react"
import styles from "./Checkbox.module.scss"

type CheckboxFacadeProps = {
  checked?: boolean
  checkedIcon?: ReactNode
  className?: string
  indeterminate?: boolean
}

export const CheckboxFacade = ({
  checked,
  checkedIcon,
  className,
  indeterminate,
}: CheckboxFacadeProps) => (
  <div
    className={classNames(
      styles.facade,
      className,
      indeterminate && styles.indeterminate,
      checked && styles.checked,
    )}
  >
    {indeterminate ? <IndeterminateIcon /> : checked ? checkedIcon || <CheckedIcon /> : null}
  </div>
)
