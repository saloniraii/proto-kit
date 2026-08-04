import React from "react"
import { createPortal } from "react-dom"

type Props = {
  children: React.ReactNode
  container?: Maybe<Element>
}

export const Portal = ({ children, ...props }: Props) => {
  const container = props.container || document.getElementById("portal")

  if (!container) {
    throw Error(`Portal container not found: ${props.container || "#portal"}`)
  }

  return createPortal(children, container)
}
