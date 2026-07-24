import React from "react"
import { Field, FieldProps } from "formik"

type Option = { value: string; label: string }

type SelectFieldProps = {
  name: string
  options: Option[]
  className?: string
}

export const SelectField = ({ name, options, className }: SelectFieldProps) => (
  <Field name={name}>
    {({ field }: FieldProps) => (
      <select {...field} className={className}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    )}
  </Field>
)
