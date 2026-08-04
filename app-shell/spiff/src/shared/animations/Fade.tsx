import React, { ReactNode } from "react"
import { CSSTransition, TransitionGroup } from "react-transition-group"
import styles from "./Fade.module.scss"

type FadeProps = {
  children?: ReactNode
  className?: string
  isIn?: boolean
  transitionDuration?: number
  transitionLeave?: boolean
}

/**
 * Fade in/out a list of components when they are added and removed from the DOM.
 */
export const Fade = ({
  children,
  className,
  isIn = true,
  transitionDuration = 200,
  transitionLeave = true,
}: FadeProps) => {
  // CSSTransition does not support null/undefined/empty children, so we need to filter those out
  const animateableChildren = React.Children.toArray(children).filter((child) => child && isIn)

  return (
    <TransitionGroup
      className={className}
      component="span"
      style={{
        // @ts-ignore The CSStyles interface only safelists known properties. It can be extended to
        // allow specific custom properties, but let's not modify this libary's types.
        "--fade-duration": `${transitionDuration}ms`,
      }}
    >
      {React.Children.map(animateableChildren, (child, index) => (
        <CSSTransition
          key={index}
          classNames={styles}
          exit={transitionLeave}
          timeout={transitionDuration}
        >
          {child}
        </CSSTransition>
      ))}
    </TransitionGroup>
  )
}
