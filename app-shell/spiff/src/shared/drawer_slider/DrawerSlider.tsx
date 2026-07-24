import React from "react"
import { useCoreSelector } from "src/redux/helpers"
import { getDrawerData } from "./DrawerSlider.helpers"
import { DrawerSliderWrapper } from "./DrawerSliderWrapper"

export const DrawerSlider = () => {
  const drawerSlider = useCoreSelector((state) => state.drawerSlider)
  const drawerData = getDrawerData(drawerSlider)

  if (!drawerData) return null

  const { DrawerComponent, drawerDirection, drawerKey, offClickDismiss, drawerProps } = drawerData

  return (
    <DrawerSliderWrapper
      drawerDirection={drawerDirection}
      drawerKey={drawerKey}
      offClickDismiss={offClickDismiss}
    >
      <DrawerComponent {...drawerProps} />
    </DrawerSliderWrapper>
  )
}
