import { useEffect } from "react"
import { RowData, Table } from "@tanstack/react-table"
import { isEqual } from "lodash"
import { Index } from "shared/table-v2/types"
import { useGetLatest } from "utilities/useGetLatest"
import { useTableStore } from "../store"

/** Update state if needed when selected rows change */
export const useSyncRowSelectionToState = <TData extends RowData>(table: Table<TData>) => {
  const getTable = useGetLatest(table)
  const selectionStore = useTableStore("selection")
  const selectedRows = table.getSelectedRowModel().rows

  useEffect(() => {
    if (getTable().options.enableRowCheckboxSelection) return

    const state = selectionStore.getState()

    if (!selectedRows.length || state.dragging) return

    const selectedCells = selectedRows.map((row): Index => [row.index, Infinity])

    const isAlreadUpdated = isEqual(state.selectedCells, selectedCells)

    if (!isAlreadUpdated) {
      state.forceSelection({ mode: "row", selectedCells })
    }
  }, [getTable, selectedRows, selectionStore])
}
