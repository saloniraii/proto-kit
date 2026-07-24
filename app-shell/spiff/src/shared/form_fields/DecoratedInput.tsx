import React, { Fragment, ReactElement } from "react"
import classNames from "classnames"
import { map } from "lodash"

// This component wraps an input with optional label and errors (client & server-side)
export type ServerValidationError = {
  description: string | null
  message: string
}

type DecoratedInputProps = {
  className?: string | null
  error?: string | boolean
  input?: ReactElement
  label?: string | object
  serverValidationErrors?: ServerValidationError[]
}

export const DecoratedInput = ({
  serverValidationErrors,
  error,
  label,
  input,
  className = null,
}: DecoratedInputProps) => (
  <div
    className={classNames(className, "decorated-input", {
      invalid: error || serverValidationErrors,
    })}
    data-cy="decorated-input"
  >
    {label && (
      <label className="form-label" data-cy="form-label">
        {label}
      </label>
    )}
    {input}
    {error && (
      <div className="form-error" data-cy="form-error">
        {error}
      </div>
    )}
    {serverValidationErrors &&
      map(serverValidationErrors, (err) => (
        <Fragment key={err.message}>
          {err.message && <div className="form-error">{err.message}</div>}
          {err.description && <div className="form-error">{err.description}</div>}
        </Fragment>
      ))}
  </div>
)
