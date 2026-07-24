import React, { useMemo } from "react"
import { Column, useFlexLayout } from "react-table"
import { ColumnHeader, Table } from "../index"
import { useSpiffTable } from "../useSpiffTable"

type ExampleRow = {
  col1: string
  col2: string
}

export const BasicTableStory = () => {
  const columns: Column<ExampleRow>[] = useMemo(
    () => [
      {
        Header: (props) => <ColumnHeader {...props}>Column 1</ColumnHeader>,
        Footer: "Footer 1",
        accessor: "col1", // accessor is the "key" in the data
      },
      {
        Header: (props) => <ColumnHeader {...props}>Column 2</ColumnHeader>,
        Footer: "Footer 2",
        accessor: "col2",
      },
    ],
    [],
  )
  const data: ExampleRow[] = useMemo(
    () => [
      {
        col1: "Hello",
        col2: "World",
      },
      {
        col1: "react-table",
        col2: "rocks",
      },
      {
        col1: "whatever",
        col2: "you want",
      },
    ],
    [],
  )
  const { headerGroups, getTableBodyProps, getTableProps, prepareRow, rows } = useSpiffTable(
    { columns, data },
    useFlexLayout,
  )
  return (
    <Table {...getTableProps()}>
      <Table.Header headerGroups={headerGroups} />
      <Table.Body prepareRow={prepareRow} rows={rows} {...getTableBodyProps()} />
      <Table.Footer groups={headerGroups} />
    </Table>
  )
}
