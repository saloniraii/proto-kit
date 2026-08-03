import React from "react"
import classNames from "classnames"
import {
  BootstrapTable,
  Options,
  SelectRow,
  TableHeaderColumn,
  TableHeaderColumnProps,
} from "react-bootstrap-table"
import { deepFuzzyMatch } from "utilities/ObjectListFilterer"

/**
 * OLD react-bootstrap-table
 * @deprecated use StandardTable instead
 * http://allenfang.github.io/react-bootstrap-table/
 */

// TODO: remove react-bootstrap-table styles import from '/src/shared/styles.scss' when this file is ready to be deleted.

/** Column definition type for v1 Bootstrap Table */
export type BootstrapColumn = TableHeaderColumnProps & { title: string }

type StandardTableOLDProps = Options & {
  className?: string
  columns: BootstrapColumn[]
  defaultSortOrder?: "asc" | "desc"
  items: {}[]
  searchTerm?: string
  selectRow?: SelectRow
}

export const StandardTableOLD = ({
  className,
  columns,
  defaultSortName = "name",
  defaultSortOrder = "asc",
  items,
  searchTerm,
  selectRow,
}: StandardTableOLDProps) => {
  const filteredItems = deepFuzzyMatch(items, searchTerm)

  return (
    <div className="standard-table paginated-table-container without-hover-highlight">
      <BootstrapTable
        className={classNames(className, "paginated-table")}
        data={filteredItems}
        options={{ defaultSortName, defaultSortOrder }}
        selectRow={selectRow}
      >
        {columns.map((column) => {
          const { title, ...columnProps } = column

          return (
            <TableHeaderColumn key={column.dataField} {...columnProps}>
              {title}
            </TableHeaderColumn>
          )
        })}
      </BootstrapTable>
    </div>
  )
}
