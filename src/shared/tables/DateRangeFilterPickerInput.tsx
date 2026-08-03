import React, { HTMLAttributes } from "react"
import CalendarIcon from "shared/icons/time/calendar-dates.svg?react"
import { formatDateByCadence } from "./DateRangeFilterPickerInput.helpers"
import styles from "./DateRangeFilter.module.scss"

type DateRangeFilterPickerInputProps = HTMLAttributes<HTMLInputElement> & {
  cadence?: string
  currentLocale: string
  value: Date | null
}

export const DateRangeFilterPickerInput = React.forwardRef<
  HTMLInputElement,
  DateRangeFilterPickerInputProps
>(({ value, cadence, currentLocale, ...props }, ref) => {
  const formattedDate = formatDateByCadence({ cadence, currentLocale, value })

  return (
    <div className={styles.dateInput} ref={ref} {...props}>
      <CalendarIcon />
      <span>{formattedDate}</span>
    </div>
  )
})
