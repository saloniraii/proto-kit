import React, { FC, ReactNode } from "react"
import { useCheapTooltipIconProps } from "./StorybookCopyButton.hooks"
import styles from "./StorybookCopyButton.module.scss"

type StorybookCopyButtonProps = {
  children: ReactNode
  /** Text to be copied to clipboard and is shown in the tooltip */
  clipboard: string
}

/**
 * Let's the user copy text to clipboard. Also shows that text in a tooltip preview
 */
export const StorybookCopyButton: FC<StorybookCopyButtonProps> = ({ children, clipboard }) => {
  const { isHovered, onBlur, onFocus } = useCheapTooltipIconProps(clipboard)

  return (
    <button
      className={styles.button}
      onBlur={onBlur}
      onClick={() => navigator.clipboard.writeText(clipboard)}
      onFocus={onFocus}
      onMouseOut={onBlur}
      onMouseOver={onFocus}
    >
      <div>{children}</div>
      <div className={styles.tip} data-tooltip style={{ display: isHovered ? "block" : "none" }}>
        <code>{clipboard}</code> <small>click to copy</small>
      </div>
    </button>
  )
}
