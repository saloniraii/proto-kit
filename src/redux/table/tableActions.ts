// Stub table actions for proto-kit app-shell.
type A<T extends string, P = Record<string, unknown>> = (payload?: P) => { type: T; payload?: P }
const make = <T extends string>(type: T): A<T> => (payload) => ({ type, payload })

export const initializeTable = make("table/initialize")
export const newBatchRequested = make("table/newBatchRequested")
export const newBatchLoaded = make("table/newBatchLoaded")
export const removeSelectedRow = make("table/removeSelectedRow")
export const removeSelectedRows = make("table/removeSelectedRows")
export const removeAllSelectedRows = make("table/removeAllSelectedRows")
export const selectRow = make("table/selectRow")
export const selectRows = make("table/selectRows")
export const setSelectedRows = make("table/setSelectedRows")
export const updateRow = make("table/updateRow")
