import { useEffect } from "react"
import { RowData, Table } from "@tanstack/react-table"
import { isEqual } from "lodash"
import { throttleRaf } from "utilities/throttleRaf"
import { useGetLatest } from "utilities/useGetLatest"
import { useTableStore } from "../store"
import { SelectionState } from "./selectionStore"

/** Update or reset the row selection state when the selection changes */
export const useSyncStateToRowSelection = <TData extends RowData>(table: Table<TData>) => {
  const getTable = useGetLatest(table)
  const selectionStore = useTableStore("selection")

  useEffect(() => {
    if (getTable().options.enableRowCheckboxSelection) return

    const syncRowSelection = throttleRaf(
      ({ mode, selectedCells }: Pick<SelectionState, "mode" | "selectedCells">) => {
        const table = getTable()

        if (mode !== "row") {
          // clear row selection if needed
          if (table.getIsSomeRowsSelected()) {
            table.setRowSelection({})
          }
          return
        }

        const rows = table.getRowModel().rows
        const rowSelection = selectedCells.reduce((result, [rowIndex]) => {
          const row = rows[rowIndex]
          return row ? { ...result, [row.id]: true } : result
        }, {})

        const isAlreadyUpdated = isEqual(table.getState().rowSelection, rowSelection)

        if (!isAlreadyUpdated) {
          table.setRowSelection(rowSelection)
        }
      },
    )

    return selectionStore.subscribe(
      (state) => ({ mode: state.mode, selectedCells: state.selectedCells }),
      syncRowSelection,
      {
        equalityFn: isEqual,
      },
    )
  }, [getTable, selectionStore])
}
