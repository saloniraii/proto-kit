import { useCallback, useEffect, useRef, useState } from 'react'

interface StartOptions {
  fullText: string
  onDone: (finalText: string) => void
}

/**
 * Deterministic typewriter: emits `fullText` as an accumulating string
 * over ~1.6-2.4s regardless of length, chunked in variable-size bites
 * so it feels like real streaming.
 */
export function useMockStream() {
  const [streamingText, setStreamingText] = useState<string | null>(null)
  const timerRef = useRef<number | null>(null)
  const cancelledRef = useRef(false)

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }

  useEffect(() => () => clearTimer(), [])

  const start = useCallback(({ fullText, onDone }: StartOptions) => {
    clearTimer()
    cancelledRef.current = false
    setStreamingText('')

    let i = 0
    const total = fullText.length

    const tick = () => {
      if (cancelledRef.current) {
        const finalText = fullText.slice(0, i)
        setStreamingText(null)
        onDone(finalText)
        return
      }
      // Advance by 4-14 chars per tick, faster on whitespace/newlines.
      const jump = Math.max(4, Math.min(14, Math.floor(Math.random() * 12) + 4))
      i = Math.min(total, i + jump)
      setStreamingText(fullText.slice(0, i))

      if (i >= total) {
        setStreamingText(null)
        onDone(fullText)
        return
      }
      const delay = 12 + Math.random() * 18 // ~15-30ms per tick
      timerRef.current = window.setTimeout(tick, delay)
    }

    // Small "thinking" pause before first token
    timerRef.current = window.setTimeout(tick, 220)
  }, [])

  const stop = useCallback(() => {
    cancelledRef.current = true
  }, [])

  return { streamingText, start, stop }
}
