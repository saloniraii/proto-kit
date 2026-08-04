import { useEffect, useRef } from "react"
import { usePrevious } from "./componentLifecycleHooks"

const THRESHOLD = 5

/**
 * Alert the dev if a prop has a new identity on every render
 * @param value The prop to check
 * @param name The name of the prop
 */
export const useWarnOnRapidPropChanges = <T>(value: T, name: string, threshold = THRESHOLD) => {
  const numConsecutiveChanges = useRef(0)
  const previous = usePrevious(value)

  if (previous !== value) {
    numConsecutiveChanges.current++
  } else {
    numConsecutiveChanges.current = 0
  }

  // Only show it once!
  const shouldShowWarning = numConsecutiveChanges.current === threshold && import.meta.env.DEV

  useEffect(() => {
    if (shouldShowWarning) {
      console.warn(
        `The "${name}" prop is changing rapidly and this is the ${ordinalize(
          threshold + 1,
        )} consecutive render with a different value. This may cause performance issues. Consider memoizing the prop.`,
        "current:",
        value,
        "previous:",
        previous,
      )
    }
  }, [name, previous, shouldShowWarning, threshold, value])
}

const suffixes = new Map([
  ["one", "st"],
  ["two", "nd"],
  ["few", "rd"],
  ["other", "th"],
])

const pluralRules = new Intl.PluralRules("en-US", { type: "ordinal" })
const ordinalize = (n: number) => {
  const rule = pluralRules.select(n)
  const suffix = suffixes.get(rule)
  return `${n}${suffix}`
}
