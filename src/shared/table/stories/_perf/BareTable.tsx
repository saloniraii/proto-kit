import React, { useMemo } from "react"
import moment from "moment"
import { Cell, Column, Row as RowType, useFlexLayout } from "react-table"
import { string } from "yup"
import { useSpiffTable } from "shared/table"
import { useSelection } from "../../plugins"
import { generateRows } from "../helpers"
import styles from "./BareTable.module.scss"

type FakeDeal = ReturnType<typeof generateRows>[number]

const columns: Column<FakeDeal>[] = [
  {
    accessor: "Id",
    disableEditing: true,
  },
  {
    accessor: "Spiffer",
    disableEditing: true,
    toClipboard: (value) => value.name,
  },
  {
    accessor: "AccountName",
    sortType: "string",
    width: 250,
    validators: [string().required("Value is required.")],
  },
  {
    accessor: "ARR",
    align: "right",
    sortType: "number",
    width: 130,
  },
  {
    accessor: "CloseDate",
    align: "center",
    sortType: "datetime",
    width: 150,
    fromClipboard: (value) => moment(value).toDate(),
    toClipboard: (value) => moment(value).format("DD MMM yyyy"),
  },
  {
    accessor: "DealClosed",
    align: "center",
    sortType: "basic",
    width: 140,
  },
  {
    accessor: "Status",
    align: "center",
    disableEditing: true,
  },
  {
    accessor: "TotalMonths",
    align: "right",
    sortType: "number",
    width: 120,
  },
  {
    accessor: "Tags",
    align: "left",
    width: 200,
  },
  {
    accessor: () => "Amount / MonthlyQuota",
    align: "right",
    id: "attainment",
    sortType: "number",
    width: 130,
  },
  {
    accessor: "Currency",
    width: 200,
  },
]

const defaultColumn: Partial<Column<FakeDeal>> = {
  Cell: ({ cell, value }: { cell: Cell<FakeDeal>; value: any }) => (
    <div {...cell.getAlignmentProps?.()}>{JSON.stringify(value)}</div>
  ),
}

export const BareTable = () => {
  const data = useMemo(() => generateRows(300), [])
  const { headerGroups, getTableBodyProps, getTableProps, prepareRow, rows } = useSpiffTable(
    {
      columns,
      data,
      defaultColumn,
      disableMultiSort: true,
    },
    useFlexLayout,
    // useContextMenu,
    // useColumnAlign,
    // useColumnHiding,
    // useRowDensity,
    // useIndexColumn,
    // useColumnOrder,
    // useResizeColumns,
    // useColumnFreeze,
    // useGlobalFilter,
    // useSortBy,
    // useCellValidation,
    useSelection,
    // useCellEditing,
  )

  return (
    <div style={{ height: "500px" }}>
      <div {...getTableProps()} className={styles.bareTable}>
        <div>
          {headerGroups.map((headerGroup) => (
            <div {...headerGroup.getHeaderGroupProps()}>
              {headerGroup.headers.map((column) => (
                <div {...column.getHeaderProps()}>{column.render("Header")}</div>
              ))}
            </div>
          ))}
        </div>
        <div {...getTableBodyProps()}>
          {rows.map((row) => {
            prepareRow(row)
            return <RowMemo row={row} />
          })}
        </div>
      </div>
    </div>
  )
}

const Row = ({ row }: { row: RowType<FakeDeal> }) => (
  <div {...row.getRowProps()}>
    {row.cells.map((cell) => (
      <div {...cell.getCellProps()} key={cell.column.id}>
        {cell.render("Cell")}
      </div>
    ))}
  </div>
)

const RowMemo = React.memo(Row)
