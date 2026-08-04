import React from "react"
import { TableHeaderColumn } from "react-bootstrap-table"
import { InfiniteScrollTable } from "shared/tables/infinite_scroll_table/InfiniteScrollTable"

export const StandardInfiniteScrollTable = ({ columns, ...otherProps }) => {
  return (
    <InfiniteScrollTable {...otherProps}>
      {columns.map((column) => {
        const { title, ...columnProps } = column

        return (
          <TableHeaderColumn {...columnProps} key={column.dataField}>
            {title}
          </TableHeaderColumn>
        )
      })}
    </InfiniteScrollTable>
  )
}
