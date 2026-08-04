import { Cell, RowData, Table } from "@tanstack/react-table"
import { compact } from "lodash"
import { SelectionState } from "./selectionStore"

/** Returns the list of all cells in the selection. */
export const getCellsFromSelection = <TData extends RowData>(
  selectionState: SelectionState,
  table: Table<TData>,
): Cell<TData, unknown>[] => {
  switch (selectionState.mode) {
    case "row":
      return table.getSelectedRowModel().rows.flatMap((row) => row.getVisibleCells())
    default:
      return compact(selectionState.selectedCells.map(table.getCellByIndex))
  }
}
