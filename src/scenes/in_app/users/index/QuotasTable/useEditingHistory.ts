/* eslint-disable camelcase */
import { cloneDeep } from "lodash"
import {
  actions,
  ActionType,
  Cell,
  CellValue,
  ensurePluginOrder,
  Hooks,
  ReducerTableState,
  TableState,
  TableInstance,
} from "react-table"

/*
This hook uses a reducer to track events, past and future. Events holds the data needed to restore values
Events are created in edit mode when:
  - Cell's value is edited
	- Paste
	- Cut (To be implemented)
	- Dragging (To be implemented)
*/

interface createHistoryEventParams<D extends object> {
  cell: Cell<D>
  newValue: CellValue
  previousValue: CellValue
  rowId: ID
}

export function createHistoryEvent<D extends object>({
  rowId,
  cell,
  previousValue,
  newValue,
}: createHistoryEventParams<D>): CellEventHistory<D> {
  return {
    rowId,
    cell,
    previousValue,
    newValue,
  }
}

export interface UseEditingHistoryState<D extends object> {
  historyFuture: CellsHistoryEvent<D>[]
  historyPast: CellsHistoryEvent<D>[]
}

export const useEditingHistory = <D extends object>(hooks: Hooks<D>) => {
  hooks.stateReducers.push(reducer)
  hooks.useInstance.push(useInstance)
}

export interface CellEventHistory<D extends object> {
  cell: Cell<D>
  newValue: CellValue
  previousValue: CellValue
  rowId: ID
}

export interface CellsHistoryEvent<D extends object> extends Array<CellEventHistory<D>> {}

// restoring a past/future event
const restore = <D extends object>(
  // one event with a list of cells
  historyToRestore: CellsHistoryEvent<D>,
  // current value of dirtyCells
  dirtyCells: Record<ID, Partial<D>>,
  isRedo: boolean,
) => {
  const newDirtyCells = cloneDeep(dirtyCells)

  // !FIX: Why are IDs unencoded
  // loop over cells changed in the event and restore value
  historyToRestore.forEach((cellEvent) => {
    const { rowId, cell, previousValue, newValue } = cellEvent
    const dirtyRow = newDirtyCells[rowId]

    const columnId = `quotaCells.${cell.value.start_date}` as keyof D
    const restoredValue = isRedo ? newValue : previousValue

    cell.focus()
    if (newDirtyCells[rowId]) {
      newDirtyCells[rowId][columnId] = restoredValue
      return
    }

    dirtyRow[columnId] = restoredValue || ""

    newDirtyCells[rowId] = dirtyRow
  })

  return newDirtyCells
}

useEditingHistory.pluginName = "useEditingHistory"

actions.editingHistoryUndo = "editingHistoryUndo"
actions.editingHistoryRedo = "editingHistoryRedo"
actions.editingHistoryAdd = "editingHistoryAdd"
actions.editingHistoryClear = "editingHistoryClear"

export function reducer<D extends object>(
  state: TableState<D>,
  action: ActionType,
): ReducerTableState<D> {
  switch (action.type) {
    case actions.init:
      return {
        ...state,
        historyPast: [],
        historyFuture: [],
      }
    case actions.editingHistoryAdd: {
      const newPast = [...state.historyPast, action.event]

      return {
        ...state,
        historyPast: newPast,
        // There should never be a future when you are adding a new event
        // If you undo and make a new change, whatever future existed is erased
        // Setting this to a blank array will wipe whatever future events have accumulated from undos
        historyFuture: [],
      }
    }
    case actions.editingHistoryUndo: {
      if (!state.historyPast.length) return state

      // Take the last event from the past and add it to the future
      const newPast = [...state.historyPast]
      const lastPastEvent = newPast.pop()
      const newFuture = [...state.historyFuture]
      let newDirtyCells = state.dirtyCells

      if (lastPastEvent) {
        newFuture.push(lastPastEvent)
        newDirtyCells = restore(lastPastEvent, state.dirtyCells, false)
      }

      return {
        ...state,
        dirtyCells: newDirtyCells,
        historyPast: newPast,
        historyFuture: newFuture,
      }
    }
    case actions.editingHistoryRedo: {
      if (!state.historyFuture.length) return state

      // Take the last event from the future and add it to the past

      const newFuture = [...state.historyFuture]
      const lastFutureEvent = newFuture.pop()
      const newPast = [...state.historyPast]
      let newDirtyCells = state.dirtyCells

      if (lastFutureEvent) {
        newPast.push(lastFutureEvent)
        newDirtyCells = restore(lastFutureEvent, state.dirtyCells, true)
      }

      return {
        ...state,
        dirtyCells: newDirtyCells,
        historyPast: newPast,
        historyFuture: newFuture,
      }
    }
    case actions.editingHistoryClear:
      return {
        ...state,
        historyPast: [],
        historyFuture: [],
      }
    default:
      return state
  }
}

function useInstance<D extends object>(instance: TableInstance<D>) {
  ensurePluginOrder(instance.plugins, ["useCellEditing"], "useEditingHistory")

  Object.assign(instance, {})
}
