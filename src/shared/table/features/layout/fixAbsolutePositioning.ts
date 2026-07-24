import {
  PluginHook,
  useFlexLayout,
  useAbsoluteLayout,
  Hooks,
  ensurePluginOrder,
  TableInstance,
  Meta,
  TableKeyedProps,
  HeaderGroup,
} from "react-table"
import { useMountEffect } from "shared/hooks"

/**
 * Mutates the plugin array to replace `useFlexLayout` with `useAbsoluteLayout`.
 *
 * We rely on `useFlexLayout` to position our cells into rigid columns, but the way we're using it
 * is incompatible with column-based virtualization. This file contains function to automatically
 * correct this behavior.
 */
export function _fixAbsolutePositioningLayoutIssues<D extends object>(
  shouldVirtualizeColumns: boolean | undefined,
  plugins: PluginHook<D>[],
) {
  const flexLayoutPluginIndex = plugins.findIndex((plugin) => plugin === useFlexLayout)
  if (shouldVirtualizeColumns && flexLayoutPluginIndex !== -1) {
    plugins.splice(flexLayoutPluginIndex, 1, useAbsoluteLayout)
  }

  const isUsingAbsoluteLayoutPlugin = plugins.includes(useAbsoluteLayout)
  if (isUsingAbsoluteLayoutPlugin) {
    plugins.push(useAbsoluteHeaderLayout)
  }
}

export interface UseAbsoluteHeaderLayoutHeaderProps {
  frozenHeadersWidth: number | undefined
  nonFrozenHeadersWidth: number | undefined
}

/**
 * Some plugins add `position: relative` (e.g. useResizeColumns) to facilitate the positioning of
 * descendant elements. This plugin runs after those and ensures column headers are positioned correctly.
 */
const useAbsoluteHeaderLayout = <D extends object>(hooks: Hooks<D>) => {
  hooks.getHeaderProps.push({ style: { position: "absolute" } })
  /**
   * This line protests that `headerGroup` does not exist in the function's second argument object,
   * that we should use `column` instead, which agrees with the library's types. But at runtime we
   * can assert that `headerGroup` _does_ exist and `column` does _not_. This appears to be an error
   * in the library. I could not figure out the best way to fix the library type.
   * @ts-ignore */
  hooks.getHeaderGroupProps.push(getHeaderGroupProps)
  hooks.useInstance.push(useInstance)
}

useAbsoluteHeaderLayout.pluginName = "useAbsoluteHeaderLayout"

const getHeaderGroupProps = <D extends object>(
  props: Partial<TableKeyedProps>,
  { headerGroup }: Meta<D, { headerGroup: HeaderGroup<D> }>,
) => {
  const { frozenHeadersWidth, nonFrozenHeadersWidth } = headerGroup.headers.reduce(
    (acc, header) => {
      if (header.isPinned) acc.frozenHeadersWidth += header.totalWidth
      else acc.nonFrozenHeadersWidth += header.totalWidth
      return acc
    },
    { frozenHeadersWidth: 0, nonFrozenHeadersWidth: 0 },
  )

  return [props, { frozenHeadersWidth, nonFrozenHeadersWidth }]
}

const useInstance = <D extends object>(instance: TableInstance<D>) => {
  ensurePluginOrder(instance.plugins, ["useAbsoluteLayout"], "useAbsoluteHeaderLayout")

  useMountEffect(() => {
    if (import.meta.env.DEV)
      console.warn(
        `⚠️ Warning! You're using useFlexLayout in this table, which is incompatible with column-based virtualization. Consider using useAbsoluteLayout instead.`,
      )
  })
}
