import { useCallback, useEffect } from "react"
import { get, isEmpty } from "lodash"
import {
  actions,
  ActionType,
  Cell,
  Hooks,
  IdType,
  ReducerTableState,
  Row,
  TableInstance,
  TableState,
  useGetLatest,
} from "react-table"
import { Schema } from "yup"
import {
  getRowHasValidationErrors,
  getValidationMessages,
  hasCellValidationErrors,
} from "./cellValidationHelpers"

export type Validator = Schema<any>

export type UseCellValidationColumnOptions = Partial<{
  validators: Validator[]
}>

export interface UseCellValidationColumnProps<D extends object> {
  validate: (value: any, cell: Cell<D>, rowId: ID, colId: ID) => boolean
}

export interface UseCellValidationCellProps {
  validationMessages: string[]
}

export interface UseCellValidationRowProps {
  hasValidationErrors: boolean
}

export interface UseCellValidationState<D extends object = {}> {
  cellValidation: Record<string, Partial<D>>
}

export interface UseCellValidationInstanceProps<D extends object = {}> {
  clearAllErrors: () => void
  hasCellValidationErrors: boolean
  setCellValidationErrors: (rowId: string, columnId: IdType<D>, messages: string[]) => void
}

export const useCellValidation = <D extends object>(hooks: Hooks<D>) => {
  hooks.stateReducers.push(reducer)
  hooks.prepareRow.push(prepareRow)
  hooks.useInstance.push(useInstance)
}

useCellValidation.pluginName = "useCellValidation"

actions.cellValidationSetMessages = "cellValidationSetMessages"
actions.cellValidationClearMessages = "cellValidationClearMessages"
actions.cellValidationClearAllMessages = "cellValidationClearAllMessages"

function reducer<D extends object>(state: TableState<D>, action: ActionType): ReducerTableState<D> {
  switch (action.type) {
    case actions.cellValidationSetMessages:
      return {
        ...state,
        cellValidation: {
          ...state.cellValidation,
          [action.rowId]: {
            ...state.cellValidation?.[action.rowId],
            [action.colId]: action.messages,
          },
        },
      }
    case actions.cellValidationClearMessages: {
      const rowValidation = { ...state.cellValidation[action.rowId] }
      delete rowValidation[action.colId as keyof D]
      const cellValidation: Record<string, Partial<D>> = {
        ...state.cellValidation,
        [action.rowId]: rowValidation,
      }
      if (isEmpty(rowValidation)) {
        delete cellValidation[action.rowId]
      }
      return {
        ...state,
        cellValidation,
      }
    }
    case actions.cellValidationClearAllMessages:
      return {
        ...state,
        cellValidation: {},
      }
    default:
      return state
  }
}

function useInstance<D extends object>(instance: TableInstance<D>) {
  const {
    dispatch,
    allColumns,
    rows,
    state: { dirtyCells, cellValidation },
  } = instance

  const getLatestInstance = useGetLatest(instance)

  useEffect(() => {
    const instance = getLatestInstance()
    dispatch({ type: actions.cellValidationClearAllMessages })

    Object.keys(dirtyCells).forEach((rowId: string) => {
      Object.entries(dirtyCells[rowId]).forEach(([colId, value]) => {
        const cell = instance.rowsById[rowId]?.cells.find((cell) => {
          return cell.column?.id === colId
        })
        cell?.column.validate?.(value, cell, rowId, colId)
      })
    })
  }, [dirtyCells, dispatch, getLatestInstance])

  allColumns.forEach((column) => {
    column.validate = (value: any, cell: Cell<D>, rowId: ID, colId: ID) => {
      const messages = getValidationMessages(column.validators, value, cell, rows, rowId)
      if (messages.length) {
        dispatch({
          type: actions.cellValidationSetMessages,
          colId,
          rowId,
          messages,
        })
        return false
      }
      dispatch({
        type: actions.cellValidationClearMessages,
        colId,
        rowId,
      })
      return true
    }
  })

  const clearAllErrors = useCallback(() => {
    dispatch({ type: actions.cellValidationClearAllMessages })
  }, [dispatch])

  const setCellValidationErrors = useCallback(
    (rowId: string, colId: IdType<D>, messages: string[]) => {
      dispatch({ type: actions.cellValidationSetMessages, colId, rowId, messages })
    },
    [dispatch],
  )

  Object.assign(instance, {
    clearAllErrors,
    hasCellValidationErrors: hasCellValidationErrors(cellValidation),
    setCellValidationErrors,
  })
}

const prepareRow = <D extends object>(
  row: Row<D>,
  { instance }: { instance: TableInstance<D> },
) => {
  const {
    state: { cellValidation },
  } = instance

  row.hasValidationErrors = getRowHasValidationErrors(cellValidation, row.id)

  row.cells.forEach((cell) => {
    cell.validationMessages = get(cellValidation, [cell.row.id, cell.column.id], [])
  })
}
