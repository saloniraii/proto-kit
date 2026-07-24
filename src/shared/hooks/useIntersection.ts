import { useEffect, useState } from "react"

export const useIntersection = (
  element: HTMLElement | null,
  options?: IntersectionObserverInit,
) => {
  const [isVisible, setState] = useState(false)

  const callBackfnc = (entries: IntersectionObserverEntry[]) => {
    const [entry] = entries
    setState(entry.isIntersecting)
  }

  useEffect(() => {
    const observer = new IntersectionObserver(callBackfnc, options)

    if (element) {
      observer.observe(element)
    }

    return () => {
      if (element) observer.unobserve(element)
    }
  }, [element, options])

  return isVisible
}
