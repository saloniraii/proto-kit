/**
 * Throttle a function so that it only runs at most once per animation frame.
 */
export const throttleRaf = <TFunction extends (...args: any[]) => any>(callback: TFunction) => {
  let requestId: number | null = null

  let lastArgs: Parameters<TFunction>

  const later = (context: any) => () => {
    requestId = null
    callback.apply(context, lastArgs)
  }

  const throttled = (...args: Parameters<TFunction>) => {
    lastArgs = args
    if (requestId === null) {
      requestId = requestAnimationFrame(later(this))
    }
  }

  throttled.cancel = () => {
    if (requestId === null) return
    cancelAnimationFrame(requestId)
    requestId = null
  }

  return throttled
}
