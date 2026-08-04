import React, { forwardRef, ReactNode, Ref } from "react"
import classnames from "classnames"
import { uniqueId } from "lodash"
import { IconButton, IconButtonProps } from "shared/icon_button/IconButton"
import { OldTooltip } from "shared/tooltip/OldTooltip"
import { ToolbarTheme } from "./Toolbar"
import styles from "./Toolbar.module.scss"

type ToolbarIconButtonProps = IconButtonProps & { theme?: ToolbarTheme; tip?: ReactNode }

// forwardRef here is needed to use DropdownMenu with the asChild prop
const ToolbarIconButton = forwardRef(
  (
    { className, theme = "primary", tip, ...props }: ToolbarIconButtonProps,
    ref: Ref<HTMLAnchorElement | HTMLButtonElement>,
  ) => {
    const children = (
      <IconButton
        className={classnames(styles.iconButton, styles[theme], className)}
        ref={ref}
        size="small"
        {...props}
      />
    )
    if (tip) {
      return (
        <OldTooltip id={uniqueId("toolbar-icon-button-tip-")} tip={tip} usePortal>
          {children}
        </OldTooltip>
      )
    }
    return children
  },
)

export { ToolbarIconButton as IconButton }
