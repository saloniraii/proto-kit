import React from "react"
import { CellProps } from "react-table"
import { useTranslation } from "src/i18n"
import { memoBy } from "utilities/memoBy"
import { Cell } from "./Cell"
import { CheckBoxCell } from "./CheckBoxCell"

type BooleanValue = boolean | null

type BooleanCellProps<D extends object = {}> = CellProps<D, BooleanValue> & {
  autoFocus?: boolean
  className?: string
  formatValue?: (value: boolean | null) => React.ReactNode
  parseInput?: (value: boolean) => any
  parseValue?: (value: any) => boolean
  submitOnChange?: boolean
  /**
   * Translate the default value ("true"/"false").
   * @default true
   */
  translate?: boolean
}

export const BooleanCell = memoBy(
  <D extends object = {}>({
    autoFocus = true,
    cell,
    className,
    formatValue,
    parseInput,
    parseValue,
    translate = true,
    ...props
  }: BooleanCellProps<D>) => {
    const { t } = useTranslation("common")

    const defaultFormatValue = (value: boolean | null) => {
      if (translate) return (value ? t("True") : t("False")).toLowerCase()
      return value ? "true" : "false"
    }
    const formattedValue = formatValue ? formatValue(cell.value) : defaultFormatValue(cell.value)

    if (cell.isEditing) {
      return (
        <CheckBoxCell
          autoFocus={autoFocus}
          cell={cell}
          parseInput={parseInput}
          parseValue={parseValue}
          submitOnChange={false}
          {...props}
        />
      )
    }

    return (
      <Cell {...props} cell={cell}>
        <span className={className}>{formattedValue}</span>
      </Cell>
    )
  },
)
