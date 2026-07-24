import React, { ReactNode, Ref } from "react"
import classNames from "classnames"
import { Arrow, Content, Root, Trigger } from "design_system/lib/popover"
import styles from "./Popover.module.scss"

type WithLabel =
  | {
      ariaLabel?: string
      triggerContent: string
    }
  | {
      ariaLabel: string
      triggerContent?: ReactNode
    }

export type PopoverProps = {
  align?: "start" | "center" | "end"
  alignOffset?: number
  arrowClassName?: string
  arrowOffset?: number
  asChild?: boolean
  children: ReactNode
  disabled?: boolean
  menuClassName?: string
  modal?: boolean
  onClose?: (event: Event) => void
  onEscapeKeyDown?: (event: Event) => void
  onOpen?: (event: Event) => void
  onOutside?: (event: Event) => void
  open?: boolean
  portalled?: boolean
  side?: "bottom" | "top" | "left" | "right"
  sideOffset?: number
  theme?: "dark" | "light"
  triggerClassName?: string
  triggerRef?: Ref<HTMLButtonElement>
  withArrow?: boolean
  zIndex?: number
} & WithLabel

export const Popover = ({
  open,
  align = "start",
  alignOffset = -5,
  ariaLabel,
  arrowOffset = 0,
  arrowClassName,
  asChild,
  children,
  disabled,
  menuClassName,
  onEscapeKeyDown,
  onClose,
  onOpen,
  onOutside,
  portalled = true,
  side = "bottom",
  sideOffset = 5,
  theme = "dark",
  triggerClassName,
  triggerContent,
  triggerRef,
  withArrow,
  modal = false,
  zIndex,
}: PopoverProps) => (
  <Root modal={modal} open={open}>
    {(triggerContent || triggerRef) && (
      <Trigger
        aria-label={ariaLabel}
        asChild={asChild}
        className={triggerClassName}
        data-cy="popover-trigger"
        disabled={disabled}
        ref={triggerRef}
      >
        {triggerContent}
      </Trigger>
    )}

    <Content
      align={align}
      alignOffset={alignOffset}
      className={classNames(styles.menu, styles[theme], menuClassName)}
      collisionPadding={100}
      data-cy="popover-menu"
      onCloseAutoFocus={onClose}
      onEscapeKeyDown={onEscapeKeyDown}
      onInteractOutside={onOutside}
      onOpenAutoFocus={onOpen}
      portalled={portalled}
      side={side}
      sideOffset={sideOffset}
      zIndex={zIndex}
    >
      {withArrow && (
        <Arrow
          className={arrowClassName}
          height={10}
          offset={!arrowOffset ? 3 : arrowOffset}
          width={20}
        />
      )}
      {children}
    </Content>
  </Root>
)
