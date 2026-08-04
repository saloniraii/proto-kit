import React, { ReactNode } from "react"
import * as Popover from "design_system/lib/popover"
import { ErrorMessage } from "./ErrorMessage"
import styles from "./ErrorPopover.module.scss"

type ErrorPopoverProps = {
  align?: "start" | "center" | "end"
  className?: string
  errors?: ReactNode[]
  open?: boolean
  side?: "bottom" | "top" | "left" | "right"
  sideOffset?: number
}

export const ErrorPopover = ({
  className,
  errors = [],
  sideOffset = 4,
  open,
  align = "start",
  side = "bottom",
}: ErrorPopoverProps) => {
  if (!errors.length) return null

  return (
    <Popover.Root open={open ?? errors.length > 0}>
      <Popover.Anchor
        style={{
          bottom: 0,
          left: 0,
          right: 0,
          top: 0,
          position: "absolute",
          pointerEvents: "none",
          width: "100%",
        }}
      />
      <Popover.Content
        align={align}
        className={className}
        onCloseAutoFocus={(event) => event.preventDefault()}
        onOpenAutoFocus={(event) => event.preventDefault()}
        side={side}
        sideOffset={sideOffset}
      >
        <ul className={styles.errorPopover} data-cy="error-popover">
          {errors.map((error, index) => (
            <li key={`error-popover-${index}`}>
              <ErrorMessage error={error} />
            </li>
          ))}
        </ul>
      </Popover.Content>
    </Popover.Root>
  )
}
