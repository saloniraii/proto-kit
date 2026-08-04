/**
 * Renders a tooltip inside a React Portal, anchored to its child element.
 *
 * A module-level coordinator enforces that only one `TooltipPortal` is ever
 * open at a time across the page. Without this, the `delayHide` timer on one
 * instance can keep it visible while a neighboring anchor opens its own
 * tooltip, producing "ghost" tooltips when users scan adjacent elements such
 * as bars on a chart.
 *
 * Positioning prefers placing the tooltip above the anchor when there is
 * room, falling back to below it. Horizontal centering is handled by CSS
 * `transform: translate(-50%, ...)`, so we only report the anchor's center
 * coordinates. Measurements are taken in a layout effect after the portal DOM
 * mounts so the tooltip's own dimensions are known.
 *
 * The toggling of the tooltip is handled internally; consumers only need to
 * provide an anchor child and tooltip content.
 */

import React, {
  ReactElement,
  ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react"
import classNames from "classnames"
import { Portal } from "shared/portal"
import styles from "./TooltipPortal.module.scss"

type TooltipPortalProps = {
  arrowWidth?: number
  backgroundColor?: string
  children: ReactElement
  className?: string
  delayHide?: number
  delayShow?: number
  offset?: number
  opacity?: number
  showTooltip?: boolean
  showTooltipArrow?: boolean
  tooltip: ReactNode
}

type Closer = () => void

// Global coordinator: tracks the currently-open TooltipPortal's close fn so a
// newly-opening instance can dismiss the previous one immediately. This
// prevents overlapping tooltips when the user moves between adjacent anchors
// faster than `delayHide`.
let activeCloser: Closer | null = null

const claimActiveSlot = (close: Closer) => {
  if (activeCloser && activeCloser !== close) {
    activeCloser()
  }
  activeCloser = close
}

const releaseActiveSlot = (close: Closer) => {
  if (activeCloser === close) {
    activeCloser = null
  }
}

// Exported for tests that need to reset the module-level coordinator state
// between assertions. Not intended for production consumers.
export const __resetTooltipPortalForTests = () => {
  activeCloser = null
}

export const TooltipPortal = ({
  arrowWidth = 10,
  backgroundColor = "white",
  children,
  delayHide = 1000,
  delayShow = 0,
  offset = 5,
  opacity = 0.9,
  showTooltip = true,
  showTooltipArrow = true,
  tooltip,
  className,
}: TooltipPortalProps) => {
  const [open, setOpen] = useState<boolean>(false)
  const [left, setLeft] = useState<number>(0)
  const [top, setTop] = useState<number>(0)
  const [position, setPosition] = useState<"top" | "bottom">("top")

  const anchorRef = useRef<HTMLElement>(null)
  const toolTipRef = useRef<HTMLDivElement>(null)
  const timeoutRef = useRef<NodeJS.Timeout>()

  // Stable identity used by the global coordinator so we can match and
  // release this instance's slot regardless of render-triggered closures.
  const closeSelfRef = useRef<Closer>()
  if (!closeSelfRef.current) {
    closeSelfRef.current = () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
      setOpen(false)
    }
  }

  const findPosition = useCallback(() => {
    if (!anchorRef.current || !toolTipRef.current) return

    const toolTipRect = toolTipRef.current.getBoundingClientRect()
    const anchorRect = anchorRef.current.getBoundingClientRect()

    const fitsAbove = anchorRect.top - toolTipRect.height - offset >= 0
    const nextPosition: "top" | "bottom" = fitsAbove ? "top" : "bottom"
    setPosition(nextPosition)

    // CSS `translate(-50%, -100%)` shifts the tooltip by half its width, so
    // we only report the anchor's horizontal center here.
    const anchorCenterX = anchorRect.left + anchorRect.width / 2
    setLeft(anchorCenterX)

    if (nextPosition === "top") {
      // CSS pulls the tooltip up by its full height; anchoring at
      // `anchorTop - offset` places its bottom edge `offset` px above the
      // anchor.
      setTop(anchorRect.top - offset)
    } else {
      // Same CSS translate still applies, so we compensate by adding the
      // tooltip's height so its top edge lands `offset` px below the anchor.
      setTop(anchorRect.bottom + offset + toolTipRect.height)
    }
  }, [offset])

  // Measure the portal after it renders so `toolTipRect` reflects the actual
  // tooltip DOM. Running synchronously before paint avoids a visible jump.
  useLayoutEffect(() => {
    if (open) findPosition()
  }, [open, findPosition])

  // Recalculate when layout may shift beneath a visible tooltip.
  useEffect(() => {
    if (!open) return

    const onReflow = () => findPosition()
    window.addEventListener("resize", onReflow)
    window.addEventListener("scroll", onReflow, true)

    return () => {
      window.removeEventListener("resize", onReflow)
      window.removeEventListener("scroll", onReflow, true)
    }
  }, [open, findPosition])

  const openNow = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    if (closeSelfRef.current) claimActiveSlot(closeSelfRef.current)
    setOpen(true)
  }

  const closeNow = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    setOpen(false)
    if (closeSelfRef.current) releaseActiveSlot(closeSelfRef.current)
  }

  const scheduleOpen = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    if (delayShow <= 0) {
      openNow()
      return
    }
    timeoutRef.current = setTimeout(openNow, delayShow)
  }

  const scheduleClose = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    if (delayHide <= 0) {
      closeNow()
      return
    }
    timeoutRef.current = setTimeout(closeNow, delayHide)
  }

  // Release any held coordinator slot and timers on unmount so a stale
  // reference can't keep a sibling instance from opening.
  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
      if (closeSelfRef.current) releaseActiveSlot(closeSelfRef.current)
    }
  }, [])

  if (!showTooltip) {
    return children
  }

  return (
    <>
      {React.cloneElement(children, {
        key: "anchorRef",
        onMouseOver: scheduleOpen,
        onFocus: scheduleOpen,
        onMouseLeave: scheduleClose,
        onBlur: scheduleClose,
        ref: anchorRef,
      })}

      {open && (
        <Portal>
          <div
            className={classNames(styles.tooltipPortal, className)}
            // Keep the tooltip open while the pointer is on the tooltip itself
            // so users can interact with its contents (e.g., clickable links).
            onFocus={() => {
              if (timeoutRef.current) clearTimeout(timeoutRef.current)
              setOpen(true)
            }}
            onMouseLeave={scheduleClose}
            onMouseOver={() => {
              if (timeoutRef.current) clearTimeout(timeoutRef.current)
              setOpen(true)
            }}
            ref={toolTipRef}
            style={{ left, paddingBottom: offset, top }}
          >
            <div
              className={styles.tooltipPortalContent}
              style={{ backgroundColor, marginBottom: arrowWidth, opacity }}
            >
              {tooltip}
            </div>
            <div
              className={classNames({
                [styles.tooltipPortalArrow]: showTooltipArrow,
                [styles.bottom]: position === "bottom",
              })}
              style={{
                borderLeftWidth: arrowWidth,
                borderRightWidth: arrowWidth,
                borderTopWidth: arrowWidth,
                borderTopColor: backgroundColor,
                bottom: offset,
              }}
            />
          </div>
        </Portal>
      )}
    </>
  )
}
