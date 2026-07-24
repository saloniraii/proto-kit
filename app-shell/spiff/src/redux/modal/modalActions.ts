// Stub modal actions for proto-kit app-shell.
export const initializeModal = (name: string) => ({ type: "modal/init", payload: { name } })
export const showModal = (name: string, props?: Record<string, unknown>) => ({
  type: "modal/show",
  payload: { name, props },
})
export const hideModal = (name?: string) => ({ type: "modal/hide", payload: { name } })
