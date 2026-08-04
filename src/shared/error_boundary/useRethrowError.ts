import { useEffect, useState } from "react"

export const useRethrowError = () => {
  const [asyncError, setAsynchError] = useState("")

  useEffect(() => {
    if (asyncError) {
      throw asyncError
    }
  }, [asyncError])

  return { rethrowError: setAsynchError }
}
