import { useCallback, useRef } from "react"
import { Hooks, IdType, TableInstance } from "react-table"
import { useColumnHiding } from "shared/table/plugins/useColumnHiding"

export const useWarnColumnHidingPluginMissing = <D extends object>(hooks: Hooks<D>) => {
  hooks.useInstance.push(useInstance)
}
useWarnColumnHidingPluginMissing.pluginName = "useWarnColumnHidingPluginMissing"

const useInstance = <D extends object>(instance: TableInstance<D>) => {
  const _setHiddenColumns = useRef<TableInstance<D>["setHiddenColumns"]>(instance.setHiddenColumns)
  const _toggleHideColumn = useRef<TableInstance<D>["toggleHideColumn"]>(instance.toggleHideColumn)
  const _toggleHideAllColumns = useRef<TableInstance<D>["toggleHideAllColumns"]>(
    instance.toggleHideAllColumns,
  )
  const isUseColumnHidingIncluded = instance.plugins.includes(useColumnHiding)

  const warnIfPluginMissing = useCallback(
    (fnName: string) => {
      if (!isUseColumnHidingIncluded) {
        console.warn(
          `⚠️ Warning! You're using ${fnName} in this table but the useColumnHiding plugin is missing. Consider using it to enable default column hiding functionality.`,
        )
      }
    },
    [isUseColumnHidingIncluded],
  )

  const setHiddenColumns = useCallback(
    (param: IdType<D>[] | ((oldHidden: Array<IdType<D>>) => Array<IdType<D>>)) => {
      warnIfPluginMissing("setHiddenColumns")
      _setHiddenColumns.current(param)
    },
    [warnIfPluginMissing],
  )

  const toggleHideColumn = useCallback(
    (columnId: IdType<D>, value?: boolean | undefined) => {
      warnIfPluginMissing("toggleHideColumn")
      _toggleHideColumn.current(columnId, value)
    },
    [warnIfPluginMissing],
  )

  const toggleHideAllColumns = useCallback(
    (value?: boolean | undefined) => {
      warnIfPluginMissing("toggleHideAllColumns")
      _toggleHideAllColumns.current(value)
    },
    [warnIfPluginMissing],
  )

  if (import.meta.env.DEV) {
    Object.assign(instance, {
      setHiddenColumns,
      toggleHideColumn,
      toggleHideAllColumns,
    })
  }
}
