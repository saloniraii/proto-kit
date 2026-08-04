import React from "react"
// eslint-disable-next-line no-restricted-imports
import * as Popover from "@radix-ui/react-popover"
import { MAX_Z_INDEX } from "../constants"

// Export all the types and extra stuff
// eslint-disable-next-line no-restricted-imports
export * from "@radix-ui/react-popover"

export const Root = Popover.Root
export const Trigger = Popover.Trigger
export const Anchor = Popover.Anchor
export const Arrow = Popover.Arrow
export const Close = Popover.Close
export const Portal = Popover.Portal

type PopoverContentProps = Popover.PopoverContentProps & {
  portalled?: boolean
  zIndex?: number
}

/**
 * The component that pops out when a popover is open. By default it is portalled and set to the
 * highest possible z-index.
 */
export const Content = React.forwardRef<HTMLDivElement, PopoverContentProps>(
  (
    { children, portalled = true, style: styleProp, zIndex: zIndexProp, ...props },
    forwardedRef,
  ) => {
    // If z-index isn't specified and the content is portalled, assume max z-index
    const zIndex = zIndexProp === undefined && portalled ? MAX_Z_INDEX : zIndexProp

    const style = {
      ...styleProp,
      zIndex,
    }

    const content = (
      <Popover.Content {...props} ref={forwardedRef} style={style}>
        {children}
      </Popover.Content>
    )
    return portalled ? <Popover.Portal>{content}</Popover.Portal> : content
  },
)
