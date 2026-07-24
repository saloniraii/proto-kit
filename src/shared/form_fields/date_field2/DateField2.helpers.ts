export const getPickerPropertiesFromPickerType = (pickerType = "DAY") => {
  switch (pickerType) {
    case "YEAR":
      return {
        style: "yearPicker",
        dateFormat: "yyyy",
        defaultPlaceholder: "YYYY",
        pickerProps: { showYearPicker: true },
      }
    case "MONTH":
      return {
        style: "monthPicker",
        dateFormat: "MMM yyyy",
        defaultPlaceholder: "MMM YYYY",
        pickerProps: { showMonthYearPicker: true },
      }
    case "QUARTER":
      return {
        style: "quarterPicker",
        dateFormat: "QQQ yyyy",
        defaultPlaceholder: "QQ YYYY",
        pickerProps: { showQuarterYearPicker: true },
      }

    case "DAY":
    default:
      return {
        style: "dayPicker",
        defaultPlaceholder: "YYYY-MM-DD",
        dateFormat: "yyyy-MM-dd",
      }
  }
}
