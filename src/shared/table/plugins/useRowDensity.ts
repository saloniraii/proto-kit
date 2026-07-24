import React, { useLayoutEffect } from "react"
import {
  actions,
  ActionType,
  Hooks,
  Meta,
  TableInstance,
  TableKeyedProps,
  TableState,
} from "react-table"
import { useTableRef } from "../components/Table"

export interface UseRowDensityInstanceProps {
  setRowDensity: (density: Partial<UseRowDensityState>) => void
}

export interface UseRowDensityState {
  /** READONLY: measured in an effect */
  _actualFooterHeight?: number
  /** defaults to the rowHeight */
  headerHeight: number
  /** defaults to 16px */
  padding: number
  /** defaults to 44px */
  rowHeight: number
}

// Actions
actions.setRowDensity = "setRowDensity"
actions.setActualRowDensity = "setActualRowDensity"

export const defaultRowHeight = 44
export const defaultPadding = 16
export const defaultHeaderHeight = defaultRowHeight

export const useRowDensity = <D extends object>(hooks: Hooks<D>) => {
  hooks.getHeaderProps.push((props, meta) => getRowDensityProps(props, meta, "header"))
  hooks.getFooterProps.push((props, meta) => getRowDensityProps(props, meta, "footer"))
  hooks.getCellProps.push(getRowDensityProps)
  hooks.getTableProps.push(getTableProps)
  hooks.stateReducers.push(reducer)
  hooks.useInstance.push(useInstance)
}

useRowDensity.pluginName = "useRowDensity"

const getRowDensityProps = <D extends object>(
  props: Partial<TableKeyedProps>,
  { instance }: Meta<D>,
  type: "footer" | "header" | "row" = "row",
): Array<{ [key: string]: any }> => {
  const height =
    type !== "row"
      ? instance.state.headerHeight ?? instance.state.rowHeight
      : instance.state.rowHeight
  return [
    props,
    {
      style: {
        ...(type === "footer" // auto grow
          ? { height: "auto", minHeight: `${height}px` }
          : { height: `${height}px` }),
        padding: `0 ${instance.state.padding}px`,
      },
    },
  ]
}

const getTableProps = <D extends object>(
  props: Partial<TableKeyedProps>,
  { instance: { state } }: Meta<D>,
): Array<{ [key: string]: any }> => {
  return [
    props,
    {
      style: {
        scrollPaddingBottom: state.headerHeight ?? state.rowHeight,
        scrollPaddingTop: state._actualFooterHeight,
      },
    },
  ]
}

function reducer<D extends object>(
  state: TableState<D>,
  action: ActionType,
  _previousState?: TableState<D>,
  instance?: TableInstance<D>,
) {
  switch (action.type) {
    case actions.init: {
      return {
        ...state,
        headerHeight: instance?.initialState.headerHeight,
        padding: instance?.initialState.padding || defaultPadding,
        rowHeight: instance?.initialState.rowHeight || defaultRowHeight,
      }
    }
    case actions.setRowDensity:
      return {
        ...state,
        ...action.value,
      }
    case actions.setActualRowDensity:
      return {
        ...state,
        _actualFooterHeight: action.actualFooterHeight,
      }
    default:
      return state
  }
}

function useInstance<D extends object>(instance: TableInstance<D>) {
  const { dispatch, state } = instance

  const setRowDensity = React.useCallback(
    (density: Partial<UseRowDensityState>) => {
      return dispatch({ type: actions.setRowDensity, value: density })
    },
    [dispatch],
  )

  // Measure actual rendered height of header and footer to calculate scroll offset viewport
  const { headerHeight, rowHeight } = state
  const table = useTableRef()
  useLayoutEffect(() => {
    const firstFooter = table?.querySelector('[role="columnheader"]')
    const actualFooterHeight =
      firstFooter instanceof HTMLElement ? firstFooter.offsetHeight : headerHeight ?? rowHeight

    dispatch({ type: actions.setActualRowDensity, actualFooterHeight })
  }, [dispatch, headerHeight, rowHeight, table])

  Object.assign(instance, {
    setRowDensity,
  })
}
