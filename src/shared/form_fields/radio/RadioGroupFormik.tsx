import React from "react"
import { useFormikField, useFormikHandlers } from "shared/form_fields/hooks"
import { RadioGroupProps, RadioGroup } from "./RadioGroup"

type RadioGroupFormikProps = Omit<RadioGroupProps, "field"> & {
  name?: string
}

/* This component wraps the RadioGroup component and passes in the Formik props for error handling.
 * The onChange will set the value to the Formik field based on the `name` prop.
 * The onBlur will set the `touched` property in Formik also based on the `name` prop.
 * The handler methods allow custom onBlur and onChange calls to be passed in and
 * called while still maintaining the Formik functionality. */

export const RadioGroupFormik = (props: RadioGroupFormikProps) => {
  const { handleBlur, handleChange } = useFormikHandlers(props)
  const { name, value } = useFormikField(props.name)

  const field = {
    name: name || "",
    value,
    onBlur: handleBlur,
    onChange: handleChange,
  }

  return <RadioGroup {...props} field={field} />
}
