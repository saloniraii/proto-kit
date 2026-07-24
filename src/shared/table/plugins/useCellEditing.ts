import React, { KeyboardEvent } from "react"
import { mergeProps } from "@react-aria/utils"
import { cloneDeep, isEmpty, isEqual, isNil, merge } from "lodash"
import {
  actions,
  ActionType,
  Cell,
  ColumnInstance,
  Hooks,
  ReducerTableState,
  Row,
  TableCellProps,
  TableInstance,
  TableState,
  useGetLatest,
} from "react-table"
import { CheckBoxCell } from "../components/cell/CheckBoxCell"
import {
  getIsToggleKeyPress,
  toggleCheckboxCell,
  useTrackCheckboxCellTogglePress,
} from "../components/cell/CheckBoxCell.helpers"
import { ClipboardExtraValues } from "./clipboardHelpers"
import { Index, isKeyboardCommand, isTextKey } from "./selectionHelpers"

type RowId = string
type ColumnId = string

export interface UseCellEditingInstanceProps<D extends object = {}> {
  _handleBulkChange: (bulkChange: {
    cutChanges?: BulkChangeEvent["cutChanges"]
    dirtyCells: Record<RowId, Partial<D>>
    extraData?: ClipboardExtraValues
    extraRows?: BulkChangeEvent["extraRows"]
    fromSelection?: Index[]
    touchedCells?: Record<RowId, Partial<D>>
    type: BulkChangeEvent["type"]
  }) => Promise<void> | void
  cancelCellEditing: () => void
  clearCellEditingState: (rowId: RowId, columnId: ColumnId) => void
  clearEditingState: () => void
  fillEditingState: (
    dirtyCells: Record<RowId, Partial<D>>,
    touchedCells?: Record<RowId, Partial<D>>,
  ) => void
  onBulkChange?: UseCellEditingOptions<D>["onBulkChange"]
  onRowCreated?: UseCellEditingOptions<D>["onRowCreated"]
  setCellEditingId: (rowId: RowId, columnId: ColumnId) => void
}

export type CutChange = { fromIndex: Index; toIndex: Index }

export type BulkChangeEvent<D extends object = {}> = {
  changes: { columnId: ColumnId; rowId: RowId; value: unknown }[]
  cutChanges: CutChange[]
  extraData?: ClipboardExtraValues
  extraRows: Partial<D>[]
  fillEditingState: () => void
  fromSelection?: Index[]
  instance: TableInstance<D>
  touchedCells: { columnId: ColumnId; rowId: RowId; value: unknown }[]
  type: "AUTOFILL" | "ERASE" | "PASTE" | "PASTE_VALUE_ONLY" | "PASTE_FORMULA_ONLY"
}

export type UseCellEditingOptions<D extends object = {}> = Partial<{
  /** Disable editing for the entire table */
  disableEditing: boolean
  /** React to bulk edits like paste, autofill, and delete range */
  onBulkChange?: (event: BulkChangeEvent<D>) => void | Promise<void>
  /**
   * Handle extra rows created when pasting outside bounds of table
   * @deprecated Prefer `onBulkChange` instead
   */
  onRowCreated: (partialRows: Partial<D>[]) => void
}>

export type UseCellEditingColumnOptions<D extends object> = Partial<{
  /**
   * Array of keys that will get copied when filling is triggered on object values,
   * leaving the rest of the receiving object intact
   */
  customFill?: string[]
  /**
   * Disable editing for a column or cell. Pass a boolean to disable editing for every cell in this
   * column, or a function to evaluate each cell individually when the user initiates an edit.
   */
  disableEditing:
    | boolean
    | ((
        cell: Cell<D>,
        context: { column: ColumnInstance<D>; row: Row<D>; table: TableInstance<D> },
      ) => boolean)
  onChange?: (rowId: RowId, columnId: ColumnId, value: unknown) => any
}>

export interface UseCellEditingColumnProps<D extends object> {
  getCanEdit: (cell: Cell<D>) => boolean
}

type EditMode = null | "quick" | "normal"

export interface UseCellEditingState<D extends object = {}> {
  cellEditingId: string | null
  /**
   * Optional value that will seed the currently editing cell's draft state. If this is null then the
   * initial draft state will be the cell's current value. Set this to an empty string to begin edit
   * mode with a blank value.
   */
  cellEditingInitialValue: unknown | null
  /**
   * Store all the pending updates using the following structure:
   * @example
   * {
   *   [row.id]: {
   *     column1: "value",
   *     column2: 0
   *   }
   * }`
   */
  dirtyCells: Record<RowId, Partial<D>>
  /**
   * The mode of editing that is currently active. This is used to determine
   * how to respond to keyboard events.
   * - `null`    - No editing is active
   * - `"quick"` - Arrow presses will commit the edit and navigate away
   * - `"normal"`- Arrow presses will stay within the cell and not trigger navigation
   */
  editMode: EditMode
}

export interface UseCellEditingCellProps {
  editMode: EditMode
  id: string
  initialValue: unknown | null
  isDirty: boolean
  isEditing: boolean
  onCancelEditing: () => void
  onValueChange: (value: unknown) => void
  /** This cell's value before any edits */
  originalValue: unknown
  setEditMode: (editMode: EditMode) => void
}

actions.cellEditingClearAll = "cellEditingClearAll"
actions.cellEditingClear = "cellEditingClear"
actions.cellEditingStart = "cellEditingStart"
actions.cellEditingEnd = "cellEditingEnd"
actions.cellEditingCancel = "cellEditingCancel"
actions.cellEditingFill = "cellEditingFill"

export const useCellEditing = <D extends object>(hooks: Hooks<D>) => {
  hooks.getCellProps.push(getCellProps)
  hooks.stateReducers.push(reducer)
  hooks.prepareRow.push(prepareRow)
  hooks.useInstance.push(useInstance)
}

useCellEditing.pluginName = "useCellEditing"

const getCellProps = <D extends object>(
  props: Partial<TableCellProps<D>>,
  { cell, instance }: { cell: Cell<D>; instance: TableInstance<D> },
): Record<string, unknown> => {
  const {
    dispatch,
    state: { cellEditingId },
  } = instance

  const isCheckboxCellColumn = cell.column.Cell === CheckBoxCell

  const start = (editMode: Exclude<EditMode, null>, initialValue?: string) =>
    !isCheckboxCellColumn &&
    dispatch({ type: actions.cellEditingStart, editMode, id: cell.id, initialValue })

  return mergeProps(props, {
    onDoubleClick: () => {
      cell.column.getCanEdit(cell) && start("normal")
    },
    onKeyDown: (e: KeyboardEvent) => {
      if (isCheckboxCellColumn && getIsToggleKeyPress(e.key)) {
        toggleCheckboxCell(e)
        return
      }

      if (cell.column.getCanEdit(cell) && cellEditingId !== cell.id) {
        if (e.key === "Enter") {
          e.preventDefault()
          start("normal")
        } else if (isKeyboardCommand(e) && e.key === "z") {
          e.preventDefault()
          actions.editingHistoryUndo && dispatch({ type: actions.editingHistoryUndo })
        } else if (isKeyboardCommand(e) && e.key === "y") {
          e.preventDefault()
          actions.editingHistoryRedo && dispatch({ type: actions.editingHistoryRedo })
        } else if (isTextKey(e.key) && !e.ctrlKey && !e.metaKey) {
          start("quick", "")
        }
      }
    },
    "data-can-edit": cell.column.getCanEdit(cell),
    "data-editing": cellEditingId === cell.id,
    // If we're editing the this cell, the outer div should not be focusable, only the internal field
    tabIndex: cellEditingId === cell.id ? -1 : 0,
  })
}

function reducer<D extends object>(state: TableState<D>, action: ActionType): ReducerTableState<D> {
  switch (action.type) {
    case actions.init:
      return {
        ...state,
        cellEditingId: state.cellEditingId ?? null,
        cellEditingInitialValue: state.cellEditingInitialValue ?? null,
        dirtyCells: state.dirtyCells ?? {},
        editMode: state.editMode ?? null,
      }
    case actions.cellEditingClearAll:
      return {
        ...state,
        cellEditingId: null,
        cellEditingInitialValue: null,
        dirtyCells: {},
        editMode: null,
      }
    case actions.cellEditingClear: {
      const rowValues = {
        ...state.dirtyCells[action.rowId],
      }
      delete rowValues[action.columnId as keyof D]
      const dirtyCells: Record<RowId, Partial<D>> = {
        ...state.dirtyCells,
        [action.rowId]: rowValues,
      }

      if (isEmpty(rowValues)) {
        delete dirtyCells[action.rowId]
      }

      return {
        ...state,
        cellEditingInitialValue: null,
        dirtyCells,
        editMode: null,
      }
    }
    case actions.cellEditingStart:
      return {
        ...state,
        cellEditingInitialValue: action.initialValue ?? null,
        cellEditingId: action.id,
        editMode: action.editMode,
      }
    case actions.cellEditingEnd:
      return {
        ...state,
        cellEditingId: null,
        cellEditingInitialValue: null,
        dirtyCells: {
          ...state.dirtyCells,
          [action.row.id]: {
            ...state.dirtyCells[action.row.id],
            [action.cell.column.id]: action.value,
          },
        },
        editMode: null,
      }
    case actions.cellEditingCancel:
      return {
        ...state,
        cellEditingId: null,
        cellEditingInitialValue: null,
        editMode: null,
      }
    case actions.cellEditingFill: {
      const newDirtyCells = merge(state.dirtyCells, action.dirtyCells)
      const copyOfDirtyCells = cloneDeep(newDirtyCells)
      const touchedCells: Record<string, Partial<D>> = action.touchedCells

      Object.entries(touchedCells).forEach(([rowId, row]) => {
        Object.keys(row).forEach((columnId) => {
          if (copyOfDirtyCells?.[rowId]?.[columnId as ColumnId]) {
            delete copyOfDirtyCells[rowId][columnId as ColumnId]
          }
        })
      })

      return {
        ...state,
        cellEditingInitialValue: null,
        dirtyCells: copyOfDirtyCells,
        editMode: null,
      }
    }
    default:
      return state
  }
}

const prepareRow = <D extends object>(
  row: Row<D>,
  { instance }: { instance: TableInstance<D> },
) => {
  const { dispatch, getState } = instance
  const { cellEditingId, cellEditingInitialValue, dirtyCells, editMode } = getState()

  row.cells.forEach((cell) => {
    cell.isEditing = cellEditingId === cell.id
    cell.editMode = cell.isEditing ? editMode : null

    const overwrite = dirtyCells[row.id]?.[cell.column.id as keyof D]
    cell.isDirty = overwrite !== undefined

    const value = getAccessorValue(cell, instance)
    cell.originalValue = value

    if (overwrite !== undefined) {
      row.values[cell.column.id] = overwrite
      cell.value = overwrite
    } else if (value !== cell.value) {
      row.values[cell.column.id] = value
      cell.value = value
    }

    if (cell.isEditing) cell.initialValue = cellEditingInitialValue

    cell.onCancelEditing = () => dispatch({ type: actions.cellEditingCancel })

    cell.onValueChange = async (value: unknown) => {
      if (!cell.column.onChange) {
        const { originalValue } = cell
        const isOriginalValue =
          isEqual(value, originalValue) || (isNil(originalValue) && isNil(value))

        if (isOriginalValue) {
          dispatch({ type: actions.cellEditingClear, rowId: row.id, columnId: cell.column.id })
          dispatch({ type: actions.cellEditingCancel })
          return
        }
      }

      dispatch({ type: actions.cellEditingEnd, row, cell, value })

      if (actions.editingHistoryAdd) {
        dispatch({
          type: actions.editingHistoryAdd,
          event: [
            {
              rowId: row.id,
              cell,
              previousValue: cell.value,
              newValue: value,
            },
          ],
        })
      }

      // controlled cell
      if (cell.column.onChange) {
        dispatch({ type: actions.cellEditingCancel })

        const isValid = cell.column.validate?.(value, cell, row.id, cell.column.id) ?? true
        if (!isValid) return

        try {
          await cell.column.onChange(row.id, cell.column.id, value)

          dispatch({ type: actions.cellEditingClear, rowId: row.id, columnId: cell.column.id })
        } catch (error) {
          if (typeof error !== "string") return
          instance.setCellValidationErrors?.(row.id, cell.column.id, [error])
        }
      }
    }

    cell.setEditMode = (editMode) =>
      dispatch({ type: actions.cellEditingStart, editMode, id: cell.id })
  })
}

function useInstance<D extends object>(instance: TableInstance<D>) {
  const { allColumns, disableEditing, dispatch, onBulkChange } = instance
  const getInstance = useGetLatest(instance)

  useTrackCheckboxCellTogglePress()

  React.useMemo(() => {
    allColumns.forEach((column) => {
      column.getCanEdit = (cell) => {
        const columnDisableEditing =
          typeof cell.column.disableEditing === "function"
            ? cell.column.disableEditing(cell, {
                column: cell.column,
                row: cell.row,
                table: getInstance(),
              })
            : cell.column.disableEditing
        return !disableEditing && !columnDisableEditing
      }
    })
  }, [allColumns, disableEditing, getInstance])

  const cancelCellEditing = React.useCallback(() => {
    dispatch({ type: actions.cellEditingCancel })
  }, [dispatch])

  const clearCellEditingState = React.useCallback(
    (rowId: string, columnId: string) => {
      dispatch({ type: actions.cellEditingClear, rowId, columnId })
    },
    [dispatch],
  )

  const clearEditingState = React.useCallback(() => {
    dispatch({ type: actions.cellEditingClearAll })
    actions.editingHistoryClear && dispatch({ type: actions.editingHistoryClear })
  }, [dispatch])

  const fillEditingState = React.useCallback(
    async (
      dirtyCells: Record<RowId, Partial<D>>,
      touchedCells: Record<string, Partial<D>> = {},
    ) => {
      dispatch({ type: actions.cellEditingFill, dirtyCells, touchedCells })
    },
    [dispatch],
  )

  const setCellEditingId = React.useCallback(
    (rowId: string, columnId: string) => {
      dispatch({ type: actions.cellEditingStart, id: `${rowId}@${columnId}`, editMode: "normal" })
    },
    [dispatch],
  )

  const _handleBulkChange: UseCellEditingInstanceProps["_handleBulkChange"] = React.useCallback(
    async ({
      cutChanges = [],
      dirtyCells,
      extraRows = [],
      extraData,
      fromSelection,
      touchedCells = {},
      type,
    }) => {
      const instance = getInstance()

      if (!onBulkChange) {
        fillEditingState(dirtyCells, touchedCells)
        return
      }

      const mapChanges = (obj: Record<string, Partial<D>>) =>
        Object.entries(obj).flatMap(([rowId, row]) =>
          Object.entries(row).map(([columnId, value]) => ({ rowId, columnId, value })),
        )
      const changes = mapChanges(dirtyCells)

      try {
        return onBulkChange({
          changes,
          cutChanges,
          extraRows,
          extraData,
          fillEditingState: () => fillEditingState(dirtyCells, touchedCells),
          fromSelection,
          instance,
          touchedCells: mapChanges(touchedCells),
          type,
        })
      } catch (error) {
        if (typeof error !== "string") return
        console.error("Unhandled server side error for bulk change event", error, changes)
        // TODO: instance.setCellValidationErrors?.(row.id, cell.column.id, [error])
      }
    },
    [fillEditingState, getInstance, onBulkChange],
  )

  Object.assign(instance, {
    cancelCellEditing,
    clearCellEditingState,
    clearEditingState,
    fillEditingState,
    setCellEditingId,
    _handleBulkChange,
  })
}

const getAccessorValue = <D extends object>(cell: Cell<D>, instance: TableInstance<D>) => {
  const { column, row } = cell
  const data = instance.flatRows.map((row) => row.original)

  return column.accessor
    ? column.accessor(row.original, row.index, {
        subRows: row.subRows.map((row) => row.original),
        depth: row.depth,
        data,
      })
    : row.values[column.id]
}
