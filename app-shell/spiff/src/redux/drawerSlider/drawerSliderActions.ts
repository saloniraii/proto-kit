// Stub drawer slider actions for proto-kit app-shell.
export const showDrawer = (name: string, props?: Record<string, unknown>) => ({
  type: "drawer/show",
  payload: { name, props },
})
export const showCommentDrawer = (props?: Record<string, unknown>) => ({
  type: "drawer/showComment",
  payload: props,
})
export const hideDrawer = () => ({ type: "drawer/hide" })
