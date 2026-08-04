import React from "react"
import { Close } from "design_system/lib/popover"

export const PopoverCloseWrapper: React.FC<PopoverCloseWrapperProps> = ({
  children,
  isWrapped = true,
}) => (isWrapped ? <Close asChild>{children}</Close> : <>{children}</>)

type PopoverCloseWrapperProps = {
  isWrapped?: boolean
}
