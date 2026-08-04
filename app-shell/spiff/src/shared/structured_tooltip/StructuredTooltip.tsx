import React, { ReactElement, ReactNode } from "react"

export const StructuredTooltip = ({ children }: { children: ReactNode }) => (
  <div className="structured-tooltip">{children}</div>
)

export const StructuredTooltipHeader = ({
  children,
  icon,
}: {
  children: ReactNode
  icon: ReactElement
}) => (
  <header className="structured-tooltip-header">
    {icon}
    <div>{children}</div>
  </header>
)

export const StructuredTooltipBody = ({ children }: { children: ReactNode }) => (
  <div className="structured-tooltip-body">{children}</div>
)
