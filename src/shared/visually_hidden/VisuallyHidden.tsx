import React, { ComponentPropsWithRef, ReactNode, forwardRef } from "react"
import classNames from "classnames"
import styles from "./VisuallyHidden.module.scss"

export type VisuallyHiddenProps = ComponentPropsWithRef<"span"> & {
  children?: ReactNode
  className?: string
}

/**
 * VisuallyHidden
 *
 * Provides text for screen readers that is visually hidden.
 * It is the logical opposite of the `aria-hidden` attribute.
 */
export const VisuallyHidden = forwardRef<HTMLSpanElement, VisuallyHiddenProps>(
  ({ children, className, ...rest }, forwardedRef) => {
    return (
      <span className={classNames(className, styles.visuallyHidden)} ref={forwardedRef} {...rest}>
        {children}
      </span>
    )
  },
)
