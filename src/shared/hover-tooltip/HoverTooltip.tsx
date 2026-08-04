import React, { useState } from "react"

type HoverTooltipProps = {
  content: React.ReactNode
  contentStyle: React.CSSProperties
  trigger: React.ReactNode
  triggerStyle: React.CSSProperties
  withIcon: boolean
}

// this is very similar to the OldTooltip.js, it shows some content on hover
// BUT this allows for more customizable styling and behavior since the
// OldTooltip.js is a thin wrapper around the less flexible react-tooltip package
export const HoverTooltip = ({
  withIcon,
  trigger,
  content,
  contentStyle,
  triggerStyle,
}: HoverTooltipProps) => {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className={`dropdown ${withIcon ? "with-icon" : null}`}>
      <div
        className="trigger"
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
        style={triggerStyle}
      >
        {trigger}
      </div>
      <div className={`dropdown-content ${isOpen ? "show" : null}`} style={contentStyle}>
        {content}
      </div>
    </div>
  )
}
