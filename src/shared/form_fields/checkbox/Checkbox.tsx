import React, { FocusEvent, InputHTMLAttributes, ReactNode } from "react"
import classNames from "classnames"
import { useCombineRefs, useUniqueId } from "shared/hooks"
import { CheckboxFacade } from "./CheckboxFacade"
import styles from "./Checkbox.module.scss"

export type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & {
  checkedIcon?: ReactNode
  facadeClassName?: string
  indeterminate?: boolean
  inputClassName?: string
  label?: ReactNode
  mode?: ViewMode
  onBlur?: (event: FocusEvent<HTMLLabelElement>) => void
  size?: "small"
  theme?: "green" | "purple" | "sunrise"
}

// This controlled component provides a styled checkbox image and a
// transparent input that holds the current value.
export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      checked = false,
      checkedIcon,
      className,
      disabled = false,
      facadeClassName,
      inputClassName,
      indeterminate = false,
      label,
      mode = "edit",
      onBlur,
      theme = "purple",
      size,
      ...props
    },
    forwardedRef,
  ) => {
    const id = useUniqueId(props.id, "checkbox-")

    const checkIndeterminate = (ref: HTMLInputElement | null) => {
      if (ref) ref.indeterminate = indeterminate // indeterminate is not exposed as a prop
    }

    const ref = useCombineRefs(forwardedRef, checkIndeterminate)

    return (
      <div
        className={classNames(
          "checkbox-container",
          styles.checkbox,
          styles[theme],
          disabled && styles.disabled,
          size === "small" && styles.small,
          className,
        )}
        data-checked={indeterminate ? "indeterminate" : checked}
        data-cy="checkbox-container"
        data-disabled={disabled}
        onBlur={onBlur}
      >
        <CheckboxFacade
          checked={checked}
          checkedIcon={checkedIcon}
          className={facadeClassName}
          indeterminate={indeterminate}
        />
        {mode == "edit" && (
          <input
            {...props}
            checked={checked}
            className={classNames(styles.input, inputClassName)}
            data-cy="checkbox-input"
            disabled={disabled}
            id={id}
            ref={ref}
            type="checkbox"
          />
        )}
        {label && (
          <label className={styles.label} htmlFor={id}>
            {label}
          </label>
        )}
      </div>
    )
  },
)
