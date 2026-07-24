import { useState, useLayoutEffect } from "react"

/**
 * Ensure a ref's element is set by forcing a re-render, similar to a Class
 * component's `forceUpdate` https://reactjs.org/docs/react-component.html#forceupdate
 *
 * @example
 *
 * // In this example, `rect` will be `null` on the initial render. We have to
 * // render a second time to get it's bounding rect. `useEnsureElement` will
 * // detect that the ref is unset and force a re-render.
 *
 * const ShowDimensions = () => {
 *   const ref = useRef()
 *   useEnsureElement(ref.current)
 *   const rect = ref?.current?.getBoundingClientRect()
 *   return (
 *     <div ref={ref}>
 *       {JSON.stringify(rect)}
 *     </div>
 *   )
 * }
 */
export const useEnsureElement = (element: Maybe<Element>) => {
  const [, rerender] = useState({})
  useLayoutEffect(() => {
    if (!element) rerender({})
  }, [element])
}
