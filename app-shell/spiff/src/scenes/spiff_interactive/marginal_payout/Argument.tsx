import React, { ReactElement } from "react"

type ArgumentProps = {
  label: string
  value: ReactElement
}

export const Argument = ({ label, value }: ArgumentProps) => (
  <div className="argument">
    <span className="label">{label}</span>
    <span className="value">{value}</span>
  </div>
)
