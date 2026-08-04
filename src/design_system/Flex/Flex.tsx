import React, { CSSProperties, forwardRef, HTMLAttributes } from "react"
import styles from "./Flex.module.scss"

export type FlexProps = HTMLAttributes<HTMLDivElement> & {
  align?: CSSProperties["alignItems"]
  direction?: CSSProperties["flexDirection"]
  gap?: CSSProperties["gap"]
  grow?: CSSProperties["flexGrow"]
  inline?: boolean
  justify?: CSSProperties["justifyContent"]
  shrink?: CSSProperties["flexShrink"]
  wrap?: CSSProperties["flexWrap"]
}

const FlexWithRef = forwardRef<HTMLDivElement, FlexProps>(
  (
    {
      align: alignItems,
      direction: flexDirection,
      gap,
      grow: flexGrow,
      inline,
      justify: justifyContent,
      shrink: flexShrink,
      style,
      wrap: flexWrap,
      ...props
    },
    ref,
  ) => {
    return (
      <div
        ref={ref}
        style={{
          alignItems,
          display: inline ? "inline-flex" : "flex",
          flexDirection,
          flexGrow,
          flexShrink,
          flexWrap,
          gap,
          justifyContent,
          ...style,
        }}
        {...props}
      />
    )
  },
)

export const Flex = Object.assign(FlexWithRef, {
  Spacer: () => <div className={styles.spacer} />,
})
