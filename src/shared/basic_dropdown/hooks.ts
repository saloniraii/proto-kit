import { useCallback } from "react"
import fuzzysearch from "fuzzysearch"
import { BasicDropdownOption } from "./types"

export const useFuzzyMatch = <T extends BasicDropdownOption>(
  searchTerm: string,
  searchBy?: keyof T,
) =>
  useCallback(
    (item: T) =>
      !searchBy || fuzzysearch(searchTerm.toLowerCase(), String(item[searchBy]).toLowerCase()),
    [searchTerm, searchBy],
  )
