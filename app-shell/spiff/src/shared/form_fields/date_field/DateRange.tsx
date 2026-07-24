import React from "react"
import classnames from "classnames"
import { useTranslation } from "src/i18n"
import { DateFieldProps, DateField } from "./DateField"
import styles from "./DateField.module.scss"

export const DateRange = ({
  compact,
  disabled = false,
  start,
  end,
  onChange,
  showLabels = true,
  padding,
  ...rest
}: DateRangeProps) => {
  const { t: tCommon } = useTranslation("common")
  const handleChange = ({ name, value }: DateRangeField) => {
    onChange?.({ name, value: value ?? "" })
  }

  return (
    <div
      className={classnames(styles.range, {
        [styles.compactRange]: compact,
      })}
    >
      <DateField
        compact={compact}
        disabled={disabled}
        label={showLabels ? "From" : undefined}
        name="start"
        onChange={(element) => handleChange(element as DateRangeField)}
        padding={padding}
        selected={start || ""}
        {...rest}
      />
      <span className={classnames(styles.separator, padding && styles[`${padding}Separator`])}>
        {tCommon("to")}
      </span>
      <DateField
        compact={compact}
        disabled={disabled}
        label={showLabels ? "Until" : undefined}
        name="end"
        onChange={(element) => handleChange(element as DateRangeField)}
        padding={padding}
        selected={end || ""}
        {...rest}
      />
    </div>
  )
}

export type DateRangeProps = Pick<DateFieldProps, "compact" | "isClearable" | "padding"> & {
  disabled?: boolean
  end?: string
  onChange?: (field: { name: string; value: string }) => void
  showLabels?: boolean
  start?: string
}

type DateRangeField = {
  name: "start" | "end"
  value: Maybe<string>
}
