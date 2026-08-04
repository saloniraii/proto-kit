import { useCallback, useState } from "react"

/**
 * Our existing tooltips made this page *really* slow, so here's a cheap alternative. Track which
 * tooltip is displayed outside of state so we don't trigger expensive re-renders.
 */
let hovered: null | string = null
export const useCheapTooltipIconProps = (path: string) => {
  // Only this component re-renders when hovered, not the entire list
  const [, rerender] = useState({})
  const isHovered = hovered === path

  return {
    isHovered,
    onBlur: useCallback(() => {
      hovered = null
      rerender({})
    }, []),
    onFocus: useCallback(() => {
      hovered = path
      rerender({})
    }, [path]),
  }
}
