import React from "react"
import classNames from "classnames"

export type FormLabelProps = {
  className?: string
  error?: Maybe<string>
  label: string
  mode?: string
}

export const FormLabel = ({ className, error, label, mode }: FormLabelProps) => {
  if (mode === "show")
    return (
      <label className={classNames("form-label", className)} data-cy="form-label">
        {label}
      </label>
    )

  return (
    <label className={classNames("form-label", className, { error })} data-cy="form-label">
      {error || label}
    </label>
  )
}
