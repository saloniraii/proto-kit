import { useEffect } from "react"

// A component that throws an error to test an ErrorBoundary

type ErrorBoundaryTriggerProps = {
  errorString?: string
}

export const ErrorBoundaryTrigger = ({
  errorString = "Triggered an error",
}: ErrorBoundaryTriggerProps) => {
  useEffect(() => {
    throw new Error(errorString)
  }, [errorString])

  return null
}
