import React from "react"
import { useFormikField } from "shared/form_fields/hooks"
import { FormLabel, FormLabelProps } from "./FormLabel"

type FormLabelFormikProps = FormLabelProps & {
  name: string
}

export const FormLabelFormik = (props: FormLabelFormikProps) => {
  const { error, touched } = useFormikField(props.name)

  const errorString = touched && error ? error : undefined

  return <FormLabel {...props} error={errorString} />
}
