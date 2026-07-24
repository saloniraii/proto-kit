import { get, map, set } from "lodash"
import { alphaNumericSort } from "shared/tables/sorting"

// Removes falsey values from an array
export const compact = (array: any[]) => {
  return array.filter((obj) => obj)
}

export const firstItem = (array: any[]) => {
  if (array.length === 0) return null
  return array[0]
}

export const insert = (array: any[] = [], index: number, item: any) => {
  const newArray = [...array]
  mutableInsert(newArray, index, item)
  return newArray
}

export const replace = <T>(array: T[] = [], item: T, newItem: T) => {
  const index = array.indexOf(item)
  return replaceItem(array, index, newItem)
}

export const lastItem = (array: any[]) => {
  if (array.length === 0) return null
  return array[array.length - 1]
}

export const moveItem = <T>(array: T[], item: T, toIndex: number) => {
  const fromIndex = array.findIndex((arrayItem) => arrayItem === item)
  const newArray = [...array]

  if (fromIndex === -1) return newArray
  newArray.splice(fromIndex, 1)
  newArray.splice(toIndex, 0, item)

  return newArray
}

export const moveIndex = <T>(array: T[], fromIndex: number, toIndex: number) => {
  return moveItem(array, array[fromIndex], toIndex)
}

export const nextItem = (array: any[], index: number) => {
  if (array.length === 1) return array[index]
  return index === array.length - 1 ? array[0] : array[index + 1]
}

export const prevItem = (array: any[], index: number) => {
  return index === 0 ? array[array.length - 1] : array[index - 1]
}

export const remove = (array: any[], index: number) => {
  const newArray = [...array]
  mutableRemove(newArray, index)
  return newArray
}

export const replaceItem = <T extends any>(array: T[], index: number, newItem: T): T[] => {
  return [...array.slice(0, index), newItem, ...array.slice(index + 1)]
}

export const sortArrayAlphaNumericallyBy = (array: any[], key: string) => {
  return array.sort((a, b) => alphaNumericSort(a, b, "asc", key))
}

export const toggleValue = (values: any[], prevValue: any) =>
  values[0] === prevValue ? values[1] : values[0]

export const appendInPath = <T extends object>(
  target: T,
  path: Array<string>,
  value: unknown,
): T => {
  const clone = { ...target }
  const previousValueInPath = get(target, path, [])

  set(clone, path, [...previousValueInPath, value])

  return clone
}

/**
 * Efficiently concatenates multiple arrays by pre-allocating the result array
 * to avoid reallocation overhead.
 */
export function concatenateArrays<T>(...arrays: T[][]): T[] {
  let totalLength = 0
  for (let i = 0; i < arrays.length; i++) {
    totalLength += arrays[i].length
  }

  const result: T[] = new Array(totalLength)
  let index = 0

  for (let i = 0; i < arrays.length; i++) {
    const arr = arrays[i]
    for (let j = 0; j < arr.length; j++) {
      result[index++] = arr[j]
    }
  }

  return result
}

// MUTABLE FUNCTIONS ----------------------------------------------------------------

// TODO: determine if we should convert them to immutable functions.

export const mutableInsert = (array: any[], index: number, item: any) => {
  array.splice(index, 0, item)
}

export const mutableRemove = (array: any[], index: number) => {
  array.splice(index, 1)
}

export const areEqualBy = <T extends object>(value: T[], other: T[], property: keyof T) => {
  return map(value, property).sort().join(",") === map(other, property).sort().join(",")
}
