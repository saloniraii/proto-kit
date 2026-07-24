import React from "react"
import { HeaderProps } from "react-table"
import { Checkbox } from "shared/form_fields/checkbox/Checkbox"
import { ColumnHeader } from "./ColumnHeader"

export const SelectAllHeader = (props: HeaderProps<any>) => {
  return (
    <ColumnHeader {...props}>
      <Checkbox {...props.getToggleAllRowsSelectedProps()} />
    </ColumnHeader>
  )
}
