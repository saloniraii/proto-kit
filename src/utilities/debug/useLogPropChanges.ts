import { useEffect, useRef } from "react"

/**
 * Debug tool for tracking which props change from render to render. Use to find props that are changing
 * more frequently than you expect.
 *
 * @param props An object, probably your components props, or a subset you want to check.
 * @param name Optional name to print out in the console.
 *
 * @example
 *
 * const MyComponent = (props) => {
 *   useLogPropChanges(props, "MyComponent")
 *   // ^ "Here's what changed: MyComponent" { someProp: { before: 0, after: 1 } }
 *   return "Hello, World!"
 * }
 */
export const useLogPropChanges = <T extends Record<string, any>>(props: T, name?: string) => {
  const prevProps = useRef<T>()

  useEffect(() => {
    if (prevProps.current && import.meta.env.DEV) {
      const changes = Object.entries(props).reduce(
        (
          changesSoFar: Partial<Record<keyof T, { after: any; before: any }>>,
          [key, value]: [keyof T, any],
        ) => {
          const prevValue = prevProps.current?.[key]
          if (value !== prevValue) {
            changesSoFar[key] = { before: prevValue, after: value }
          }
          return changesSoFar
        },
        {},
      )

      if (Object.keys(changes).length) {
        // eslint-disable-next-line no-console
        console.log(...["Here's what changed:", name, changes].filter(Boolean))
      }
    }

    prevProps.current = props
  })
}
