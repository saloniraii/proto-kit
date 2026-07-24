import React, { useCallback, useMemo, useState } from "react"
import { set } from "lodash"
import { useFlexLayout } from "react-table"
import { Table } from ".."
import {
  useCellEditing,
  useCellValidation,
  useColumnAlign,
  useIndexColumn,
  useSelection,
} from "../plugins"
import { BulkChangeEvent } from "../plugins/useCellEditing"
import { useSpiffTable } from "../useSpiffTable"
import { columns, FakeRow, generateRows } from "./helpers"

export const ControlledEditingTableStory = () => {
  const [data, setData] = useState(generateRows(100))
  const handleCellChange = useCallback(async (rowId, columnId, value) => {
    await new Promise((resolve) => setTimeout(resolve, 1000)) // wait 1s to simulate network request

    setData((data) => {
      // @ts-ignore Just for illustrative purposes. Do not mutate data directly
      data[rowId][columnId] = value
      return data
    })
  }, [])
  const controlledColumns = useMemo(
    () => columns.map((column) => ({ ...column, onChange: handleCellChange })),
    [handleCellChange],
  )
  const reifyExtraRow = (extraRow: Partial<FakeRow>): FakeRow => ({
    ...generateRows(1)[0],
    ...extraRow,
  })
  const handleBulkChange = useCallback(
    async ({ changes, extraRows, fillEditingState }: BulkChangeEvent<FakeRow>) => {
      fillEditingState()

      await new Promise((resolve) => setTimeout(resolve, 1000)) // wait 1s to simulate network request

      setData((data) => {
        const newData = [...data]
        changes.forEach(({ rowId, columnId, value }) => {
          set(newData, [rowId, columnId], value)
        })
        return newData.concat(extraRows.map(reifyExtraRow))
      })
    },
    [],
  )
  const { headerGroups, getTableBodyProps, getTableProps, prepareRow, rows } = useSpiffTable(
    {
      autoResetSelection: false,
      columns: controlledColumns,
      data,
      getRowId: useCallback((_, index) => index, []),
      onBulkChange: handleBulkChange,
    },
    useFlexLayout,
    useColumnAlign,
    useIndexColumn,
    useCellEditing,
    useCellValidation,
    useSelection,
  )
  return (
    <div style={{ height: "500px" }}>
      <Table dividers {...getTableProps()}>
        <Table.Header headerGroups={headerGroups} />
        <Table.Body prepareRow={prepareRow} rows={rows} {...getTableBodyProps()} />
      </Table>
    </div>
  )
}
