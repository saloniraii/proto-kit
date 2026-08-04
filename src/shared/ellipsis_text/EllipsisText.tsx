import React, { ReactNode, useCallback, useState } from "react"
import classNames from "classnames"
import { Place } from "react-tooltip"
import { Tooltip } from "shared/tooltip"
import styles from "./EllipsisText.module.scss"

/**
 * This component automatically creates an ellipsis for overflowing content, and
 * provides a tooltip for the complete text
 */

export type EllipsisTextProps = {
  checkOnMount?: boolean
  children: ReactNode
  className?: string
  delayShow?: number
  disableTooltip?: boolean
  /** The tooltip defaults to children but can be overridden with this prop */
  tip?: ReactNode
  tipPlace?: Place
  tooltipClassName?: string
  usePortal?: boolean
}

export const EllipsisText = ({
  checkOnMount = false,
  children,
  className,
  delayShow = 500,
  disableTooltip,
  tip,
  tooltipClassName,
  tipPlace = "top",
  usePortal = true,
}: EllipsisTextProps) => {
  const [hasOverflow, setHasOverflow] = useState<boolean>()

  const setHasOverflowHandler = useCallback((textContainer) => {
    if (textContainer) {
      const hasOverflow = textContainer.offsetWidth < textContainer.scrollWidth
      setHasOverflow((value) => value || hasOverflow)
    }
  }, [])

  const handleMouseEnter = useCallback(
    (e) => {
      const textContainer = e.target
      setHasOverflowHandler(textContainer)
    },
    [setHasOverflowHandler],
  )

  return (
    <div
      className={classNames(styles.ellipsisText, className)}
      data-cy="ellipsis-text"
      data-ellipsis-text
      onMouseEnter={handleMouseEnter}
      ref={checkOnMount ? setHasOverflowHandler : undefined}
    >
      {hasOverflow ? (
        <Tooltip
          data-has-overflow
          delayDuration={delayShow}
          disabled={disableTooltip}
          side={tipPlace}
          tip={tip || children}
          tipClassName={tooltipClassName}
          triggerClassName={classNames(
            "bad-global-name-ellipsis-text", // This is only referenced in TabularMappingTable.scss
            styles.ellipsisText,
            styles.ellipsisTextTooltip,
            styles.hasOverflow,
            className,
          )}
          usePortal={usePortal}
        >
          <span data-has-overflow>{children}</span>
        </Tooltip>
      ) : (
        children
      )}
    </div>
  )
}
