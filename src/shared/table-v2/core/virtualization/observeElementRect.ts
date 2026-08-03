import { VirtualizerOptions } from "@tanstack/react-virtual"

/**
 * Fix for column virtualizer not taking scrollbar width into account. This is
 * accomplished by using `element.clientWidth` instead of the resize observer's
 * `borderBox.width`.
 *
 * This implementation is partly copied from the original `observeElementRect`.
 */
export const observeElementRect: VirtualizerOptions<HTMLElement, Element>["observeElementRect"] = (
  instance,
  callback,
) => {
  const element = instance.scrollElement

  if (!element) return

  const handler = () => {
    const height = element.clientHeight
    const width = element.clientWidth
    element.style.setProperty("--table-height", `${height}px`)
    element.style.setProperty("--table-width", `${width}px`)
    callback({ width: Math.round(width), height: Math.round(height) })
  }

  handler()

  const observer = new ResizeObserver(handler)

  observer.observe(element)

  return () => {
    observer.unobserve(element)
  }
}
