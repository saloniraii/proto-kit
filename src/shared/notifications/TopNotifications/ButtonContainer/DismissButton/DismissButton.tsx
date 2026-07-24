import React from "react"
import { useDispatch } from "react-redux"
import { IconButton } from "design_system/IconButton"
import XMarkIcon from "shared/icons/basic/x-mark.svg?react"
import { hideDrawer } from "src/redux/drawerSlider/drawerSliderActions"

type DismissButtonProps = { drawerKey: string }

export const DismissButton = ({ drawerKey }: DismissButtonProps) => {
  const dispatch = useDispatch()

  return (
    <IconButton
      aria-label="manual-importer-close-icon"
      data-testid="manual-importer-close-icon"
      icon={XMarkIcon}
      onClick={() => dispatch(hideDrawer(drawerKey))}
      priority="tertiary"
      size="large"
      tone="neutral"
    />
  )
}
