import { useCallback, useRef } from "react"

/**
 * Returns a function that returns the latest value passed to the hook.
 * Useful for callbacks that only need the most up-to-date value when fired.
 *
 * @example
 * ```tsx
 * const MyButton = ({ submit, value }) => {
 *   const getValue = useGetLatest(value)
 *   return (
 *     <button
 *       onClick={() => {
 *         const latestValue = getValue()
 *         submit(latestValue)
 *       }}
 *     >
 *       Click Me
 *     </button>
 *   )
 * }
 * ```
 */
export const useGetLatest = <T>(value: T) => {
  const ref = useRef(value)
  ref.current = value
  return useCallback(() => ref.current, [])
}
