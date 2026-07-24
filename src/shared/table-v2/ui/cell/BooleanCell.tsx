import React from "react"
import { CellContext, RowData } from "@tanstack/react-table"
import { isNil } from "lodash"
import { useTranslation } from "src/i18n"

export type Value = Maybe<boolean>
type BooleanCellProps<TData extends RowData> = CellContext<TData, Value> & BooleanCellValueProps

export const BooleanCell = <TData extends RowData>({
  getValue,
  translate,
}: BooleanCellProps<TData>) => <BooleanCellValue translate={translate} value={getValue()} />

type BooleanCellValueProps = {
  /**
   * Translate the default value ("true"/"false").
   * @default true
   */
  translate?: boolean
}

const BooleanCellValue = ({
  translate = true,
  value,
}: BooleanCellValueProps & { value: Value }) => {
  const { t } = useTranslation("common")

  if (isNil(value)) return null

  const falseValue = translate ? t("False") : "false"
  const trueValue = translate ? t("True") : "true"

  return <span>{value ? trueValue : falseValue}</span>
}

BooleanCell.Value = BooleanCellValue
