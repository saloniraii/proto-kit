import { FieldInputProps, FieldMetaProps } from "formik"

export interface FormikFieldInjectedProps<T> {
  field: FieldInputProps<T>
  form: any // should properly be FormikBag
  meta: FieldMetaProps<T>
}
