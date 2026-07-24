import React from "react"
import { ResizableBlock } from "shared/resizable_block/ResizableBlock"
import { getDirectionAndPosition } from "./Conjuring.helpers"

type ConjuringProps = {
  children: React.ReactNode
  initialSize?: number
  maxSize?: number
  position?: "top" | "bottom" | "left" | "right"
  show?: boolean
}

export const Conjuring = ({
  children,
  initialSize = 86,
  maxSize,
  position,
  show,
}: ConjuringProps) => {
  if (!show) {
    return null
  }

  const directionAndPosition = getDirectionAndPosition(position)
  return (
    <ResizableBlock
      {...directionAndPosition}
      initialSize={initialSize}
      maxSize={maxSize}
      minSize={16}
      resizerAlwaysVisible
    >
      <div>{children}</div>
    </ResizableBlock>
  )
}
