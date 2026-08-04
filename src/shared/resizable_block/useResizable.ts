import { MouseEventHandler, RefObject, useCallback, useRef, useState } from "react"
import createPersistedState from "use-persisted-state"

const getLocalStorageKey = (id: string) => `resizableBlock:${id}`

export const useResizable = (
  id: string | undefined,
  direction: "horizontal" | "vertical",
  position: "top" | "bottom" | "left" | "right",
): [number | null, MouseEventHandler, RefObject<HTMLDivElement>] => {
  const usePersistedSize = id ? createPersistedState(getLocalStorageKey(id)) : useState
  const [size, setSize] = usePersistedSize<number | null>(null)
  const resizableRef = useRef<HTMLDivElement>(null)

  const handleResize = useCallback(
    (event: MouseEvent) => {
      if (!resizableRef.current) return
      // The height/width is calculated by the difference between the mouse
      // position and the side of the element opposite to the handle.
      if (direction === "vertical") {
        const { top, bottom } = resizableRef.current.getBoundingClientRect()
        setSize(Math.abs(event.clientY - (position === "bottom" ? top : bottom)))
      } else {
        const { left, right } = resizableRef.current.getBoundingClientRect()
        setSize(Math.abs(event.clientX - (position === "right" ? left : right)))
      }
    },
    [direction, position, setSize],
  )

  const handleStopResize = useCallback(() => {
    resizableRef.current?.setAttribute("data-resizing", "false")
    window.removeEventListener("mousemove", handleResize)
    window.removeEventListener("mouseup", handleStopResize)
  }, [handleResize])

  const handleStartResize: MouseEventHandler<HTMLDivElement> = useCallback(
    (e) => {
      e.preventDefault() // don't allow selection while dragging
      resizableRef.current?.setAttribute("data-resizing", "true")
      window.addEventListener("mousemove", handleResize, { passive: true })
      window.addEventListener("mouseup", handleStopResize, { passive: true })
    },
    [handleResize, handleStopResize],
  )

  return [size, handleStartResize, resizableRef]
}
