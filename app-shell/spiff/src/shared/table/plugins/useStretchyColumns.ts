import { useCallback, useEffect } from "react"
import { isEmpty, sumBy } from "lodash"
import {
  ActionType,
  ColumnInstance,
  Hooks,
  TableInstance,
  TableState,
  actions,
  ensurePluginOrder,
} from "react-table"
import { throttleRaf } from "utilities/throttleRaf"
import { useGetLatest } from "utilities/useGetLatest"
import { getColumnWidths, getOriginalWidth, getStretchyColumnModel } from "./stretchyHelpers"

/**
 * Stretchy, fluid columns calculated with JS instead of CSS. This means column
 * sizes are predictable, which lets stretchy columns work for things like
 * column virtualization.
 *
 * A column definition's `width` property will behave like its minimum width. The
 * table will stretch the column if there's available space.
 */

export interface UseStretchyColumnsState {
  stretchyColumnResizing: {
    columnWidths: Record<string, number>
    /**
     * If the user has touched column resizing, DON'T do any automatic stretching
     * How does this interact with initialState/saved table prefs?
     */
    hasBeenManuallyResized: boolean
  }
}

export interface UseStretchyColumnsColumnInstanceProps<D extends object> {
  /** This is provided by the library by default, but it's not exposed in the interface until now */
  originalWidth?: ColumnInstance<D>["width"]
  /** Manually trigger a resize of stretchy columns */
  stretchColumns: () => void
  stretchyWidth: number
}

actions.autoStretchColumns = "autoStretchColumns"
/** This one is copied from useResizeColumns so we can react to manual resizes */
actions.columnDoneResizing = "columnDoneResizing"
actions.resetStretchyColumns = "resetStretchyColumns"

export const useStretchyColumns = <D extends object>(hooks: Hooks<D>) => {
  hooks.stateReducers.push(reducer)
  hooks.useInstanceBeforeDimensions.push(useInstanceBeforeDimensions)
  hooks.useInstance.push(useInstance)
}

useStretchyColumns.pluginName = "useStretchyColumns"

const reducer = <D extends object>(state: TableState<D>, action: ActionType) => {
  switch (action.type) {
    case actions.init:
      return {
        ...state,
        stretchyColumnResizing: {
          columnWidths: {},
          hasBeenManuallyResized: false,
        },
      }
    case actions.autoStretchColumns:
      return {
        ...state,
        stretchyColumnResizing: {
          ...state.stretchyColumnResizing,
          columnWidths: action.columnWidths,
        },
      }
    case actions.resetStretchyColumns: {
      if (isEmpty(state.stretchyColumnResizing.columnWidths)) return state

      return {
        ...state,
        stretchyColumnResizing: {
          columnWidths: {},
          hasBeenManuallyResized: false,
        },
      }
    }
    case actions.columnDoneResizing:
      return {
        ...state,
        stretchyColumnResizing: {
          ...state.stretchyColumnResizing,
          hasBeenManuallyResized: true,
        },
      }
    default:
      return state
  }
}

const useInstanceBeforeDimensions = <D extends object>(instance: TableInstance<D>) => {
  const { flatHeaders, state } = instance
  const { stretchyColumnResizing, columnResizing } = state

  flatHeaders.forEach((header) => {
    header.width =
      columnResizing?.columnWidths[header.id] ??
      stretchyColumnResizing.columnWidths[header.id] ??
      header.originalWidth ??
      header.width
  })
}

const useInstance = <D extends object>(instance: TableInstance<D>) => {
  const { plugins, tableRef, visibleColumns } = instance
  const getInstance = useGetLatest(instance)
  ensurePluginOrder(plugins, ["useResizeColumns"], "useStretchyColumns")

  const stretchColumns = useCallback(
    throttleRaf(() => {
      if (!tableRef) return

      const { dispatch } = getInstance()

      const totalOriginalWidth = sumBy(visibleColumns, getOriginalWidth)
      const availableWidth = tableRef.clientWidth

      const needsToStretch = totalOriginalWidth < availableWidth
      if (!needsToStretch) {
        return dispatch({ type: actions.resetStretchyColumns })
      }

      const columnsWithStretchy = getStretchyColumnModel(visibleColumns, availableWidth)
      const columnWidths = getColumnWidths(columnsWithStretchy)

      dispatch({ type: actions.autoStretchColumns, columnWidths })
    }),
    [getInstance, tableRef, visibleColumns],
  )

  useEffect(stretchColumns, [stretchColumns])

  instance.stretchColumns = stretchColumns

  useEffect(() => {
    if (!tableRef) return

    const observer = new ResizeObserver(stretchColumns)
    observer.observe(tableRef)

    return () => {
      observer.unobserve(tableRef)
    }
  }, [stretchColumns, tableRef])
}
