import { EffectCallback, useEffect, useRef } from "react"

/**
 * A custom useEffect hook that only triggers on updates, not on initial mount
 * @param effect Imperative function to run on every update
 * @param dependencies If present, effect will only activate if the values in the list change.
 */
export const useUpdateEffect = (effect: () => void, dependencies: any[] = []) => {
  const isInitialMount = useRef(true)

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false
    } else {
      effect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies)
}

/**
 * A custom useEffect hook that only triggers on mount, not on subsequent updates
 * @param effect Imperative function to run on mount
 */
export const useMountEffect = (effect: EffectCallback) => {
  const isInitialMount = useRef(true)

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false
      return effect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

/**
 * Provides the value from the previous render (via useRef).
 */
export const usePrevious = <T extends any>(value: T): T | undefined => {
  const ref = useRef<T>()
  useEffect(() => {
    ref.current = value
  })
  return ref.current
}
