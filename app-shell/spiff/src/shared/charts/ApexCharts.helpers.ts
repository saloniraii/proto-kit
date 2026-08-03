import { get, set } from "lodash"

/**
 * **Warning: Mutates options**.
 * Ensures optional custom callback _and_ the new callback are both fired.
 */
export const mergeCallbacks = (options: object, path: string, callback: Function) => {
  const originalCallback = get(options, path)

  set(options, path, () => {
    originalCallback?.()
    callback()
  })
}

type axisType = {
  borderColor: string
  label: {
    borderColor: string
    offsetY: number
    text: string
  }
}

export type formatAnnotationsResponse = {
  yaxis: axisType[]
}

export type annotation = {
  name: string
  value: number
}

export const formatAnnotations = (
  annotations: Maybe<annotation[]>,
): formatAnnotationsResponse | {} => {
  if (!annotations) return {}

  return {
    yaxis: annotations.map((annotation) => ({
      borderColor: "#5c63ff", // $purple
      label: {
        borderColor: "#5c63ff", // $purple
        offsetY: -2,
        style: {
          background: "#5c63ff", // $purple
          color: "white",
        },
        text: annotation.name,
      },
      strokeDashArray: 3,
      width: "100%",
      y: annotation.value,
    })),
  }
}
