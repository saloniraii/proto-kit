import { Column, defaultColumnSizing, RowData, Table, TableFeature } from "@tanstack/react-table"
import { sumBy } from "lodash"
import { ColumnFlexSizingTableState } from "./types"

export const ColumnFlexSizing: TableFeature = {
  getInitialState: (state): ColumnFlexSizingTableState => {
    return {
      columnFlexSizing: {},
      ...state,
    }
  },

  createColumn: <TData extends RowData, TValue>(
    column: Column<TData, TValue>,
    table: Table<TData>,
  ) => {
    // override the default getSize method to apply flex sizing
    column.getSize = () => {
      const tableState = table.getState()
      const columnSize = tableState.columnSizing[column.id]
      const flexSize = column.columnDef.flex ? tableState.columnFlexSizing[column.id] ?? 0 : null

      return Math.min(
        Math.max(
          column.columnDef.minSize ?? defaultColumnSizing.minSize,
          columnSize ?? flexSize ?? column.columnDef.size ?? defaultColumnSizing.size,
        ),
        column.columnDef.maxSize ?? defaultColumnSizing.maxSize,
      )
    }
  },

  createTable: <TData extends RowData>(table: Table<TData>) => {
    table.updateFlexSizing = () => {
      const scrollElement = table.options.getScrollElement()
      const tableElement = table.tableRef?.current

      if (!tableElement) return

      const [flexColumns, nonFlexColumns] = table
        .getVisibleLeafColumns()
        .reduce<[Column<TData>[], Column<TData>[]]>(
          ([flex, nonFlex], column) => {
            // only include flex columns that haven't been resized
            if (column.columnDef.flex && !table.getState().columnSizing[column.id]) {
              flex.push(column)
            } else {
              nonFlex.push(column)
            }
            return [flex, nonFlex]
          },
          [[], []],
        )

      const totalFlex = sumBy(flexColumns, (column) => column.columnDef.flex ?? 1)
      const nonFlexSize = sumBy(nonFlexColumns, (column) => column.getSize())

      if (!totalFlex) return

      // make scrollbar always visible when flex sizing is applied to avoid horizontal overflow,
      // for example, if data is loaded asynchronously
      if (scrollElement) scrollElement.style.overflowY = "scroll"

      const containerWidth = scrollElement?.clientWidth ?? tableElement.clientWidth

      const availableSize =
        containerWidth -
        table.options.indexColumnSize -
        table.options.rowCheckboxColumnSize -
        nonFlexSize

      if (!totalFlex) return {}

      let remainingSize = Math.max(availableSize, 0)
      const totalMinSize = sumBy(
        flexColumns,
        (column) => column.columnDef.minSize ?? defaultColumnSizing.minSize,
      )
      const distributableSize = Math.max(remainingSize - totalMinSize, 0)

      const columnFlexSizing = flexColumns.reduce<Record<string, number>>((result, column) => {
        const { flex = 1, minSize = defaultColumnSizing.minSize } = column.columnDef
        const flexGrow = flex / totalFlex
        // ensure it doesn't exceed remaining space when rounding
        const extraSize = Math.min(
          Math.round(distributableSize * flexGrow),
          remainingSize - minSize,
        )
        const nextSize = minSize + Math.max(extraSize, 0)
        remainingSize -= nextSize

        return { ...result, [column.id]: nextSize }
      }, {})

      table.setState((state) => ({ ...state, columnFlexSizing }))
    }
  },
}
