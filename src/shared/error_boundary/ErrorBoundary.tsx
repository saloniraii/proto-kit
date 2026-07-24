import React, { ErrorInfo } from "react"
import { ErrorBoundary as ReactErrorBoundary, FallbackProps } from "react-error-boundary"
import { useTranslation } from "src/i18n"
import { ErrorState } from "./ErrorState"
import { reportError } from "./reportError"

type ErrorBoundaryProps = {
  /** Custom fallback component or `null` to render nothing. */
  FallbackComponent?: React.ComponentType<FallbackProps> | null
  children: React.ReactNode
  /** Additional context to add to the Error Report */
  context?: {}
  /** Do not notify error tracking tools about errors. */
  silent?: boolean
}

/**
 * This is a custom `ErrorBoundary` that notifies our Error Management system
 * about any error, unless `silent` is passed. It can be used anywhere you'd
 * like more granular error handling in your component.
 *
 * A custom fallback component can be passed that will be rendered if an error
 * is caught. The default fallback component is very simple, but please don't
 * hesitate to make it nicer!
 *
 * Usage:
 *
 * ```tsx
 * import { ErrorBoundary } from "shared/error_boundary/ErrorBoundary"
 *
 * export const ResilientComponent = () => (
 *  <ErrorBoundary>
 *    <FlakyComponent />
 *  </ErrorBoundary>
 * )
 * ```
 *
 * More information: https://reactjs.org/docs/error-boundaries.html
 */

export const ErrorBoundary = (props: ErrorBoundaryProps) => {
  const handleError = (error: Error, { componentStack, ...info }: ErrorInfo) => {
    if (!props.silent) {
      const fullContext: Record<string, any> = { ...info, ...props.context }
      // `errorDisplay: "default"` is used to tag errors that result in full screen breaks.
      // `default` indicates no special handling. It just shows the basic error screen.
      if (props.FallbackComponent === ErrorState) fullContext.errorDisplay = "default"
      reportError(error, fullContext)
    }
  }

  const FallbackComponent =
    props.FallbackComponent !== null
      ? props.FallbackComponent || DefaultFallbackComponent
      : () => null

  return (
    <ReactErrorBoundary FallbackComponent={FallbackComponent} onError={handleError}>
      {props.children}
    </ReactErrorBoundary>
  )
}

const DefaultFallbackComponent = () => {
  const { t: tCommon } = useTranslation("common")

  return (
    <div className="p-2 error-boundary d-flex justify-content-center align-items-center">
      {tCommon("An error occurred")}
    </div>
  )
}
