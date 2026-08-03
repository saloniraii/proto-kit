// Stub Redux store for proto-kit app-shell. Projects wire in their own reducers.
import { createStore, combineReducers, Reducer } from "redux"

const noopReducer: Reducer<Record<string, unknown>> = (state = {}) => state

const store = createStore(combineReducers({ shell: noopReducer }))

export default store
