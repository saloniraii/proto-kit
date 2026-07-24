import React, { forwardRef } from "react"
import classnames from "classnames"
import moment from "moment"
import { DecoratedInput } from "shared/form_fields/DecoratedInput"
import { DatePickerProps, DatePicker } from "shared/form_fields/date_picker/DatePicker"
import CalendarDatesIcon from "shared/icons/time/calendar-dates.svg?react"
import styles from "./DateField.module.scss"

export type DateFieldProps = DatePickerProps & {
  className?: string
  compact?: boolean
  customInputClassname?: string
  disabled?: boolean
  label?: string
  padding?: "snug"
}

export const DateField = ({
  className,
  compact,
  customInputClassname,
  label,
  padding,
  disabled,
  ...rest
}: DateFieldProps) => (
  <span
    className={classnames(styles.wrapper, className, padding && styles[padding], {
      [styles.compact]: compact,
      [styles.disabled]: disabled,
    })}
  >
    <DatePicker
      customInput={
        <CustomDateInput
          className={customInputClassname}
          label={label || undefined}
          showTimeSelect={rest.showTimeSelect}
        />
      }
      dateFormat={rest.showTimeSelect ? ISO_DATETIME_FORMAT : ISO_DATE_FORMAT}
      disabled={disabled}
      {...rest}
    />
  </span>
)

// Constants --------------------------------

const DATE_PLACEHOLDER = "-- --- ----"
const USER_FRIENDLY_DATE_FORMAT = "DD MMM YYYY"
const USER_FRIENDLY_DATETIME_FORMAT = "DD MMM YYYY h:mm A"
const ISO_DATE_FORMAT = "yyyy-MM-dd"
const ISO_DATETIME_FORMAT = "yyyy-MM-dd'T'HH:mm:ss.SSSXXX"

// Sub-components ---------------------------

const CustomDateInput = forwardRef<
  HTMLButtonElement,
  JSX.IntrinsicElements["button"] & {
    label?: string
    showTimeSelect?: boolean
  }
>(({ onClick, onKeyDown, value, label, className, showTimeSelect }, ref) => {
  const friendlyDateFormat = showTimeSelect
    ? USER_FRIENDLY_DATETIME_FORMAT
    : USER_FRIENDLY_DATE_FORMAT

  const friendlyDisplay = value ? moment(`${value}`).format(friendlyDateFormat) : DATE_PLACEHOLDER

  return (
    <DecoratedInput
      input={
        <button
          className={classnames(styles.field, className)}
          onClick={onClick}
          onKeyDown={onKeyDown}
          ref={ref}
          type="button"
        >
          <CalendarDatesIcon className={styles.icon} color="grey500" />
          <div>{friendlyDisplay}</div>
        </button>
      }
      label={label}
    />
  )
})
