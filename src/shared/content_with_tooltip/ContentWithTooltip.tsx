import React, { ReactNode } from "react"
import classNames from "classnames"
import QuestionCircleIcon from "shared/icons/notifications/question-circle.svg?react"
import { OldTooltip, TooltipProps } from "shared/tooltip/OldTooltip"

type ContentWithTooltipProps = {
  className?: string
  content: ReactNode
  contentClassName?: string
  id: string | null
  tooltip: TooltipProps["tip"]
  tooltipDelayHide?: number
  tooltipDelayUpdate?: number
  tooltipPosition?: TooltipProps["place"]
  tooltipType?: TooltipProps["type"]
}

// This component displays a tooltip trigger on hover
export const ContentWithTooltip = (props: ContentWithTooltipProps) => {
  const {
    className,
    content,
    contentClassName,
    id,
    tooltip,
    tooltipDelayHide,
    tooltipDelayUpdate,
    tooltipPosition,
    tooltipType,
  } = props

  return (
    <div className={classNames("content-with-tooltip", className)}>
      <span className={classNames("item-content", contentClassName)}>{content}</span>
      {tooltip && (
        <OldTooltip
          delayHide={tooltipDelayHide}
          delayUpdate={tooltipDelayUpdate}
          id={id || undefined}
          place={tooltipPosition}
          tip={tooltip}
          type={tooltipType}
        >
          <QuestionCircleIcon className="tip-icon" />
        </OldTooltip>
      )}
    </div>
  )
}
