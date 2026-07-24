import { useEffect } from "react"

export const useWindowEvent = (eventName: string, eventHandler: any) => {
  useEffect(() => {
    window.addEventListener(eventName, eventHandler)
    return () => window.removeEventListener(eventName, eventHandler)
  }, [eventName, eventHandler])
}
