export const isElementInRoot = (element: Node | null, root: Node) => {
  while (element) {
    if (element === root) return true
    element = element.parentNode
  }
  return false
}
