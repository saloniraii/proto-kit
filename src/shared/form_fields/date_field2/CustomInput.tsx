import React, { forwardRef, useState } from "react"
import classNames from "classnames"
import moment from "moment"
import { ReactDatePickerProps } from "react-datepicker"
import { IconButton } from "design_system/IconButton"
import CircleXIcon from "shared/icons/basic/circle-x.svg?react"
import CalendarDatesIcon from "shared/icons/time/calendar-dates.svg?react"
import styles from "./DateField2.module.scss"

interface CustomInputProps extends Omit<ReactDatePickerProps, "onChange"> {
  handleDateChange?: (date: Date | null) => void
  inputRef?: React.RefObject<HTMLInputElement>
  onChange?: (event: React.FormEvent<HTMLInputElement>) => void
  onClick?: () => void
  placeholder?: string
}

export const CustomInput = forwardRef<HTMLInputElement, CustomInputProps>(({ ...props }, ref) => {
  const [isFocused, setIsFocused] = useState(false)
  const {
    id,
    value,
    onChange,
    onClick,
    onKeyDown,
    onBlur,
    onFocus,
    dateFormat,
    handleDateChange,
    isClearable,
    inputRef,
  } = props

  const friendlyDisplay = value
    ? moment(`${value}`).format(dateFormat as string)
    : props.placeholder

  const handleClick = () => {
    if (onClick) {
      onClick()
    }
    inputRef?.current?.focus()
  }

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    onFocus?.(e)
    setIsFocused(true)
  }

  const handleClear = (e: any) => {
    e.stopPropagation()
    handleDateChange?.(null)
    setIsFocused(false)
  }

  const handleInputBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    if (!e.target.value) {
      handleDateChange?.(null)
    } else {
      const date = moment(e.target.value).toDate()

      onBlur?.(e)
      handleDateChange?.(date)
      setIsFocused(false)
    }
  }

  return (
    <div
      className={classNames(props.className, styles.dateField, {
        [styles.isFocused]: isFocused,
      })}
      onClick={handleClick}
      onKeyDown={onKeyDown}
      ref={ref}
      role="textbox"
      tabIndex={0}
    >
      <CalendarDatesIcon className={styles.calendarIcon} color="grey700" />
      <input
        className={styles.input}
        data-testid="date-input"
        id={id}
        onBlur={handleInputBlur}
        onChange={onChange}
        onFocus={handleFocus}
        onKeyDown={onKeyDown}
        placeholder={friendlyDisplay}
        ref={inputRef}
        value={value}
      />
      {isClearable && value && (
        <IconButton
          aria-label="Clear date"
          className={styles.clearButton}
          icon={CircleXIcon}
          onClick={handleClear}
          priority="tertiary"
          tone="neutral"
        />
      )}
    </div>
  )
})
