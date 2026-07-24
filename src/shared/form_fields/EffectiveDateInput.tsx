import React, { useState } from "react"
import { MomentInput } from "moment"
import { ReactDatePickerProps } from "react-datepicker"
import { DatePicker } from "shared/form_fields/date_picker/DatePicker"

type EffectiveDateProps = Omit<ReactDatePickerProps, "onChange" | "selected"> & {
  onChange: (element: { value: Maybe<string> }) => void
  selected: MomentInput
}

export const EffectiveDateInput = ({
  selected: selectedProp,
  onChange = () => {},
  ...otherProps
}: EffectiveDateProps) => {
  const [selected, setSelected] = useState(selectedProp)

  const handleChange = (target: { value: Maybe<string> }) => {
    onChange(target)

    setSelected(target?.value)
  }

  return (
    <DatePicker
      className="form-input"
      disabledKeyboardNavigation
      isClearable
      onChange={handleChange}
      selected={selected}
      {...otherProps}
    />
  )
}
