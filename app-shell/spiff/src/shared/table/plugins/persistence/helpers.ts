import { IdType } from "react-table"
import { TableObjectColumnSettings } from "types"
import { PersistenceOptions } from "./useColumnPersistence"

export type PersistencePluginOptions = Partial<{
  disablePersistence: boolean
  nonPersistedColumns: Array<ID>
  persistenceOptions: PersistenceOptions
}>

type ColumnSettings = Omit<TableObjectColumnSettings, "tableObjectView">

export const getColumnOrderArrayFromSettings = (columnsSettings?: ColumnSettings[]) => {
  if (!columnsSettings) return

  return columnsSettings
    .slice()
    .sort((a, b) => {
      // Place null indexes last
      return (a.index ?? Infinity) - (b.index ?? Infinity)
    })
    .map((columnSettings) => columnSettings.columnId)
}

export const getColumnWidthsFromSettings = <D extends object>(
  columnsSettings: ColumnSettings[] = [],
): Record<IdType<D>, number> => {
  return columnsSettings
    .filter((columnSettings) => columnSettings.width)
    .reduce(
      (obj, columnSettings) => ({
        ...obj,
        [columnSettings.columnId]: columnSettings.width,
      }),
      {} as Record<IdType<D>, number>,
    )
}

export const getHiddenColumnsFromSettings = (columnsSettings?: ColumnSettings[]) => {
  if (!columnsSettings) return

  return columnsSettings
    .filter((columnSettings) => !columnSettings.visible)
    .map((columnSettings) => columnSettings.columnId)
}

export const getColumnsSettingsFromColumnOrderArray = (columnOrder: ID[]) =>
  columnOrder.map((columnId, index) => ({
    columnId,
    index,
  }))

export const getColumnsSettingsFromHiddenColumns = (hiddenColumns: ID[] = []) =>
  hiddenColumns.map((columnId) => ({
    columnId,
    visible: false,
  }))
