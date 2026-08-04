import { DependencyList, EffectCallback, useEffect } from "react"

export const useDebouncedEffect = (
  effect: EffectCallback,
  deps: DependencyList = [],
  wait = 500,
) => {
  useEffect(() => {
    const timeout = setTimeout(effect, wait)
    return () => {
      clearTimeout(timeout)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, effect, wait])
}
