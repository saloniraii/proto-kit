import React, { ReactNode } from "react"

type LabelledValueProps = {
  className?: string
  label: ReactNode
  value: ReactNode
}

export const LabelledValue = ({ label, value, className }: LabelledValueProps) => (
  <div className={`labelled-value ${className}`}>
    <label>{label}</label>
    <span className="value">{value}</span>
  </div>
)
