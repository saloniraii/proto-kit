import React, { useEffect, useState } from "react"
import classNames from "classnames"

type StraightTraceArrowProps = {
  className?: string
  parentSelector: string
  sourceSelector: string
  targetSelector: string
}

/**
 * This compoment assumes that the source element is above the target element.
 * It could be extended to fit any spatial arrangement.
 *
 * @see https://developer.mozilla.org/en-US/docs/Web/SVG/Tutorial/Paths for background on svg paths.
 */
export const StraightTraceArrow = (props: StraightTraceArrowProps) => {
  const { parentSelector, sourceSelector, targetSelector } = props
  const [numRetries, setNumRetries] = useState(0)
  const [parent, setParent] = useState<Element | null>(null)
  const [source, setSource] = useState<Element | null>(null)
  const [target, setTarget] = useState<Element | null>(null)

  useEffect(() => {
    setParent(document.querySelector(parentSelector))
    setSource(document.querySelector(sourceSelector))
    setTarget(document.querySelector(targetSelector))
  }, [parentSelector, sourceSelector, targetSelector])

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

  // getBoundingClientRect returns values relative to the window, which need to
  // be adjusted to be relative to the svg

  const svgOffset = parentRect.left
  const sourceHorizontalMiddle = Math.round(sourceRect.left + sourceRect.width / 2) - svgOffset

  const arrowHeight = targetRect.top - sourceRect.bottom

  return (
    <svg
      className={classNames("trace-arrow", props.className)}
      height={arrowHeight + 10}
      style={{ position: "absolute", top: `-${arrowHeight}px`, width: "100%", zIndex: 998 }}
    >
      <path
        className="arrow-trunk"
        d={`M ${sourceHorizontalMiddle},0 V ${arrowHeight}`}
        fill="none"
        stroke="#00c1a6"
        strokeWidth="1"
      />
      <circle
        className="arrow-head-circle"
        cx={sourceHorizontalMiddle}
        cy={arrowHeight}
        fill="#32b9a7"
        r="5"
        stroke="#5BE3D1"
        strokeWidth="2"
      />
    </svg>
  )
}
