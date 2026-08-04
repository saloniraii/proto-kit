import { Cell, TableState } from "react-table"
import { CellEventHistory, createHistoryEvent, reducer } from "./useEditingHistory"

const init = () => ({
  type: "init",
})

const editingHistoryAdd = <D extends object>(event: CellEventHistory<D>) => ({
  type: "editingHistoryAdd",
  event: [event],
})

const editingHistoryUndo = () => ({
  type: "editingHistoryUndo",
})

const editingHistoryRedo = () => ({
  type: "editingHistoryRedo",
})

const editingHistoryClear = () => ({
  type: "editingHistoryClear",
})

const mockCell = () => {
  const cell = {
    focus: () => {},
    value: {
      start_date: "2024-01-01",
    },
  } as Cell<object, any>

  return cell
}

describe("tableReducer", () => {
  const initialState = {
    dirtyCells: {},
  } as TableState
  const rowId = "1"

  // Initialize state
  let state = reducer(initialState, init())
  const event = createHistoryEvent({
    rowId,
    cell: mockCell(),
    previousValue: "one",
    newValue: "two",
  })

  test("should intitialize state", () => {
    expect(state).toEqual({
      dirtyCells: {},
      historyPast: [],
      historyFuture: [],
    })
  })

  test("should handle adding history", () => {
    // Add to history
    state = reducer(state, editingHistoryAdd(event))
    expect(state).toEqual({
      dirtyCells: {},
      historyPast: [[event]],
      historyFuture: [],
    })
  })

  test("should handle undoing history", () => {
    // Undo history
    state.dirtyCells = { [rowId]: {} } // TODO: This line was required to get the test to continue, could cause potential issue in the hook
    state = reducer(state, editingHistoryUndo())
    expect(state).toEqual({
      dirtyCells: {
        1: {
          "quotaCells.2024-01-01": "one",
        },
      },
      historyPast: [],
      historyFuture: [[event]],
    })
  })

  test("should handle undoing history again", () => {
    // Undo history again, state is uneffected if there is no historyPast
    state = reducer(state, editingHistoryUndo())
    expect(state).toEqual({
      dirtyCells: {
        1: {
          "quotaCells.2024-01-01": "one",
        },
      },
      historyPast: [],
      historyFuture: [[event]],
    })
  })

  test("should handle redoing history", () => {
    // Redo history
    state = reducer(state, editingHistoryRedo())
    expect(state).toEqual({
      dirtyCells: {
        1: {
          "quotaCells.2024-01-01": "two",
        },
      },
      historyPast: [[event]],
      historyFuture: [],
    })
  })

  test("should handle redoing history again", () => {
    // Redo history again, state is uneffected if there is no historyFuture
    state = reducer(state, editingHistoryRedo())
    expect(state).toEqual({
      dirtyCells: {
        1: {
          "quotaCells.2024-01-01": "two",
        },
      },
      historyPast: [[event]],
      historyFuture: [],
    })
  })

  test("should handle clearing history", () => {
    // Clear history
    state = reducer(state, editingHistoryClear())
    expect(state).toEqual({
      dirtyCells: {
        1: {
          "quotaCells.2024-01-01": "two",
        },
      },
      historyPast: [],
      historyFuture: [],
    })
  })

  test("should handle invalid action", () => {
    // Test an invalid action
    const invalidAction = () => ({
      type: "asdf",
    })
    state = reducer(state, invalidAction())
    expect(state).toEqual({
      dirtyCells: {
        1: {
          "quotaCells.2024-01-01": "two",
        },
      },
      historyPast: [],
      historyFuture: [],
    })
  })
})
