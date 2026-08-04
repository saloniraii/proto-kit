import React from "react"
import classNames from "classnames"
import XMarkIcon from "shared/icons/basic/x-mark.svg?react"
import { VisuallyHidden } from "shared/visually_hidden"
import styles from "./InputChip.module.scss"

// Named after the Material Design component https://material.io/components/chips#input-chips

/**
 * Represents a selected list item that can be individually removed.
 *
 * Only the remove icon is clickable.
 */

export type InputChipProps = {
  children: JSX.Element | string
  className?: string
  disabled?: boolean
  onClick: (event: React.MouseEvent) => void
  size?: "small" | "medium"
  theme?: "light" | "dark"
}

export const InputChip = ({
  children,
  className,
  disabled,
  onClick,
  theme = "light",
  size = "medium",
  ...rest
}: InputChipProps) => {
  return (
    <div
      {...rest}
      className={classNames(styles.chip, styles[theme], styles[size], className)}
      data-cy="input-chip-title"
      data-input-chip
    >
      {children}
      <button
        className={classNames(styles.remove)}
        data-cy="input-chip-remove"
        disabled={disabled}
        onClick={onClick}
        type="button"
      >
        {!disabled && <XMarkIcon color="grey750" size="small" />}
        <VisuallyHidden>Remove {children}</VisuallyHidden>
      </button>
    </div>
  )
}
