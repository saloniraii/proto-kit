import React from "react"
import { Button as Button2, ButtonProps as ButtonProps2 } from "design_system/Button"
import { Close } from "design_system/lib/popover"

export const PopoverCloseButton2 = (props: ButtonProps2) => (
  <Close asChild>
    <Button2 {...props}>{props.children}</Button2>
  </Close>
)
