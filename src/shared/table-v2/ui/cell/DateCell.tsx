import React from "react"
import { CellContext, RowData } from "@tanstack/react-table"
import moment from "moment"

export type Value = Maybe<string | Date>
type DateCellProps<TData extends RowData> = CellContext<TData, Value> & DateCellValueProps

export const DateCell = <TData extends RowData>({
  getValue,
  includeTime,
}: DateCellProps<TData>) => <DateCellValue includeTime={includeTime} value={getValue()} />

type DateCellValueProps = {
  includeTime?: boolean
}

const DateCellValue = ({ includeTime, value }: DateCellValueProps & { value: Value }) => {
  if (!value) return null

  return (
    <time dateTime={value.toString()}>
      {moment(value).format(includeTime ? "DD MMM YYYY h:mm A" : "DD MMM yyyy")}
    </time>
  )
}

DateCell.Value = DateCellValue
