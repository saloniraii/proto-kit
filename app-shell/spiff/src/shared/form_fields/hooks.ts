import { ChangeEvent, ChangeEventHandler, FocusEventHandler } from "react"
import { useField, useFormikContext } from "formik"

export const useFormikField = (name = "") => {
  const [field, meta, helpers] = useField({ name })

  const { name: fieldName, value } = field
  const { error, touched } = meta
  const { setTouched, setValue } = helpers

  // If a name is provided that does not match any fields in the validation schema,
  // the value, error and touched return objects with all the values instead of the
  // specific one. This check will return a null value for each key instead.
  if (!fieldName) return {}

  return {
    error,
    name: fieldName,
    setTouched,
    setValue,
    touched,
    value,
  }
}

type FormControlElement = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement

export const useFormikHandlers = (props: {
  name?: string
  onBlur?: FocusEventHandler<FormControlElement>
  onChange?: ChangeEventHandler<FormControlElement>
}) => {
  const { setValue, setTouched } = useFormikField(props.name)

  const { onChange, onBlur } = props

  const handleBlur = (e: React.FocusEvent<FormControlElement>) => {
    if (onBlur) {
      onBlur?.(e)
    } else {
      setTouched?.(true)
    }
  }

  const handleChange = (e: ChangeEvent<FormControlElement>) => {
    if (onChange) {
      onChange?.(e)
    } else {
      const {
        target: { value },
      } = e
      setValue?.(value)
    }
  }

  return {
    handleBlur,
    handleChange,
  }
}

export const useFormikDirtyFields = (fields: string[]) => {
  const { getFieldMeta } = useFormikContext()

  return fields.some((field) => {
    const { initialValue, value } = getFieldMeta(field)
    if (!value && !initialValue) return false
    return value !== initialValue
  })
}
