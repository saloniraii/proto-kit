import React, { useState } from "react"
import { findHorizontalMiddle, getControlPoint } from "./CurvedTraceArrow.helpers"

type CurvedTraceArrowProps = {
  parentSelector: string
  sourceSelector: string
  targetSelector: string
}

/**
 * This is temporary, and a duplicate of ./StraightTraceArrow, but uses a different
 * style of arrow. The component will be renamed, and refactored if we decide to keep both.
 *
 * This component assumes that the source element is above the target element.
 * It could be extended to fit any spatial arrangement
 *
 * @see https://developer.mozilla.org/en-US/docs/Web/SVG/Tutorial/Paths for background on svg paths.
 */
export const CurvedTraceArrow = (props: CurvedTraceArrowProps) => {
  const { parentSelector, sourceSelector, targetSelector } = props
  const [numRetries, setNumRetries] = useState(0)

  const parent = document.querySelector(parentSelector)
  const source = document.querySelector(sourceSelector)
  const target = document.querySelector(targetSelector)

  // The following DOM elements must be present to render, which might happen
  // after the initial render of this component

  if (!source || !target || !parent) return null

  const parentRect = parent.getBoundingClientRect()
  const sourceRect = source.getBoundingClientRect()
  const targetRect = target.getBoundingClientRect()

  // Sometimes the sourceRect (previous card isn't yet drawn, retry if so)

  if (sourceRect.x === 0 && numRetries < 10) {
    setNumRetries((numRetries) => numRetries + 1)
  }

  // getBoundingClientRect returns values relative to the window which need to
  // be adjusted to be relative to the svg

  const svgOffset = parentRect.left
  const sourceHorizontalMiddle = findHorizontalMiddle(sourceRect) - svgOffset
  const targetHorizontalMiddle = findHorizontalMiddle(targetRect) - svgOffset

  const arrowHeight = targetRect.top - sourceRect.bottom
  const arrowMiddleH = (sourceHorizontalMiddle + targetHorizontalMiddle) / 2
  const arrowMiddleV = arrowHeight / 2

  // Path points

  const startPoint = `${sourceHorizontalMiddle},0`
  const controlPoint = getControlPoint(sourceHorizontalMiddle, targetHorizontalMiddle, arrowMiddleV)
  const middlePoint = `${arrowMiddleH},${arrowMiddleV}`
  const endPoint = `${targetHorizontalMiddle},${arrowHeight}`

  return (
    <svg
      className="trace-arrow"
      height={arrowHeight + 10} // account for the arrow head
      style={{ position: "absolute", top: `-${arrowHeight}px`, width: "100%", zIndex: 999 }}
    >
      <path
        className="arrow-trunk"
        d={`M ${startPoint} Q ${controlPoint} ${middlePoint} T ${endPoint}`}
        fill="none"
        stroke="#5c63ff"
        strokeWidth="1"
      />
      <circle
        className="arrow-head-circle"
        cx={targetHorizontalMiddle}
        cy={arrowHeight}
        fill="#5c63ff"
        r="9"
        stroke="#9296eb"
        strokeWidth="2"
      />
    </svg>
  )
}
