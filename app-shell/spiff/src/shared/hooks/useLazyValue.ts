import { useState } from "react"

/**
 * Use a callback function to lazily initialize a value that persists across renders.
 * Uses `useState` internally so that the expensive callback doesn't get fired on
 * every render.
 */
export const useLazyValue = <T>(cb: () => T) => {
  const [value, _unusedSetter] = useState(cb)
  return value
}
