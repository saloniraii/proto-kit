import React, { useCallback } from "react"
import {
  ActionType,
  Column,
  ColumnInstance,
  ColumnWithLooseAccessor,
  Hooks,
  TableInstance,
  TableState,
  actions,
  ensurePluginOrder,
  useGetLatest,
} from "react-table"
import { Checkbox } from "shared/form_fields/checkbox/Checkbox"
import { Cell } from "../components/cell/Cell"
import { ColumnHeader } from "../components/header/ColumnHeader"
import styles from "./useRowSelectColumn.module.scss"

actions.toggleRowsSelected = "toggleRowsSelected"

const ROW_SELECT_COLUMN_ID = "row_select_column"
const ROW_SELECT_COLUMN: ColumnWithLooseAccessor<any> & { id: string } = {
  align: "center",
  Cell: (props) => <Cell.RowCheckbox className={styles.cell} {...props} />,
  disableContextMenu: true,
  disableEditing: true,
  disableFilters: true,
  disableFreeze: true,
  disableGlobalFilter: true,
  disableGroupBy: true,
  disableHiding: true,
  disableResizing: true,
  disableSortBy: true,
  enableRowSelection: true,
  Header: (props) => (
    <ColumnHeader {...props}>
      <Checkbox {...props.getToggleAllRowsSelectedProps()} />
    </ColumnHeader>
  ),
  id: ROW_SELECT_COLUMN_ID,
  pinned: true,
  width: 50,
}

export const useRowSelectColumn = <D extends object>(hooks: Hooks<D>) => {
  hooks.visibleColumns.push(visibleColumns)
  hooks.useInstance.push(useInstance)
  hooks.stateReducers.push(reducer)
}

useRowSelectColumn.pluginName = "useRowSelectColumn"

const visibleColumns = <D extends object>(allColumns: ColumnInstance<D>[]): Array<Column<D>> => {
  if (allColumns.some((column) => column.id === "row_select_column")) {
    // an index column was already provided
    return allColumns
  }

  return [ROW_SELECT_COLUMN, ...allColumns]
}

function useInstance<D extends object>(instance: TableInstance<D>) {
  ensurePluginOrder(instance.plugins, ["useRowSelect"], "useRowSelectColumn")

  const getInstance = useGetLatest(instance)

  const toggleRowsSelected = useCallback(
    (value) => getInstance().dispatch({ type: actions.toggleRowsSelected, value }),
    [getInstance],
  )

  Object.assign(instance, { toggleRowsSelected })
}

function reducer<D extends object>(
  state: TableState<D>,
  action: ActionType,
  _previousState?: TableState<D>,
): TableState<D> {
  switch (action.type) {
    case actions.toggleRowsSelected: {
      const newSelectedRowIds: Record<string, boolean> = { ..._previousState?.selectedRowIds }
      action.value.incomingRowIds.forEach((id: string) => (newSelectedRowIds[id] = true))
      return {
        ...state,
        selectedRowIds: newSelectedRowIds,
      }
    }
    default:
      return state
  }
}
