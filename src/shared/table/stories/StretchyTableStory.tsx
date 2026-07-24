import React, { useMemo } from "react"
import { Column, useFlexLayout, useResizeColumns } from "react-table"
import { Table } from "../components/Table"
import { ColumnHeader } from "../components/header/ColumnHeader"
import { useSpiffTable } from "../useSpiffTable"

type StretchyRow = {
  favoriteIceCream: string
  id: number
  name: string
}

export const StretchyTableStory = () => {
  const data = useMemo(
    () => [
      {
        id: 1,
        name: "Daniel Pipkin",
        favoriteIceCream: "Cookie Dough",
      },
      {
        id: 2,
        name: "Miles Prower",
        favoriteIceCream: "Orange",
      },
      {
        id: 3,
        name: "Yoshiiiiii",
        favoriteIceCream: "Egg Nog",
      },
    ],
    [],
  )

  const columns: Column<StretchyRow>[] = useMemo(
    () => [
      {
        Header: (props) => <ColumnHeader {...props}>ID</ColumnHeader>,
        accessor: "id", // accessor is the "key" in the data
        maxWidth: 32,
      },
      {
        Header: (props) => <ColumnHeader {...props}>Name</ColumnHeader>,
        accessor: "name",
      },
      {
        Header: (props) => <ColumnHeader {...props}>Favorite Ice Cream</ColumnHeader>,
        accessor: "favoriteIceCream",
        minWidth: 200,
      },
    ],
    [],
  )

  const { headerGroups, getTableBodyProps, getTableProps, prepareRow, rows } = useSpiffTable(
    { columns, data },
    useFlexLayout,
    useResizeColumns,
  )

  return (
    <Table stretchy {...getTableProps()}>
      <Table.Header headerGroups={headerGroups} />
      <Table.Body prepareRow={prepareRow} rows={rows} {...getTableBodyProps()} />
      <Table.Footer>This is a footer</Table.Footer>
    </Table>
  )
}
