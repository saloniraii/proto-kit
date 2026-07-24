import React from "react"
import { useField } from "formik"
import { Formula } from "@app/designer/components/formula"

/* This component wraps the Formula component and passes in the Formik props for error handling.
 * The onChange will set the value to the Formik field based on the `name` prop.
 * The onBlur will set the `touched` property in Formik also based on the `name` prop.
 * Without the setTouched, Formik does not pick up the blur and the field
 * is not shown as `touched` for validation on blur or change. The handler methods allow custom
 * onBlur and onChange calls to be passed in and called while still maintaining the Formik functionality. */

export const FormulaFormik = ({ mappingId, ...rest }) => {
  // Providing a default building block as a hack to render Formula
  // if no building block is supplied such as in ASC606 forms
  const defaultBB = { id: null, mappingId, formula: "1" }

  const [field, meta, helpers] = useField(rest)
  const { value } = field
  const { error, touched } = meta
  const { setTouched, setValue } = helpers

  const { onChange, onBlur } = rest

  const handleBlur = (e: React.SyntheticEvent<Element, Event>) => {
    // Since the `FormulaEditor` uses `editorState` instead of `event`
    // we only pass the value back to the handler instead of the `event`
    if (onBlur) {
      onBlur(e)
    } else {
      setTouched(true)
    }
  }

  const handleChange = (value: string) => {
    // Same as onBlur
    if (onChange) {
      onChange(value)
    } else {
      setValue(value)
    }
  }

  return (
    <Formula
      {...rest}
      bb={rest.bb || defaultBB}
      hasError={touched && !!error}
      onBlur={handleBlur}
      onChange={handleChange}
      value={value}
    />
  )
}
