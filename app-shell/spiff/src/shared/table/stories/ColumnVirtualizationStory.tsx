import React, { useMemo, useRef } from "react"
import faker from "@faker-js/faker"
import { Column, useAbsoluteLayout } from "react-table"
import FlameIcon from "shared/icons/basic/flame.svg?react"
import { Toolbar } from "shared/toolbar/Toolbar"
import { Cell, ColumnHeader, Table } from ".."
import {
  useColumnAlign,
  useColumnFreeze,
  useIndexColumn,
  useSelection,
  useRowDensity,
} from "../plugins"
import { focusCell } from "../plugins/selectionHelpers"
import { useSpiffTable } from "../useSpiffTable"

type Row = ReturnType<typeof generateRows>[number]

const alphabet = new Array(26).fill(null).map((_, index) => String.fromCharCode(97 + index))
const doubleAlphabet = [...alphabet, ...alphabet.map((letter) => letter + letter)]

const columns: Column<Row>[] = doubleAlphabet.map((accessor) => {
  return {
    accessor,
    Cell: Cell.Text,
    Header: (props) => <ColumnHeader {...props}>{accessor.toUpperCase()}</ColumnHeader>,
  }
})

const generateRows = (n: number) =>
  new Array(n)
    .fill(null)
    .map(() =>
      Object.fromEntries(
        doubleAlphabet.map((letter) => [
          letter,
          faker.animal[faker.animal.type() as keyof (typeof faker)["animal"]](),
        ]),
      ),
    )

export const ColumnVirtualizationStory = () => {
  const data = useMemo(() => generateRows(200), [])

  const {
    footerGroups,
    headerGroups,
    getTableBodyProps,
    getTableProps,
    prepareRow,
    rows,
    scrollToIndex,
    state: { rowHeight },
  } = useSpiffTable(
    {
      columns,
      data,
      shouldVirtualizeColumns: true,
    },
    useAbsoluteLayout,
    useColumnAlign,
    useColumnFreeze,
    useRowDensity,
    useSelection,
    useIndexColumn,
  )

  const tableRef = useRef<HTMLDivElement>(null)

  const autoFocusCell = useMemo(
    () => [Math.floor(Math.random() * data.length), Math.floor(Math.random() * columns.length)],
    [data.length],
  )

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "500px" }}>
      <Toolbar>
        <Toolbar.Title icon={FlameIcon} title="Column virtualization" />
        <Toolbar.Button
          onClick={() =>
            focusCell(
              [Math.floor(Math.random() * data.length), Math.floor(Math.random() * columns.length)],
              tableRef.current,
              scrollToIndex,
            )
          }
        >
          Focus random cell
        </Toolbar.Button>
      </Toolbar>
      <Table dividers ref={tableRef} {...getTableProps()}>
        <Table.Header headerGroups={headerGroups} />
        <Table.Body
          autoFocusCell={autoFocusCell}
          prepareRow={prepareRow}
          rowHeight={rowHeight}
          rows={rows}
          {...getTableBodyProps()}
        />
        <Table.Footer groups={footerGroups} />
      </Table>
    </div>
  )
}
