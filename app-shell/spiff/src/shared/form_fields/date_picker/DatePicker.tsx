import React, { forwardRef } from "react"
import moment, { MomentInput } from "moment"
import Picker, { ReactDatePickerProps } from "react-datepicker"
import { CalendarContainer } from "./CalendarContainer"
import { PopperContainer } from "./PopperContainer"

export type DatePickerProps = Omit<ReactDatePickerProps, "onChange" | "selected"> & {
  onChange?: (element: { name?: string; value: Maybe<string> }) => void
  selected?: MomentInput
}

export const DatePicker = forwardRef<Picker, DatePickerProps>(
  ({ dateFormat = "MM/dd/yyyy", name, onChange, selected, ...otherProps }, ref) => {
    const { showTimeSelect } = otherProps
    const selectedDate = selected ? moment(selected) : null
    const popperContainer =
      "popperContainer" in otherProps ? otherProps.popperContainer : PopperContainer

    return (
      <div className="old-datepicker-trigger" data-cy="old-datepicker-trigger">
        <Picker
          {...otherProps}
          calendarContainer={CalendarContainer}
          dateFormat={dateFormat}
          onChange={(date: Date) => {
            // We convert the date returned to just the day, month and year to
            // fix issues with time zones, where the Swiss were always a day behind.
            const formattedDate = showTimeSelect
              ? moment(date).toISOString()
              : moment(date).format("yyyy-MM-DD")
            const value = date ? formattedDate : null

            if (onChange) {
              onChange({ name, value })
            }
          }}
          popperContainer={popperContainer}
          popperModifiers={[
            {
              name: "preventOverflow",
              enabled: true,
              options: {
                rootBoundary: "viewport",
              },
            },
          ]}
          ref={ref}
          selected={selectedDate?.isValid() ? selectedDate.toDate() : null}
        />
      </div>
    )
  },
)
