import React, { forwardRef, HTMLAttributes } from "react"
import classnames from "classnames"
import styles from "./Chip.module.scss"

export type ChipTheme = "light" | "dark" | "error" | "warning" | "success" | "scuba"

export type ChipProps = HTMLAttributes<HTMLDivElement> & {
  theme?: ChipTheme
}

export const Chip = forwardRef<HTMLDivElement, ChipProps>(
  ({ children, className, theme = "light", ...rest }, forwardedRef) => {
    return (
      <div
        className={classnames(styles.chip, styles[theme], className)}
        ref={forwardedRef}
        {...rest}
        data-cy="chip"
      >
        {children}
      </div>
    )
  },
)
