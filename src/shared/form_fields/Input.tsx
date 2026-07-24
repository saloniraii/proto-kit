import React, { InputHTMLAttributes, TextareaHTMLAttributes } from "react"
import classNames from "classnames"

/* This component wraps a standard input field but takes a `mode` prop and
 * renders a standard div instead of the input field if it is set to `show` */

export const Input = ({ className, error, mode, type, ...rest }: InputComponentProps) => {
  if (mode === "show") {
    return <div className={classNames("form-input-show", className)}>{rest.value}</div>
  }

  if (type === "textarea") {
    return (
      <textarea
        className={classNames("form-input form-input-edit textarea", className, { error })}
        data-cy="textarea-input"
        {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
      />
    )
  }

  return (
    <input
      className={classNames("form-input form-input-edit", className, { error })}
      data-cy="form-input"
      type={type}
      {...(rest as InputHTMLAttributes<HTMLInputElement>)}
    />
  )
}

type DefaultInputProps = {
  className?: string
  error?: any
  value?: string
}

export type mode = "show" | "edit"

type TextAreaProps = DefaultInputProps & {
  mode?: mode
  type: "textarea"
} & TextareaHTMLAttributes<HTMLTextAreaElement>

type InputProps = DefaultInputProps & {
  mode?: mode
} & InputHTMLAttributes<HTMLInputElement>

// TODO: Figure out why typescript isn't choosing uniquely between them
export type InputComponentProps = TextAreaProps | InputProps
