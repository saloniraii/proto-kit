import { Cell, Column, RowData, Table, TableFeature } from "@tanstack/react-table"
import { groupBy } from "lodash"
import { RangeSelectionMode, getCellsFromSelection } from "../selection"

export const Clipboard: TableFeature<any> = {
  createTable: <TData extends RowData>(table: Table<TData>) => {
    table.getCanCopy = (selectionMode: RangeSelectionMode | null) => {
      if (!selectionMode) return false
      return typeof table.options.enableCopy === "boolean"
        ? table.options.enableCopy
        : table.options.enableCopy(selectionMode)
    }

    table.copyToClipboard = (selectionState) => {
      if (!table.getCanCopy(selectionState.mode)) return

      const cells = getCellsFromSelection(selectionState, table)
      const cellsByRow = groupBy(cells, "row.index")
      const clipboardText = Object.values(cellsByRow)
        .map((cells) => cells.map((cell) => cell.getClipboardValue()).join("\t"))
        .join("\n")

      navigator.clipboard.writeText(clipboardText)
    }
  },

  createCell: <TData extends RowData>(cell: Cell<TData, unknown>, column: Column<TData>) => {
    cell.getClipboardValue = () => {
      const { toClipboardFn } = column.columnDef
      return toClipboardFn ? toClipboardFn(cell) : String(cell.renderValue() ?? "")
    }
  },
}
