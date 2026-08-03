import fuzzysearch from "fuzzysearch"
import { filter, get } from "lodash"

export const deepMatch: MatchFn = (list, searchTerm, options = {}) => {
  if (!searchTerm?.length) return list
  return filter(list, (obj) => objectContainsValue(obj, searchTerm, options))
}

/**
 * Filters a list of objects by matching the searchTerm to an object value. Matches
 * can be made on nested objects.
 *
 * @param options.keysToInclude Optional list of object keys that are matched
 * against. These keys can be nested inside object keys not "included"
 * @param options.keysToIgnore Optional list of object keys that
 * are not matched against. Nested objects inside ignored keys are also
 * ignored.
 */
export const deepFuzzyMatch: MatchFn = (list, searchTerm, options = {}) => {
  return filter(list, (obj) =>
    objectContainsValue(obj, searchTerm, { fuzzyMatch: true, ...options }),
  )
}

/**
 * This function filters objects by key (not deep), on multiple criteria.
 * Pass "all" as a filterCriteria value to bypass filtering.
 */
export const filterBy = <T extends object>(
  list: T[],
  filterCriteria: { [k: string]: "all" | unknown } = {},
): T[] => {
  let filteredList = list

  Object.keys(filterCriteria).forEach((key) => {
    // Don't filter by criteria that isn't assigned
    if (filterCriteria[key] === undefined) return filteredList

    return (filteredList =
      filterCriteria[key] === "all"
        ? filteredList
        : filter(filteredList, (item) => get(item, key) === filterCriteria[key]))
  })

  return filteredList
}

export const objectContainsValue = (
  obj: Record<string, any>,
  searchTerm: Maybe<string>,
  options: MatchOptions = {},
): boolean => {
  if (!obj) return false

  const formattedSearchTerm = typeof searchTerm !== "string" ? "" : searchTerm.toLowerCase()

  return Object.keys(obj).some((key) => {
    const val = obj[key]

    // null or undefined is a non match
    if (val === null || val === undefined) {
      return false

      // NOT match if key is in keysToIgnore
    }
    if (options.keysToIgnore?.includes(key)) {
      return false

      // recursively try to match internal keys if val is an object
    }
    if (typeof val === "object") {
      return objectContainsValue(val, formattedSearchTerm, options)

      // --- val NOT an object ---

      // NOT match if key is NOT in keysToInclude
    }
    if (options.keysToInclude && !options.keysToInclude.includes(key)) {
      return false

      // check for match
    }
    const value = String(val).toLowerCase()

    return options.fuzzyMatch
      ? fuzzysearch(formattedSearchTerm, value)
      : value.includes(formattedSearchTerm)
  })
}

// types ----------------------------------------------------------------------------

export type MatchFn = <T extends { [k: string]: unknown }>(
  list: T[],
  searchTerm: Maybe<string>,
  options?: MatchOptions,
) => T[]

type MatchOptions = {
  fuzzyMatch?: boolean
  keysToIgnore?: string[]
  keysToInclude?: string[]
}
