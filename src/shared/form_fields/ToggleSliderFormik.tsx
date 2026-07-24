import React from "react"
import { useFormikField, useFormikHandlers } from "shared/form_fields/hooks"
import { ToggleSlider, ToggleSliderProps } from "./ToggleSlider"

export const ToggleSliderFormik = (props: Partial<ToggleSliderProps>) => {
  const { value } = useFormikField(props.name)
  const { handleChange, handleBlur } = useFormikHandlers(props)

  return (
    <ToggleSlider {...props} isChecked={value} onBlur={handleBlur} onToggleChange={handleChange} />
  )
}
