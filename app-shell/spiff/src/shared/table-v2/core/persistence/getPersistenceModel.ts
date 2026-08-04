import { RowData, Table, functionalUpdate } from "@tanstack/react-table"
import { find, map } from "lodash"
import { TableObjectType } from "types"
import { getPreviousColumnsSettings, loadTableObjectViews } from "./loadTableObjectViews"
import { saveTableObjectViews } from "./saveTableObjectViews"
import { PersistenceModel } from "./types"

export const getPersistenceModel =
  <TData extends RowData>(tableObjectType: `${TableObjectType}`) =>
  (table: Table<TData>): PersistenceModel<TData> => {
    const tableObjectId = table.id
    const variables = { tableObjectId, tableObjectType }

    return {
      loadState: ({ onError, onLoad }) => {
        return loadTableObjectViews({ onError, onLoad, tableObjectId })
      },

      onColumnOrderChange: (updater) => {
        const prevColumnOrder = table.getState().columnOrder
        const columnOrder = functionalUpdate(updater, prevColumnOrder)

        const prevColumnsSettings = getPreviousColumnsSettings(tableObjectId)
        const columnsSettings = columnOrder
          .filter((columnId, index) => find(prevColumnsSettings, { index })?.columnId !== columnId)
          .map((columnId) => ({ columnId, index: columnOrder.indexOf(columnId) }))
        const columnIdsToDeleteSettings = map(prevColumnsSettings, "columnId").filter(
          (columnId) => !table.getColumn(columnId),
        )
        saveTableObjectViews({ ...variables, columnIdsToDeleteSettings, columnsSettings })
      },

      onColumnSizingChange: (updater) => {
        const prevColumnSizing = table.getState().columnSizing
        const columnSizing = functionalUpdate(updater, prevColumnSizing)
        const columnsSettings = Object.keys(columnSizing)
          .filter((columnId) => prevColumnSizing[columnId] !== columnSizing[columnId])
          .map((columnId) => ({
            columnId,
            width: columnSizing[columnId],
          }))
        saveTableObjectViews({ ...variables, columnsSettings })
      },

      onColumnVisibilityChange: (updater) => {
        const prevColumnVisibility = table.getState().columnVisibility
        const columnVisibility = functionalUpdate(updater, prevColumnVisibility)
        const columnIds = Object.keys({ ...prevColumnVisibility, ...columnVisibility })
        const columnsSettings = columnIds
          .filter((columnId) => prevColumnVisibility[columnId] !== columnVisibility[columnId])
          .map((columnId) => ({
            columnId,
            // columns not in the column visibility state are visible by default
            visible: columnVisibility[columnId] ?? true,
          }))
        saveTableObjectViews({ ...variables, columnsSettings })
      },
    }
  }
