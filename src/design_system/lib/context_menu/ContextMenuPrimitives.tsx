import React from "react"
// eslint-disable-next-line no-restricted-imports
import * as ContextMenu from "@radix-ui/react-context-menu"
import { MAX_Z_INDEX } from "../constants"

// eslint-disable-next-line no-restricted-imports
export * from "@radix-ui/react-context-menu"

export type ContextMenuContentProps = ContextMenu.ContextMenuContentProps & {
  portalled?: boolean
  zIndex?: number
}

export const Root = ContextMenu.Root
export const Trigger = ContextMenu.Trigger
export const Portal = ContextMenu.Portal
export const Arrow = ContextMenu.Arrow
export const Item = ContextMenu.Item
export const Group = ContextMenu.Group
export const Label = ContextMenu.Label
export const CheckboxItem = ContextMenu.CheckboxItem
export const RadioGroup = ContextMenu.RadioGroup
export const ItemIndicator = ContextMenu.ItemIndicator
export const Separator = ContextMenu.Separator
export const Sub = ContextMenu.Sub
export const SubTrigger = ContextMenu.SubTrigger
export const SubContent = ContextMenu.SubContent

export const Content = React.forwardRef<HTMLDivElement, ContextMenuContentProps>(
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
      <ContextMenu.Content {...props} ref={forwardedRef} style={style}>
        {children}
      </ContextMenu.Content>
    )

    return portalled ? <ContextMenu.Portal>{content}</ContextMenu.Portal> : content
  },
)
