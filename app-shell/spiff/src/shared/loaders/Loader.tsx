import React, { CSSProperties } from "react"
import classnames from "classnames"
import OrangeLoader from "images/OrangeLoader.svg?react"

type LoaderProps = {
  className?: string
  style?: CSSProperties
  svgStyle?: CSSProperties
}

export const Loader = ({ className, style, svgStyle }: LoaderProps) => (
  <div className={classnames("loader", className)} data-testid="loader-spinner" style={style}>
    <OrangeLoader style={svgStyle} />
  </div>
)
