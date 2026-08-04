import React, { HTMLAttributes, MouseEvent } from "react"
import classnames from "classnames"

/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */

interface StopEventPropagationWrapperProps extends HTMLAttributes<HTMLElement> {
  as?: keyof JSX.IntrinsicElements | React.ComponentType<any>
  preventDefault?: boolean
}

export const StopEventPropagationWrapper = ({
  as: Container = "span",
  children,
  className,
  preventDefault,
  ...rest
}: StopEventPropagationWrapperProps) => {
  return (
    <Container
      className={classnames("stop-propagation-wrapper", className)}
      onClick={(e: MouseEvent) => {
        e.stopPropagation()
        if (preventDefault) e.preventDefault()
      }}
      {...rest}
    >
      {children}
    </Container>
  )
}
