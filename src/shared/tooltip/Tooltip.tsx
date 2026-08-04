import React, { Fragment, ReactNode } from "react"
import { Root, Trigger, Portal, Content, Arrow, TooltipContentProps } from "@radix-ui/react-tooltip"
import classnames from "classnames"
import styles from "./Tooltip.module.scss"

export type TooltipProps = Pick<
  TooltipContentProps,
  "align" | "alignOffset" | "onClick" | "side" | "sideOffset"
> & {
  asChild?: boolean
  delayDuration?: number
  disabled?: boolean
  onOpenChange?: (open: boolean) => void
  open?: boolean
  showArrow?: boolean
  theme?: "dark" | "light"
  tip: ReactNode | string
  tipClassName?: string
  triggerClassName?: string
  usePortal?: boolean
} & ({ children: ReactNode; trigger?: never } | { children?: never; trigger: ReactNode })

// https://www.radix-ui.com/primitives/docs/components/tooltip

export const Tooltip = ({
  asChild,
  children,
  delayDuration,
  disabled = false,
  onOpenChange,
  open,
  showArrow = true,
  sideOffset = 4,
  theme = "dark",
  tip,
  tipClassName,
  trigger = children,
  triggerClassName,
  usePortal = true,
  ...props
}: TooltipProps) => {
  const ContentWrapper = usePortal ? Portal : Fragment

  return (
    <Root delayDuration={delayDuration} onOpenChange={onOpenChange} open={disabled ? false : open}>
      <Trigger
        asChild
        className={classnames(styles.tipTrigger, triggerClassName)}
        data-cy="tooltip-trigger"
      >
        {asChild ? trigger : <span>{trigger}</span>}
      </Trigger>
      <ContentWrapper>
        <Content
          className={classnames(styles.tip, theme && styles[theme], tipClassName)}
          collisionPadding={14} // padding from the viewport
          data-cy="tooltip-content"
          sideOffset={sideOffset}
          {...props}
        >
          {tip}
          {showArrow && <Arrow className={styles.arrow} width={12} />}
        </Content>
      </ContentWrapper>
    </Root>
  )
}
