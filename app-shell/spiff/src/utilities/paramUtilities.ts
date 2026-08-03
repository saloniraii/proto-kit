import { useCallback, useMemo } from "react"
import { isObject } from "lodash"
import { useHistory, useLocation } from "react-router-dom"

export const useSearchParams = () => {
  const { search } = useLocation()
  const params = useMemo(() => {
    const searchParams = new URLSearchParams(search)
    return Object.fromEntries(searchParams.entries())
  }, [search])
  return params
}

/**
 * Store a state value in the query string. The query string serves as the source of truth. Use this
 * like you would React.useState, but with the caveat that the state value stored in the URL are
 * strings that must be cast back to your intended type.
 * Function that builds a record from URLSearchParams. NOTE: All values in the search are strings,
 * so if your state includes other data types, you will need to imperatively cast them.
 * @example
 * ```ts
 * const [counter, setCounter] => useSearchParamState("counter", (counter) => Number(counter))
 * setCounter(0)
 * setCounter((prev) => prev++)
 * console.log(counter)
 * => 1
 * ```
 */
export const useSearchParamState = <T extends string | number | boolean | null>(
  key: string,
  parseValue: (searchParam: string | null) => T,
) => {
  const history = useHistory()
  const { search } = history.location
  const searchParams = useMemo(() => new URLSearchParams(search), [search])

  // the value updates whenever the URL `search` changes
  const value: T = useMemo(() => parseValue(searchParams.get(key)), [key, parseValue, searchParams])

  // setter that accepts a new value or a function
  const setValue = useCallback(
    (valueOrSetter: (T | null) | ((prevState: T) => T | null)) => {
      const newValue: T | null =
        typeof valueOrSetter === "function" ? valueOrSetter(value) : valueOrSetter

      // The window.location.search is needed so that setValue has the most up to date search params
      const newSearchParams = new URLSearchParams(history.location.search)
      setSearchParamByType(newSearchParams, key, newValue)
      const newSearch = newSearchParams.toString()
      // finally the new state is stored in the url
      history.replace({ search: newSearch ? `?${newSearch}` : "" })
    },
    [history, key, value],
  )

  return [value, setValue] as const
}

export const setSearchParamByType = (searchParams: URLSearchParams, key: string, value: any) => {
  if (!value) {
    searchParams.delete(key)
  } else if (Array.isArray(value)) {
    searchParams.delete(key)
    value.forEach((v) => searchParams.append(key, v))
  } else if (isObject(value)) {
    searchParams.set(key, JSON.stringify(value))
  } else {
    searchParams.set(key, String(value))
  }
}
