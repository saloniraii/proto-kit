import { RefObject } from "react"
import { useLocation } from "react-router-dom"
import scrollIntoView from "scroll-into-view"

export const useIsLinked = (key: string) => {
  const { hash } = useLocation()

  return hash === `#${key}`
}

// A short timeout lets some of the layout jank clear before scrolling. Otherwise,
// if this card is far down the page, it could easily get bumped past the fold
// by other content loading in above it. Too long of a timeout and the sudden
// autoscroll could interfere with the user's interactions.
//
// Ideally we could solve the layout jank and this wouldn't be an issue, so
// consider this a bandaid.

type UseScrollToLinkProps = {
  key: string
  ref: RefObject<HTMLElement>
  topOffset?: number
}

export const useScrollToLink = ({ ref, key, topOffset = 70 }: UseScrollToLinkProps) => {
  const isLinked = useIsLinked(key)
  const element = ref.current

  if (isLinked && element)
    setTimeout(() => {
      scrollIntoView(element, {
        align: {
          top: 0,
          topOffset, // give space for fixed items like the main header secondary nav
        },
      })
    }, 300)
}
