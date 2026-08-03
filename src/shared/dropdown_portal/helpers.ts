export const emptyRect = { bottom: 0, height: 0, left: 0, right: 0, top: 0, width: 0, x: 0, y: 0 }

export const getRect = (element: Maybe<Element>) => element?.getBoundingClientRect() || emptyRect

export const getPosition = (
  anchorRect: {
    bottom: number
    height: number
    left: number
    right: number
    top: number
  },
  contentRect: {
    height: number
    width: number
  },
  position: string,
  xOffset = 0,
  yOffset = 0,
) => {
  const isLeftOrRight = position === "left" || position === "right"
  const leftOffset = isLeftOrRight ? contentRect.width + (xOffset || 5) : -xOffset // use 5px xOffset by default if horizontal aligned
  const topOffset = isLeftOrRight ? yOffset : yOffset || 5 // use 5px yOffset by default if vertical aligned

  const left = anchorRect.left - leftOffset // left aligned with the anchor
  const right = anchorRect.right - contentRect.width + leftOffset // right aligned with the anchor
  const above = anchorRect.top - contentRect.height - topOffset // above the anchor
  const below = anchorRect.bottom + topOffset // below the anchor
  const center = anchorRect.bottom - (anchorRect.height + contentRect.height) / 2 + topOffset // center aligned with the anchor (vertically)

  if (isLeftOrRight) {
    // ensure it is contained inside the screen
    const safeRight = right + contentRect.width > window.innerWidth ? left : right
    const safeLeft = left < 0 ? right : left
    const maxTop = window.innerHeight - contentRect.height
    const safeCenter = center > maxTop ? maxTop : Math.max(center, 0)

    return {
      left: position === "right" ? safeRight : safeLeft,
      top: safeCenter,
    }
  }

  // ensure it is contained inside the screen
  const safeLeft = left + contentRect.width > window.innerWidth ? right : left
  const safeBottom = below + contentRect.height > window.innerHeight ? above : below
  const safeTop = above < 0 ? below : above

  return {
    left: safeLeft,
    top: position === "bottom" ? safeBottom : safeTop,
  }
}
