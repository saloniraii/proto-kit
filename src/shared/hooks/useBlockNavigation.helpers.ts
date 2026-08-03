import { Location } from "history"

export const getPath = (location: Location) => {
  const search = stripCommonParams(location.search)
  return `${location.pathname}?${search.toString()}`
}

const stripCommonParams = (locationSearch: string) => {
  const search = new URLSearchParams(locationSearch)
  search.delete("statementPeriodId")
  search.delete("repId")
  search.delete("planId")
  search.delete("view")
  return search.toString()
}
