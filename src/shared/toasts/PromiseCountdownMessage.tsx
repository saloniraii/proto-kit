import React, { ReactNode, useEffect, useState } from "react"

type PromiseCountdownMessageProps = {
  collectionLabel?: string
  message: ReactNode
  promises: Promise<any>[]
}

export const PromiseCountdownMessage = ({
  message,
  promises,
  collectionLabel,
}: PromiseCountdownMessageProps) => {
  if (!collectionLabel) collectionLabel = "items"
  const [count, setCount] = useState(promises.length)
  useEffect(() => {
    let isMounted = true

    promises.forEach((promise) => {
      promise.then(() => isMounted && setCount((count) => count - 1))
    })

    // Prevent unmounted component error
    return () => {
      isMounted = false
    }
  }, [promises])

  return <>{`${message} ${count > 0 ? count : ""} ${collectionLabel}`}</>
}
