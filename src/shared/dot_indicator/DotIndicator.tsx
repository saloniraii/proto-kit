import React from "react"
import classNames from "classnames"
import * as colors from "styles/variables"
import { AsProp } from "types"
import { useDotIndicatorStyles } from "./DotIndicator.styles"

/**
 * Render a colored dot with an optional label intended to indicate some item's status.
 */

type Color = keyof typeof colors

export type DotIndicatorProps = React.HTMLAttributes<HTMLElement> & {
  as?: AsProp
  children?: React.ReactNode
  color?: Color
  size?: "small" | "medium"
}

export const DotIndicator = ({
  as: Container = "div",
  children,
  className,
  color = "grey500",
  size = "medium",
  style: styleProp = {},
  ...rest
}: DotIndicatorProps) => {
  const classes = useDotIndicatorStyles()

  return (
    <Container
      className={classNames(classes.root, className)}
      data-dotindicator={`size:${size}`}
      {...rest}
      style={{ "--bg": colors[color] || color, ...styleProp }}
    >
      <div className={classes.indicator} />
      {children && <div className={classes.children}>{children}</div>}
    </Container>
  )
}
