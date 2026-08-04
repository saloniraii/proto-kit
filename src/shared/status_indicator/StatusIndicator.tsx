import React from "react"
import { AsProp } from "types"
import { useStatusIndicatorStyles as useStyles } from "./StatusIndicator.styles"

type StatusIndicatorProps = React.HTMLAttributes<HTMLElement> & {
  as?: AsProp
  children?: React.ReactNode
  color?: string
}

export const StatusIndicator = ({
  as: Comp = "div",
  children,
  color,
  style: styleProp = {},
  ...rest
}: StatusIndicatorProps) => {
  const classes = useStyles()

  return (
    <Comp className={classes.root} {...rest} style={{ "--bg": color, ...styleProp }}>
      <div className={classes.indicator} />
      <div className={classes.text}>{children}</div>
    </Comp>
  )
}
