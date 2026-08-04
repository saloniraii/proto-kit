import React from "react"
// eslint-disable-next-line no-restricted-imports
import * as DropdownMenu from "@radix-ui/react-dropdown-menu"
import { MAX_Z_INDEX } from "../constants"

// eslint-disable-next-line no-restricted-imports
export * from "@radix-ui/react-dropdown-menu"

export type DropdownMenuContentProps = DropdownMenu.DropdownMenuContentProps & {
  portalled?: boolean
  zIndex?: number
}

export const Root = DropdownMenu.Root
export const Trigger = DropdownMenu.Trigger
export const Portal = DropdownMenu.Portal
export const Arrow = DropdownMenu.Arrow
export const Item = DropdownMenu.Item
export const Group = DropdownMenu.Group
export const Label = DropdownMenu.Label
export const CheckboxItem = DropdownMenu.CheckboxItem
export const RadioGroup = DropdownMenu.RadioGroup
export const ItemIndicator = DropdownMenu.ItemIndicator
export const Separator = DropdownMenu.Separator
export const Sub = DropdownMenu.Sub
export const SubTrigger = DropdownMenu.SubTrigger
export const SubContent = DropdownMenu.SubContent

export const Content = React.forwardRef<HTMLDivElement, DropdownMenuContentProps>(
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
      <DropdownMenu.Content {...props} ref={forwardedRef} style={style}>
        {children}
      </DropdownMenu.Content>
    )

    return portalled ? <DropdownMenu.Portal>{content}</DropdownMenu.Portal> : content
  },
)
