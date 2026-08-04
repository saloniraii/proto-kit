// This renders an SVG linear gradient that can be used for svg fills.
// The id is used to create unique id for each gradient. This is needed
// if there is more than on gradient on a page.

import React from "react"

type SVGLinearGradientProps = {
  endColor: string
  id: ID
  startColor: string
}

export const SVGLinearGradient = ({ id, startColor, endColor }: SVGLinearGradientProps) => {
  return (
    <linearGradient id={`barGradient-${id}`} x1="0%" x2="0%" y1="0%" y2="100%">
      <stop
        offset="0%"
        style={{
          stopColor: startColor,
          stopOpacity: 1,
        }}
      />
      <stop
        offset="100%"
        style={{
          stopColor: endColor,
          stopOpacity: 1,
        }}
      />
    </linearGradient>
  )
}
