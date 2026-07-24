import React from "react"
import { findLastIndex } from "lodash"
import {
  actions,
  ActionType,
  Cell,
  ColumnInstance,
  ensurePluginOrder,
  Hooks,
  IdType,
  Meta,
  TableCellProps,
  TableInstance,
  TableKeyedProps,
  TableState,
} from "react-table"

export type UseColumnFreezeOptions = Partial<{
  disableColumnFreeze: boolean
}>

export interface UseColumnFreezeInstanceProps<D extends object> {
  setColumnFreeze: (columnId: IdType<D> | null) => void
}

export interface UseColumnFreezeState<D extends object> {
  columnFreeze: IdType<D> | null
}

export type UseColumnFreezeColumnOptions = Partial<{
  disableFreeze: boolean
  pinned: boolean
}>

export interface UseColumnFreezeColumnProps {
  canFreeze: boolean
  freeze: () => void
  isFrozen: boolean
  isLastFrozen: boolean
  isPinned: boolean
  unfreeze: () => void
}

// Actions
actions.setColumnFreeze = "setColumnFreeze"

export const useColumnFreeze = <D extends object, V>(hooks: Hooks<D>) => {
  hooks.getHeaderProps.push(getFreezeProps)
  hooks.getFooterProps.push(getFreezeProps)
  hooks.getCellProps.push((props: TableCellProps<D>, meta: Meta<D, { cell: Cell<D, V> }>) =>
    getFreezeProps(props, { column: meta.cell.column }),
  )
  hooks.getTableProps.push(getTableProps)
  hooks.stateReducers.push(reducer)
  hooks.useInstance.push(useInstance)
}

useColumnFreeze.pluginName = "useColumnFreeze"

const isColumnFrozen = <D extends object>(column?: ColumnInstance<D>): boolean => {
  return column ? column.isFrozen || isColumnFrozen(column.parent) : false
}

const getFreezeProps = <D extends object>(
  props: Partial<TableKeyedProps>,
  { column }: { column: ColumnInstance<D> },
): Array<{ [key: string]: any }> => {
  if (!isColumnFrozen(column)) return [props]

  return [
    props,
    {
      "data-is-frozen": true,
      "data-is-last-frozen": column.isLastFrozen,
      style: {
        left: `${column.totalLeft}px`,
        position: "sticky",
      },
    },
  ]
}

const getTableProps = <D extends object>(
  props: Partial<TableKeyedProps>,
  { instance }: Meta<D>,
): Array<{ [key: string]: any }> => {
  const frozenColumnsWidth = instance.visibleColumns
    .filter((column) => column.isFrozen)
    .reduce((sum, column) => sum + column.totalWidth, 0)
  return [
    props,
    {
      style: {
        scrollPaddingLeft: frozenColumnsWidth,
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
    case actions.init:
      return {
        ...state,
        columnFreeze: instance?.initialState.columnFreeze || null,
      }
    case actions.setColumnFreeze:
      return {
        ...state,
        columnFreeze: action.value,
      }
    default:
      return state
  }
}

function useInstance<D extends object>(instance: TableInstance<D>) {
  const { allColumns, disableColumnFreeze, dispatch, plugins, state } = instance

  ensurePluginOrder(plugins, ["useResizeColumns"], "useColumnFreeze")

  const setColumnFreeze = React.useCallback(
    (columnId: IdType<D> | null) => {
      return dispatch({ type: actions.setColumnFreeze, value: columnId })
    },
    [dispatch],
  )

  const pinnedIndex = findLastIndex(allColumns, (column) => column.pinned === true)
  const freezeIndex =
    state.columnFreeze !== null
      ? allColumns.findIndex((column) => column.id === state.columnFreeze)
      : pinnedIndex

  allColumns.forEach((column, index) => {
    column.isFrozen = index <= freezeIndex
    column.isLastFrozen = index === freezeIndex
    column.isPinned = index <= pinnedIndex
    column.canFreeze =
      disableColumnFreeze !== true && column.disableFreeze !== true && !column.isPinned

    if (column.canFreeze) {
      column.unfreeze = () => setColumnFreeze(null)
      column.freeze = () => setColumnFreeze(column.id)
    }
  })

  Object.assign(instance, {
    setColumnFreeze,
  })
}
