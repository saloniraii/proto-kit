import React from "react"
import { TooltipPortal } from "shared/tooltip_portal/TooltipPortal"

type SVGBarProps = {
  fill: string
  height: number
  rx: number
  showTooltip?: boolean
  value: number
  valueFormatter?: (value: number) => string
  width: number
  x: number
  y: number
}

/**
 * Renders a single bar in an SVG bar chart with an optional value tooltip.
 *
 * The tooltip uses `delayHide={0}` so hovering off a bar clears it immediately.
 * Without this, TooltipPortal's default 1s hide delay would keep stale
 * tooltips visible while users scan rapidly across neighboring bars.
 */
export const SVGBar = ({
  showTooltip,
  value,
  valueFormatter = (value: number) => value.toString(),
  ...otherProps
}: SVGBarProps) => {
  return (
    <TooltipPortal
      arrowWidth={6}
      delayHide={0}
      showTooltip={showTooltip}
      tooltip={
        <div className="svg-bar-tooltip">
          <div className="svg-bar-tooltip-value">{valueFormatter(value)}</div>
        </div>
      }
    >
      <rect className="svg-bar" {...otherProps} />
    </TooltipPortal>
  )
}
