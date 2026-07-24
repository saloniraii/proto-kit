import React from "react"
import { ReactSelect } from "shared/form_fields/ReactSelect"
import { findOptionByValue } from "shared/form_fields/helpers"
import { useFormikField, useFormikHandlers } from "shared/form_fields/hooks"

/* This component wraps the ReactSelect component and passes in the Formik props for error handling.
 * The onChange will set the value to the Formik field based on the `name` prop.
 * The onBlur will set the `touched` property in Formik also based on the `name` prop.
 * Without the setTouched, Formik picks up the `id` of the ReactSelect input instead of the name and
 * the field is not shown as `touched` for validation on blur or change. The handler methods allow custom
 * onBlur and onChange calls to be passed in and called while still maintaining the Formik functionality. */

export const ReactSelectFormik = (props) => {
  const { error, value, touched } = useFormikField(props.name)
  const { handleBlur, handleChange } = useFormikHandlers(props)

  return (
    <ReactSelect
      {...props}
      error={touched && error}
      onBlur={handleBlur}
      onChange={handleChange}
      value={findOptionByValue(props.options, value)}
    />
  )
}
