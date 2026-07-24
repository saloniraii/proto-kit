import React, { FC, ReactElement } from "react"
import { Portal } from "shared/portal"

export const PopperContainer: FC = ({ children }) => {
  const reactModalPortal = document.querySelector(".ReactModalPortal")
  const container = reactModalPortal || null
  return <Portal container={container}>{children as ReactElement}</Portal>
}
