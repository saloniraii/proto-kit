// Pass a string or JSX in the `tip` prop to render tooltip content
// https://wwayne.github.io/react-tooltip/
// id is required to tie the hint and trigger together

import React, { CSSProperties, ReactNode } from "react"
import classNames from "classnames"
import ReactTooltip, { TooltipProps as ReactTooltipProps } from "react-tooltip"
import { Portal } from "shared/portal"
import styles from "./OldTooltip.module.scss"

export type TooltipProps = ReactTooltipProps & {
  align?: "center" | "left"
  containerClass?: string
  containerStyle?: CSSProperties
  disabled?: boolean
  multiline?: boolean
  tip?: ReactNode
  tipClass?: string
  type?: "dark" | "light"
  usePortal?: boolean
}

export const OldTooltip = (props: TooltipProps) => {
  const {
    align = "center",
    children,
    containerClass,
    containerStyle,
    delayShow = 500,
    disabled,
    event = "mouseenter focusin",
    eventOff = "mouseleave scroll mousewheel blur focusout click",
    id,
    place = "top",
    tip,
    tipClass,
    type = "dark",
    multiline = true,
    usePortal,
  } = props

  if (disabled) {
    return <span className={containerClass}>{children}</span>
  }

  const tooltip = (
    <ReactTooltip
      {...props}
      className={classNames(
        tipClass,
        styles[`align-${align}`],
        styles[`place-${place}`],
        styles.tip,
        "tip", // still apply these global classes for places that override the tooltip styling
        `align-${align}`,
        styles[type],
      )}
      delayShow={delayShow}
      delayUpdate={delayShow}
      effect="solid"
      event={event}
      eventOff={eventOff}
      id={id}
      multiline={multiline}
      place={place}
      type={type}
    >
      <span data-cy={`${id}-content`}>{tip}</span>
    </ReactTooltip>
  )

  return (
    <span
      className={classNames(styles["tip-trigger"], "tip-trigger", containerClass)}
      data-cy={id}
      data-for={id}
      data-tip
      style={containerStyle}
    >
      {children}
      {usePortal ? <Portal>{tooltip}</Portal> : tooltip}
    </span>
  )
}
