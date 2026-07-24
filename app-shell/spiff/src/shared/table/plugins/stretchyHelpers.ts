import { clamp, sumBy } from "lodash"
import { ColumnInstance, TableState } from "react-table"

export const DEFAULT_MIN_WIDTH = 100
export const DEFAULT_WIDTH = 150
export const DEFAULT_MAX_WIDTH = Infinity

export const getOriginalWidth = (column: ColumnInstance<any>) =>
  Number(column.originalWidth ?? column.width ?? DEFAULT_WIDTH)

/** Calculate stretchy size of all columns */
export const getStretchyColumnModel = (
  /** Flat columns */
  columns: Array<ColumnInstance<any>>,
  availableWidth: number,
) => {
  // First nail down the sizes of any fixed width columns, and adjust available size
  const totalOriginalWidth = sumBy(columns, getOriginalWidth)
  const fixedWidthColumns = columns.filter((column) => column.disableResizing)
  const fixedWidth = sumBy(fixedWidthColumns, getOriginalWidth)
  const adjustedAvailableWidth = availableWidth - fixedWidth
  const adjustedTotalWidth = totalOriginalWidth - fixedWidth

  return columns.map((column) => {
    const { disableResizing } = column

    if (disableResizing) return { ...column, stretchyWidth: getOriginalWidth(column) }

    const originalWidth = getOriginalWidth(column)
    const fraction = originalWidth / adjustedTotalWidth
    const stretchyWidth = Math.floor(fraction * adjustedAvailableWidth)

    return { ...column, stretchyWidth }
  })
}

/** Extract column widths record from column instances */
export const getColumnWidths = <D extends object>(
  columns: ColumnInstance<D>[],
): TableState<D>["stretchyColumnResizing"]["columnWidths"] => {
  const initialColumnWidths: TableState<D>["stretchyColumnResizing"]["columnWidths"] = {}
  return columns.reduce(
    (
      columnWidths,
      { id, maxWidth = DEFAULT_MAX_WIDTH, minWidth = DEFAULT_MIN_WIDTH, stretchyWidth },
    ) => {
      columnWidths[id] = clamp(stretchyWidth, minWidth, maxWidth)
      return columnWidths
    },
    initialColumnWidths,
  )
}
