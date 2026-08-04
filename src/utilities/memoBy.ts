import React from "react"
import { isEqual, pick } from "lodash"

/**
 * Memoize a component utilizing deep comparison.
 * But as the comparison is deep, it has to go through all the nested properties of both objects
 * The higher the nesting the slower it will be. For that reason, this method requires a list
 * of props to be compared.
 * @param Component React Component
 * @param props list of props to compare
 * @returns Memoized component
 */
export const memoBy = <T extends React.ComponentType<any>>(
  Component: T,
  props: string[] | undefined = defaultMemoByDeps,
) =>
  React.memo(Component, (prevProps: object, nextProps: object) =>
    isEqual(pick(prevProps, ...props), pick(nextProps, ...props)),
  )

export const defaultMemoByDeps = [
  "cell.index",
  "cell.isDirty",
  "cell.isEditing",
  "cell.isFocused",
  "cell.validationMessages",
  "cell.value",
  "className",
  "value",
]
