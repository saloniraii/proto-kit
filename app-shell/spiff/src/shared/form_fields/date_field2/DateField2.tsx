import React, { ReactElement, useRef, useState } from "react"
import classNames from "classnames"
import moment from "moment"
import Picker, { ReactDatePickerProps } from "react-datepicker"
import { Portal } from "shared/portal"
import { CustomCalendarContainer } from "./CustomCalendarContainer"
import { CustomInput } from "./CustomInput"
import { getPickerPropertiesFromPickerType } from "./DateField2.helpers"
import styles from "./DateField2.module.scss"

export type PickerType = "YEAR" | "MONTH" | "QUARTER" | "DAY"

interface Props extends Omit<ReactDatePickerProps, "onChange"> {
  className?: string
  compact?: boolean
  isClearable?: boolean
  momentDateFormat?: string
  onChange?: (element: { inputValue?: Maybe<string>; name?: string; value: Maybe<string> }) => void
  onClick?: () => void
  pickerType?: PickerType
  placeholder?: string
}

export const DateField: React.FC<Props> = ({
  className,
  onChange,
  name,
  selected,
  placeholder,
  pickerType = "DAY",
  momentDateFormat = "yyyy-MM-DD",
  value,
  isClearable = false,
  compact = false,
  ...rest
}) => {
  const [dateValue, setDateValue] = useState(
    value ? moment(value).format(momentDateFormat) : undefined,
  )
  const selectedDate = selected ? moment(selected).toDate() : null
  const inputRef = useRef<HTMLInputElement>(null)

  const pickerProperties = getPickerPropertiesFromPickerType(pickerType)

  const handleDateChange = (date: Date | null) => {
    // We convert the date returned to just the day, month and year to
    // fix issues with time zones, where the Swiss were always a day behind.
    const formattedDate = date ? moment(date).format(momentDateFormat) : undefined

    const value = date ? formattedDate : undefined
    const inputValue = inputRef?.current?.value
      ? moment(new Date(inputRef.current.value)).format(momentDateFormat)
      : undefined

    if (!value) {
      onChange?.({ name, value: undefined, inputValue })
    }
    setDateValue(value)
  }

  const onClose = () => {
    if (onChange && dateValue) {
      const inputValue = inputRef?.current?.value
        ? moment(new Date(inputRef.current.value)).format(momentDateFormat)
        : undefined
      onChange({ name, value: dateValue, inputValue })
    }
  }

  return (
    <div className={classNames(styles.dateFieldContainer, { [styles.compact]: compact })}>
      <Picker
        {...rest}
        {...pickerProperties.pickerProps}
        calendarClassName={classNames(pickerProperties.style, { compact })}
        calendarContainer={CustomCalendarContainer}
        customInput={
          <CustomInput
            className={className}
            dateFormat={pickerProperties.dateFormat}
            handleDateChange={handleDateChange}
            inputRef={inputRef}
            isClearable={isClearable}
            {...rest}
          />
        }
        dateFormat={pickerProperties.dateFormat}
        onCalendarClose={onClose}
        onChange={handleDateChange}
        placeholderText={placeholder || pickerProperties.defaultPlaceholder}
        popperContainer={PopperContainer}
        selected={selectedDate}
      />
    </div>
  )
}

const PopperContainer: React.FC = ({ children }) => {
  const reactModalPortal = document.querySelector(".ReactModalPortal")
  const container = reactModalPortal || null
  return <Portal container={container}>{children as ReactElement}</Portal>
}
