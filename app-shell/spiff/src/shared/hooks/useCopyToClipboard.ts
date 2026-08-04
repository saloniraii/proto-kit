import { useCallback, useEffect, useRef, useState } from "react"

/**
 * Returns a handler to copy data to clipboard, and a boolean that indicates if the value
 * was copied.
 * @param ms delay to reset boolean after data is copied (default: 3000)
 */
export const useCopyToClipboard = (ms: number = 3000) => {
  const [isCopied, setIsCopied] = useState(false)
  const timerRef = useRef<NodeJS.Timeout>()

  const handleCopy = useCallback(
    async (data: string) => {
      clearTimeout(timerRef.current)
      setIsCopied(false)

      await navigator.clipboard.writeText(data)

      setIsCopied(true)
      timerRef.current = setTimeout(() => setIsCopied(false), ms)
    },
    [ms],
  )

  useEffect(() => {
    return () => clearTimeout(timerRef.current) // unmount
  }, [])

  return [isCopied, handleCopy] as const
}
