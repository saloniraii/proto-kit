import React from "react"
import moment from "moment"
import { DatePicker } from "shared/form_fields/date_picker/DatePicker"
import { withinRange } from "utilities/dateUtilities"

// This component was extracted from EditableValue. It is not meant
// to be used on it's own

type EditableDateValueProps = {
  maxDate: string
  minDate: string
  onChange: (date: Maybe<string>) => void
  onDeselect: () => void
  onEditing: () => void
  value: string
}

export const EditableDateValue = ({
  onChange,
  onDeselect,
  onEditing,
  value,
  minDate,
  maxDate,
}: EditableDateValueProps) => {
  const handleDatePickerClickOutside = (event: React.MouseEvent<HTMLDivElement>) => {
    // This is hacky, but the best we have for now.
    //
    // The datepicker onClickOutside event is called before the onChange event,
    // which causes a problem when the "x" button is clicked. This handler
    // calls setState, which causes the onChange handler to not fire.
    // The below code will exit out in that case.

    const target = event.target as HTMLTextAreaElement
    target.getAttribute("class") == "react-datepicker__close-icon" ? null : onDeselect()
  }

  const handleDatePickerKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Enter") {
      onDeselect()
    }
    onEditing()
  }

  const handleDatePickerChange = (target: { value: Maybe<string> }) => {
    // onChange is fired when the calender selection changes. This can happen when
    // the user manually editing the date input, and the calendar handles
    // partial dates poorly. The following assures that the date is fully formed
    // before persisting.

    const dateInput = document.querySelector(
      ".react-datepicker__input-container input",
    ) as HTMLInputElement
    const dateRegex = /\d{1,2}\/\d{1,2}\/\d{4}/
    const isValid = dateInput?.value == "" || dateInput?.value.match(dateRegex)

    const date = target.value

    if (date) {
      if (isValid && withinRange(date, minDate, maxDate)) {
        onChange(date)
      }
    } else {
      onChange(date)
    }
  }

  return (
    <DatePicker
      autoFocus
      isClearable
      maxDate={maxDate ? moment(maxDate).toDate() : undefined}
      minDate={minDate ? moment(minDate).toDate() : undefined}
      onChange={handleDatePickerChange}
      onClickOutside={handleDatePickerClickOutside}
      onKeyDown={handleDatePickerKeyDown}
      selected={value}
    />
  )
}
