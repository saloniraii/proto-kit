import React from "react"
import classNames from "classnames"
import { FieldInputProps } from "formik"
import { RadioButtonProps, RadioButton } from "./RadioButton"
import { getReadOnlyValue } from "./RadioGroup.helpers"
import styles from "./RadioGroup.module.scss"

export type RadioGroupProps = {
  disabled?: boolean
  field?: FieldInputProps<any>
  mode?: ViewMode
  radios: RadioButtonProps[]
  theme?: "sunrise" | "blue"
}

/**
 * Create a group of RadioButton components for a Formik form.
 */
export const RadioGroup = ({ disabled, mode = "edit", field, radios, theme }: RadioGroupProps) => {
  return (
    <div className={classNames(styles.radioGroup, "radio-group")}>
      {mode == "edit" ? (
        radios.map((radioButtonProps) => (
          <RadioButton
            {...radioButtonProps}
            key={radioButtonProps.value?.toString()}
            className={classNames(styles.radioButton, radioButtonProps.className)}
            disabled={disabled || radioButtonProps.disabled}
            field={field}
            theme={theme}
          />
        ))
      ) : (
        <p className={styles.readOnlyValue}>{getReadOnlyValue(radios, field?.value)}</p>
      )}
    </div>
  )
}
