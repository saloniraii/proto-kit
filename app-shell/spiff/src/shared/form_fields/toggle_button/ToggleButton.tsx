import React from "react"
import classNames from "classnames"
import ArrowBottomIcon from "shared/icons/arrows/arrow-bottom.svg?react"
import ChevronBottomIcon from "shared/icons/arrows/chevron-bottom.svg?react"
import styles from "./ToggleButton.module.scss"

/**
 * ToggleButton has two variant types
 * "carat" is the default and "arrow" is another option
 * Please only add buttons that toggle here
 */

export const ToggleButton = ({
  className,
  showDown,
  onClick,
  type = "carat",
}: ToggleButtonProps) => {
  const IconComponent = getIcon(type)
  return (
    <button
      className={classNames(
        styles["toggle-button"],
        "toggle-button",
        className,
        styles[type],
        type,
        {
          [styles.down]: showDown,
        },
        {
          down: showDown,
        },
      )}
      onClick={onClick}
      type="button"
    >
      <IconComponent color="grey500" size="small" />
    </button>
  )
}

// -----------------------------------
type ToggleButtonProps = {
  className?: string
  onClick: () => void
  showDown?: boolean
  type?: "carat" | "arrow"
}

export function getIcon(type: ToggleButtonProps["type"]) {
  switch (type) {
    case "arrow":
      return ArrowBottomIcon
    default:
      return ChevronBottomIcon
  }
}
