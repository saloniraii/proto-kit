import { useEffect } from "react"

// export for backward compatibility
export { getEdgeNodes } from "./queryUtilities"

export const safeTry = (object: Maybe<Record<string, any>>, property: string) => {
  if (object == null) {
    return null
  }
  return object[property]
}

// React requires the following structure when returning a promise inside an effect

export const usePromiseInEffect = (promise: Function, observedArgs: any[]) => {
  return useEffect(() => {
    const fn = async () => promise()
    fn()
    // eslint-plugin-react-hooks can't verify that `observedArgs` is an array,
    // but we trust you 😊. Also leaving `promise` out of it. This is probably
    // a bug, but it's kill Cypress for some reason.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, observedArgs)
}

/**
 * The promise resolves when the timeout ends.
 */
export const setTimeoutPromise = (ms?: number) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Use this to get exhaustive type checking in switch statements.
 *
 * If the _type constructor argument has a ts(2345) error then its type probably
 * changed and you need to update the switch cases to match the type.
 *
 * @example
 * switch (type: "PayoutRule" | "Scope" | "Variable") {
 *   case "PayoutRule":
 *     return bb.ast
 *   case "Variable":
 *     return bb.ast
 *   default:
 *     throw new UnsupportedTypeError(type)
 *     // => type has a ts(2345) error
 * }
 */
export class UnsupportedTypeError extends Error {
  constructor(_type: never) {
    super()
  }
}
