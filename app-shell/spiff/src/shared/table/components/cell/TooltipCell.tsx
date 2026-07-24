import React from "react"
import { OldTooltip } from "shared/tooltip/OldTooltip"
import styles from "./TooltipCell.module.scss"

type TooltipCellProps = {
  children: React.ReactElement
  tip: React.ReactElement
  tipId: string
}

export const TooltipCell = ({ children, tip, tipId }: TooltipCellProps) => {
  return (
    <OldTooltip
      containerClass={styles.tooltipContainer}
      delayHide={100}
      id={tipId}
      tip={tip}
      type="light"
      usePortal
    >
      {children}
    </OldTooltip>
  )
}
