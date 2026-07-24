import React from "react"
import classNames from "classnames"
import { Field, ErrorMessage } from "formik"

type SelectFieldProps = {
  className?: string
  disabled?: boolean
  label?: string
  name: string
  options: {
    label: string
    value: string
  }[]
  selectedOption?: string
}

export const SelectField = ({
  className,
  disabled = false,
  label,
  name,
  options,
  selectedOption,
}: SelectFieldProps) => (
  <div className={classNames("decorated-input", className)} data-cy="decorated-input">
    {label && <label className="form-label">{label}</label>}
    <Field className="form-select" component="select" disabled={disabled} name={name}>
      {options.map((option) => (
        <option key={option.value} selected={option.value === selectedOption} value={option.value}>
          {option.label}
        </option>
      ))}
    </Field>
    <ErrorMessage className="form-error" component="div" name={name} />
  </div>
)
