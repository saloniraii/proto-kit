import React from "react"
import classnames from "classnames"

export const AnimatedEllipses = ({ className }: { className?: string }) => (
  <span className={classnames("animated-ellipses", className)} data-cy="animated-ellipses">
    <span>.</span>
    <span>.</span>
    <span>.</span>
  </span>
)
