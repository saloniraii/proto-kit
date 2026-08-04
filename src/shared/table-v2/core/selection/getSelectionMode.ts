/**
 * Return the selection mode based on the element that was clicked or focused.
 */
export const getSelectionMode = (target: EventTarget | null) => {
  if (!(target instanceof Element)) return null

  if (isInteractiveElement(target)) return null

  if (target.closest("[role=gridcell]")) return "cell"

  if (target.closest("[role=rowheader][aria-disabled=false]")) return "row"

  return null
}

/**
 * Returns `true` if the element is interactable.
 * Feel free to expand the list of elements that are considered interactive!
 */
const isInteractiveElement = (element: Element) => {
  if (!(element instanceof Element)) return false
  return element?.closest("button, input, select, textarea") !== null
}
