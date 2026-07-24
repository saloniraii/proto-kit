import React from "react"
import { useFormikField, useFormikHandlers } from "shared/form_fields/hooks"
import { Input, InputComponentProps } from "./Input"

/* This component wraps the Input component and passes in the Formik props for error handling.
 * The onChange will set the value to the Formik field based on the `name` prop.
 * The onBlur will set the `touched` property in Formik also based on the `name` prop.
 * The handler methods allow custom onBlur and onChange calls to be passed in and
 * called while still maintaining the Formik functionality. */

type InputFormikProps = InputComponentProps & {
  name: string
}

export const InputFormik = (props: InputFormikProps) => {
  const { error, touched, value } = useFormikField(props.name)
  const { handleBlur, handleChange } = useFormikHandlers(props)

  return (
    <Input
      {...props}
      error={touched && error}
      onBlur={handleBlur}
      onChange={handleChange}
      value={value}
    />
  )
}
