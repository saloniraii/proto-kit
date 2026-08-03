import React from "react"
import { CSSTransition } from "react-transition-group"

type SlideVerticalProps = {
  children: React.ReactElement
  /** Controls whether the component is currently visible */
  in?: boolean
  onInitialLoad?: boolean
  slideDirection?: string
  slideLength?: any
  transitionDuration?: number
}

export const SlideVertical = ({
  children,
  in: inProp = true,
  onInitialLoad,
  slideDirection = "down",
  slideLength = "50px",
  transitionDuration = 100,
}: SlideVerticalProps) => {
  let translationAmount
  if (slideDirection === "down") {
    translationAmount = `-${slideLength}`
  } else if (slideDirection === "up") {
    translationAmount = slideLength
  }

  return (
    <span
      className="slide-down-container"
      data-cy="slide-down-container"
      style={{
        // @ts-ignore The CSStyles interface only safelists known properties. It can be extended to
        // allow specific custom properties, but let's not modify this libary's types.
        "--slide-distance": translationAmount,
        "--slide-duration": `${transitionDuration}ms`,
      }}
    >
      <CSSTransition
        appear={onInitialLoad}
        classNames="slide-down"
        in={inProp}
        timeout={transitionDuration}
        unmountOnExit
      >
        {children || <div />}
      </CSSTransition>
    </span>
  )
}
