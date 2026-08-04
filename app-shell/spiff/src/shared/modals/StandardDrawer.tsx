import React, { ReactElement } from "react"
import classNames from "classnames"
import { StandardModalProps, StandardModal } from "./StandardModal"

// Though this is primarily a wrapper around the StandardModal component, we
// will be changing animation, etc of the drawer component. Extracting this
// component out will make that process easier. It also positions the modal to the
// side of the window.

type StandardDrawerProps = {
  children: (false | ReactElement)[] | false | ReactElement
  className: string
  position?: string
} & StandardModalProps

export const StandardDrawer = ({
  className,
  position = "right",
  children,
  ...modalProps
}: StandardDrawerProps) => {
  return (
    <StandardModal
      {...modalProps}
      className={classNames("standard-drawer", className, position)}
      data-additional="standard-drawer"
      hasOverlay={false}
    >
      {children}
    </StandardModal>
  )
}
