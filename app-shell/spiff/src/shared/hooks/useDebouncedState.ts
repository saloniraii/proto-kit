import { Dispatch, SetStateAction, useMemo, useState } from "react"
import { debounce } from "lodash"

/**
 * Debounce the set state action of a `useState` hook.
 * This is useful to debounce changes to an uncontrolled search input.
 *
 * @example
 * const [debouncedSearchTerm, setDebouncedSearchTerm] = useDebouncedState("", 500)
 * const searchedItems = deepFuzzyMatchBBs(items, debouncedSearchTerm)
 * return (
 *   <input onChange={(e) => setDebouncedSearchTerm(e.target.value)} />
 *   <SearchResults items={searchedItems} />
 * )
 */
export const useDebouncedState = <S extends any>(
  initialState: S | (() => S),
  delay: number,
  debounceSettings?: { leading?: boolean; maxWait?: number; trailing?: boolean },
): [S, Dispatch<SetStateAction<S>> & { cancel: () => void }] => {
  const [debouncedValue, setDebouncedValue] = useState(initialState)

  const debouncedSetState = useMemo(
    () => debounce(setDebouncedValue, delay, debounceSettings),
    // Only need to keep the first version
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  return [debouncedValue, debouncedSetState]
}
