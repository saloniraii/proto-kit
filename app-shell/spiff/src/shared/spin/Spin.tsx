import React, { ReactNode } from "react"

type SpinType = {
  children: ReactNode
  spinning: boolean
}

export const Spin = ({ children, spinning }: SpinType) => {
  return (
    <div className={spinning ? "spinning" : ""} data-cy={spinning ? "spinning" : "not-spinning"}>
      {children}
    </div>
  )
}
