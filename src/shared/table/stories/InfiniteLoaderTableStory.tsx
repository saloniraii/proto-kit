import React, { useCallback, useEffect, useState } from "react"
import { useFlexLayout, usePagination } from "react-table"
import { Table } from "../index"
import { useColumnAlign, useIndexColumn, useRowDensity } from "../plugins"
import { useSpiffTable } from "../useSpiffTable"
import { columns, generateRows } from "./helpers"

export const InfiniteLoaderTableStory = () => {
  const total = 572
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<ReturnType<typeof generateRows>>([])
  const fetch = useCallback(
    (_pageIndex, pageSize) => {
      setLoading(true)
      setTimeout(() => {
        setData((data) => [...data, ...generateRows(pageSize)].slice(0, total))
        setLoading(false)
      }, Math.random() * 2000) // between 0-2s to run
    },
    [total],
  )
  const {
    headerGroups,
    getTableBodyProps,
    getTableProps,
    nextPage,
    prepareRow,
    rows,
    state: { pageIndex, pageSize, rowHeight },
  } = useSpiffTable(
    {
      autoResetPage: false,
      columns,
      data,
      initialState: { pageIndex: 0, pageSize: 100, padding: 12, rowHeight: 32 },
      manualPagination: true,
      pageCount: -1,
    },
    useFlexLayout,
    usePagination,
    useIndexColumn,
    useColumnAlign,
    useRowDensity,
  )
  useEffect(() => fetch(pageIndex, pageSize), [fetch, pageIndex, pageSize])
  return (
    <div style={{ height: "500px" }}>
      <Table {...getTableProps()}>
        <Table.Header headerGroups={headerGroups} />
        <Table.Body
          hasNext={rows.length < total}
          loading={loading}
          onLoadNext={nextPage}
          prepareRow={prepareRow}
          rowHeight={rowHeight}
          rows={rows}
          {...getTableBodyProps()}
        />
      </Table>
    </div>
  )
}
