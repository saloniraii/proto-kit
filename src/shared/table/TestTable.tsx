import React from "react"
import { DndProvider } from "react-dnd"
import { HTML5Backend } from "react-dnd-html5-backend"
import { Column, useRowSelect } from "react-table"
import { Table } from "./components/Table"
import { useSpiffTable } from "./useSpiffTable"

/**
 * This can be used to render a simple table in a test
 */

type TestTableProps = {
  columns?: Column<any>[]
  data?: any[]
}

export const TestTable = ({ columns = [], data = [] }: TestTableProps) => {
  const { getTableProps, headerGroups, getTableBodyProps, prepareRow, rows } = useSpiffTable(
    {
      columns,
      data,
    },
    useRowSelect,
  )

  return (
    <DndProvider backend={HTML5Backend}>
      <Table stretchy {...getTableProps()}>
        <Table.Header headerGroups={headerGroups} />
        <Table.Body prepareRow={prepareRow} rows={rows} {...getTableBodyProps()} />
      </Table>
    </DndProvider>
  )
}
