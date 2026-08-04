import React, { useState, useEffect } from "react"
import { DateField } from "shared/form_fields/date_field2/DateField2"
import { DatePicker } from "shared/form_fields/date_picker/DatePicker"
import { useTranslatedDatePicker } from "shared/form_fields/date_picker/useTranslatedDatePicker"
import { BetaFeatureFlag, checkBetaFeatureFlag } from "utilities/featureFlagUtilities"
import { DateRangeFilterPickerInput } from "./DateRangeFilterPickerInput"
import styles from "./DateRangeFilter.module.scss"

type DatePickerProps = {
  cadence?: string
  defaultValue: Date | null
  filterMethod: React.Dispatch<React.SetStateAction<Date | null>>
  maxDate?: Date | null
  minDate?: Date | null
  popperPlacement?: "left-start" | "bottom-start"
  rangeType: "FROM" | "TO"
}

export const DateRangeFilter = ({
  cadence,
  filterMethod,
  defaultValue,
  rangeType,
  minDate,
  maxDate,
  popperPlacement = "left-start",
}: DatePickerProps) => {
  const { currentLocale } = useTranslatedDatePicker()
  const [value, setValue] = useState(defaultValue)
  const datePickerV2Enabled = checkBetaFeatureFlag(BetaFeatureFlag["SPLIT.DATE_PICKER_V2"])
  useEffect(() => {
    setValue(defaultValue)
  }, [defaultValue])

  const handleOnChange = (e) => {
    // Kind of hacky, but if this is the "to" picker, the internal date should be set to Dec 1st of that year
    // This is so when the quota type changes to a different cadence, it can be properly set.
    // ex: Switching from annual to monthly - to: 2023 -> Dec 2023
    if (cadence === "ANNUAL" && rangeType === "TO") {
      const date = new Date(e.value)
      // Make sure we're actually in the year we select. Datepicker seems to do December 31st of the year prior and figures out the actual selection internally
      date.setDate(date.getDate() + 7)
      // December 1st, 20XX
      const lastMonthOfYear = new Date(date.getFullYear(), 11, 1)
      setValue(lastMonthOfYear)
      filterMethod(lastMonthOfYear)
      return
    }
    setValue(e.value)
    filterMethod(e.value)
  }

  // Add one day to the max date so you can set the min and max pickers to the same value. Otherwise the FROM picker gets
  // locked out of selecting what the TO has set.
  const maxDateForDatepicker = maxDate ? new Date(maxDate) : null
  if (maxDateForDatepicker) {
    maxDateForDatepicker.setDate(maxDateForDatepicker.getDate() + 1)
  }

  if (datePickerV2Enabled) {
    return (
      <div className={styles.tableDateFilter}>
        <DateField
          className={styles.pickerInput}
          locale={currentLocale}
          maxDate={maxDateForDatepicker}
          minDate={minDate ? new Date(minDate) : undefined}
          onChange={(e) => handleOnChange(e)}
          popperPlacement={popperPlacement}
          selected={value}
        />
      </div>
    )
  }

  return (
    <div className={styles.oldTableDateFilter}>
      <DatePicker
        // Fixes a bug with the datepicker being one day off
        calendarClassName="datepicker"
        customInput={
          <DateRangeFilterPickerInput
            cadence={cadence}
            currentLocale={currentLocale}
            value={value}
          />
        }
        locale={currentLocale}
        maxDate={maxDateForDatepicker}
        minDate={minDate ? new Date(minDate) : undefined}
        onChange={(e) => handleOnChange(e)}
        popperPlacement={popperPlacement}
        selected={value}
        showMonthYearPicker={cadence === "MONTHLY"}
        showQuarterYearPicker={cadence === "QUARTERLY"}
        showYearPicker={cadence === "ANNUAL"}
        utcOffset={0}
        wrapperClassName={styles.tableDateFilter}
      />
    </div>
  )
}
