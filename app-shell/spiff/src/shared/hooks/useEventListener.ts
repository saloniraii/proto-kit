import { useEffect } from "react"

export function useEventListener<K extends keyof DocumentEventMap>(
  event: K,
  listener: (this: Document, ev: DocumentEventMap[K]) => any,
  element?: Document,
  options?: boolean | EventListenerOptions,
): void

export function useEventListener<K extends keyof WindowEventMap>(
  event: K,
  listener: (this: Window, ev: WindowEventMap[K]) => any,
  element: Window,
  options?: boolean | EventListenerOptions,
): void

export function useEventListener<K extends keyof HTMLElementEventMap>(
  event: K,
  listener: (this: Window, ev: HTMLElementEventMap[K]) => any,
  element: Maybe<HTMLElement>,
  options?: boolean | EventListenerOptions,
): void

export function useEventListener<T extends Maybe<HTMLElement> | Document | Window>(
  event: string,
  listener: (this: T, ev: Event) => any,
  element: T = document as T,
  options?: boolean | EventListenerOptions,
) {
  useEffect(() => {
    if (!element) return
    options
      ? element.addEventListener(event, listener, options)
      : element.addEventListener(event, listener)
    return () =>
      typeof options === "boolean"
        ? element.removeEventListener(event, listener, options)
        : element.removeEventListener(event, listener)
  }, [element, event, listener, options])
}
