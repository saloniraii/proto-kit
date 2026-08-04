import { useLayoutEffect } from "react"
import { RowData, Table } from "@tanstack/react-table"
import { useGetLatest } from "utilities/useGetLatest"
import { ScrollToIndex } from "../virtualization"

/**
 * Auto scroll the table when a column is selected
 */
export const useScrollToSelectedColumn = <TData extends RowData>(
  table: Table<TData>,
  scrollToIndex: ScrollToIndex,
) => {
  const getTable = useGetLatest(table)
  const selectedColumnId = table.options.meta?.selectedColumnId

  useLayoutEffect(() => {
    if (!selectedColumnId) return

    const headers = getTable().getLeafHeaders()

    const columnIndex = headers.findIndex((header) => header.id === selectedColumnId)
    if (columnIndex !== -1) {
      // TODO: provide `align: "center"` option once misalignment issue is fixed:
      // https://github.com/TanStack/virtual/issues/559
      scrollToIndex(undefined, columnIndex, { align: "start", scrollMode: "if-needed" })
    }
  }, [getTable, scrollToIndex, selectedColumnId])
}
