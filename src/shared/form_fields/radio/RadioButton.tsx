import React, { InputHTMLAttributes, ReactNode } from "react"
import classNames from "classnames"
import { FieldInputProps } from "formik"
import { useUniqueId } from "shared/hooks"
import { RadioButtonFacade } from "./RadioButtonFacade"
import styles from "./RadioButton.module.scss"

export type RadioButtonProps = InputHTMLAttributes<HTMLInputElement> & {
  field?: FieldInputProps<any>
  hideExtraLabel?: boolean
  label?: ReactNode
  theme?: "sunrise" | "blue"
}

/**
 * Radio button with label that can be used in a Formik form.
 */
export const RadioButton = ({
  className,
  disabled,
  field,
  hideExtraLabel = false,
  label,
  theme = "blue",
  value,
  ...otherProps
}: RadioButtonProps) => {
  const id = useUniqueId(otherProps.id, "radio-button-")
  const checked = field ? value === field.value : otherProps.checked

  return (
    <div
      className={classNames(
        "radio-button-container",
        styles.radioButton,
        styles[theme],
        disabled && styles.disabled,
        className,
      )}
      data-checked={checked}
      data-cy="radio-button-container"
    >
      <RadioButtonFacade checked={checked} />
      <input
        {...field}
        {...otherProps}
        checked={checked}
        className={styles.input}
        disabled={disabled}
        id={id}
        type="radio"
        value={value}
      />
      {label && (
        <label className={styles.label} htmlFor={id}>
          {label}
        </label>
      )}
      {disabled && !hideExtraLabel && <p className={styles.label}>{label}</p>}
    </div>
  )
}
