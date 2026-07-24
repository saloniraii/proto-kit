import { get, isObject } from "lodash"
import { Row, SortingRule } from "react-table"
import { SortDirectionEnum } from "types"
import { CurrencyValue } from "utilities/currencyUtilities"
import { allPresent } from "utilities/generalUtilities"

type NumberOrCurrency = Maybe<number | string | CurrencyValue>
export type SortByValueFunction = (valueA: any, valueB: any) => 1 | -1

// Sort Rows ------------------------------------------------------------------------

/**
 * Returns a sorting function for (possibly nested) object fields
 * A custom sortFn can be provided if necessary
 */
export const sortByObjectPath =
  <D extends object>(path: string, sortFn?: SortByValueFunction) =>
  (rowA: Row<D>, rowB: Row<D>) => {
    const valueA = get(rowA.original, path)
    const valueB = get(rowB.original, path)

    if (sortFn) return sortFn(valueA, valueB)

    return safeSortValues(valueA, valueB)
  }

// Sort Values ----------------------------------------------------------------------

/**
 * Sorts values that can be undefined or null
 */
export const safeSortValues = (valueA: any, valueB: any) => {
  if (valueA === undefined) return -1
  if (valueB === undefined) return 1

  if (valueA === null) return -1
  if (valueB === null) return 1

  return valueA > valueB ? 1 : -1
}

/**
 * Determines the larger of two values that are either a number or currency
 * Numbers represented as a string are supported
 */
export const sortByNumberOrCurrencyValue = (valueA: NumberOrCurrency, valueB: NumberOrCurrency) => {
  let amountA = valueA
  let amountB = valueB
  let currencyA = ""
  let currencyB = ""

  // Extract ammount and currency code from currency objects
  if (isObject(valueA)) {
    amountA = valueA.amount
    currencyA = valueA.currency_code!
  }
  if (isObject(valueB)) {
    amountB = valueB.amount
    currencyB = valueB.currency_code!
  }

  // Compare by currency code first
  if (currencyA > currencyB) return 1
  if (currencyA < currencyB) return -1

  if (!allPresent([amountA, amountB])) return safeSortValues(amountA, amountB)

  // Compare by value if the currency (or lack of) is the same
  return parseFloat(String(amountA)) > parseFloat(String(amountB)) ? 1 : -1
}

/**
 * Determines the larger of two date values that are provided as strings
 */
export const sortByDateValue = (valueA: Maybe<string>, valueB: Maybe<string>) => {
  if (!allPresent([valueA, valueB])) return safeSortValues(valueA, valueB)

  const dateA = new Date(valueA!)
  const dateB = new Date(valueB!)

  return dateA > dateB ? 1 : -1
}

/**
 * convert React-Table sortBy array of SortingRule objects to the SortType array
 * which is commonly used by our graphql for sorting parameters.
 *
 * Provide an optional columnMapping object which maps the Table Column IDs to the
 * column IDs needed by graphql (ex: createdAt: "created_at")
 */
export const convertSortByToSortType = (
  sortBy: SortingRule<{}>[],
  columnMapping?: Record<string, string>,
) => {
  return sortBy.map((sortingRule) => {
    return {
      column:
        columnMapping && columnMapping[sortingRule.id]
          ? columnMapping[sortingRule.id]
          : sortingRule.id,
      direction: sortingRule.desc ? SortDirectionEnum.Desc : SortDirectionEnum.Asc,
    }
  })
}
