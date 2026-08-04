import React from "react"

export const TooltipIcon = ({ text = "?" }) => {
  return (
    <span className="link">
      <div className="tooltip-icon">{text}</div>
    </span>
  )
}
