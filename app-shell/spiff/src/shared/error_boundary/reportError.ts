import { isError } from "lodash"
import { ErrorTracer } from "utilities/o11y_instrumentation"

export const reportError = (rawError: Error | string, info?: {}) => {
  try {
    const error = isError(rawError) ? rawError : new Error(rawError)
    console.error("ReportedError", error)
    ErrorTracer.notify(error, { context: info })
  } catch (err) {
    console.error("Report Failed", err)
  }
}
