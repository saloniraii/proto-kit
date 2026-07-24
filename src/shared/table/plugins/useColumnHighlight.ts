import React, { HTMLAttributes } from "react"
import { has } from "lodash"
import {
  actions,
  ActionType,
  ColumnInstance,
  Hooks,
  IdType,
  makePropGetter,
  Meta,
  TableInstance,
  TableKeyedProps,
  TableState,
  useGetLatest,
} from "react-table"

type HighlightProps = HTMLAttributes<HTMLElement>

export type HighlightOptions = boolean | HighlightProps

export interface UseColumnHighlightInstanceProps<D extends object> {
  highlightedFlatColumns: ColumnInstance<D>[]
  resetHighlightedColumns: () => void
  setHighlightedColumns: (value: Record<IdType<D>, HighlightOptions>) => void
  toggleColumnHighlighted: (columnId: IdType<D>, value?: HighlightOptions) => void
}

export interface UseColumnHighlightState<D extends object> {
  highlightedColumns: Partial<Record<IdType<D>, HighlightOptions>>
}

export type UseColumHighlightColumnOptions = Partial<{
  disableHighlight: boolean
}>

export interface UseColumnHighlightColumnProps {
  canHighlight: boolean
  getHighlightedProps: (props?: Partial<{}>) => {}
  isHighlighted: boolean
  toggleHighlighted: (value?: HighlightOptions) => void
}

// Actions
actions.resetHighlightedColumns = "resetHighlightedColumns"
actions.setHighlightedColumns = "setHighlightedColumns"
actions.toggleColumnHighlighted = "toggleColumnHighlighted"

export const useColumnHighlight = <D extends object>(hooks: Hooks<D>) => {
  hooks.getHighlightedProps = [defaultHighlightedProps]
  hooks.stateReducers.push(reducer)
  hooks.useInstance.push(useInstance)
}

useColumnHighlight.pluginName = "useColumnHighlight"

const defaultHighlightedProps = <D extends object>(
  props: Partial<TableKeyedProps>,
  { column, options }: Meta<D, { column: ColumnInstance<D>; options?: HighlightOptions }>,
) => {
  const { style, ...restProps }: HighlightProps = typeof options === "object" ? options : {}
  return column.isHighlighted
    ? [props, { ...restProps, style: { pointerEvents: "none", ...style } }]
    : props
}

function reducer<D extends object>(
  state: TableState<D>,
  action: ActionType,
  _previousState?: TableState<D>,
  instance?: TableInstance<D>,
): TableState<D> {
  switch (action.type) {
    case actions.init:
    case actions.resetHighlightedColumns:
      return {
        ...state,
        highlightedColumns: instance?.initialState.highlightedColumns || {},
      }
    case actions.setHighlightedColumns:
      return {
        ...state,
        highlightedColumns: action.value,
      }
    case actions.toggleColumnHighlighted: {
      const columnId: IdType<D> = action.columnId
      const newHighlightedColumns = { ...state.highlightedColumns }
      const isHighlighted = has(newHighlightedColumns, columnId)
      const shouldExist = action.value ?? !isHighlighted

      if (!shouldExist) {
        delete newHighlightedColumns[columnId]
      } else {
        newHighlightedColumns[columnId] = action.value
      }

      return {
        ...state,
        highlightedColumns: newHighlightedColumns,
      }
    }
    default:
      return state
  }
}

function useInstance<D extends object>(instance: TableInstance<D>) {
  const {
    dispatch,
    flatHeaders,
    getHooks,
    state: { highlightedColumns },
  } = instance

  const getInstance = useGetLatest(instance)

  const setHighlightedColumns = React.useCallback(
    (value: Record<IdType<D>, HighlightOptions>) => {
      dispatch({ type: actions.setHighlightedColumns, value })
    },
    [dispatch],
  )

  const resetHighlightedColumns = React.useCallback(() => {
    dispatch({ type: actions.resetHighlightedColumns })
  }, [dispatch])

  const toggleColumnHighlighted = React.useCallback(
    (columnId: IdType<D>, value?: boolean | HighlightOptions) => {
      dispatch({ type: actions.toggleColumnHighlighted, columnId, value })
    },
    [dispatch],
  )

  const highlightedFlatColumns: ColumnInstance<D>[] = []

  flatHeaders.forEach((column) => {
    column.canHighlight = column.disableHighlight !== true

    if (column.canHighlight) {
      column.isHighlighted = has(highlightedColumns, column.id)
      column.toggleHighlighted = (value) => toggleColumnHighlighted(column.id, value)
    }

    if (column.isHighlighted) {
      highlightedFlatColumns.push(column)
    }

    column.getHighlightedProps = makePropGetter(getHooks().getHighlightedProps, {
      instance: getInstance(),
      column,
      options: highlightedColumns[column.id],
    })
  })

  Object.assign(instance, {
    highlightedFlatColumns,
    resetHighlightedColumns,
    setHighlightedColumns,
    toggleColumnHighlighted,
  })
}
