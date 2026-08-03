import React, { forwardRef, Ref } from "react"
import classNames from "classnames"
import * as RadixContextMenu from "design_system/lib/context_menu"
import * as RadixDropdownMenu from "design_system/lib/dropdown_menu"
import { Icon } from "shared/icons/Icon"
import MoreVerticalIcon from "shared/icons/basic/more-vertical.svg?react"
import styles from "./DropdownMenuTrigger.module.scss"

type DropdownMenuTriggerProps = (
  | React.ComponentPropsWithoutRef<typeof RadixDropdownMenu.Trigger>
  | React.ComponentPropsWithoutRef<typeof RadixContextMenu.Trigger>
) & {
  ariaLabel?: string
  asChild?: boolean
  asContextMenu?: boolean
  className?: string
  disabled?: boolean
  icon?: Icon
  useEllipsisIcon?: boolean
}

export const DropdownMenuTrigger = forwardRef(
  (
    {
      ariaLabel,
      asChild,
      asContextMenu,
      children,
      className,
      disabled,
      icon,
      useEllipsisIcon,
      ...rest
    }: DropdownMenuTriggerProps,
    ref: Ref<HTMLButtonElement>,
  ) => {
    const Icon = useEllipsisIcon ? MoreVerticalIcon : icon
    const Menu = asContextMenu ? RadixContextMenu : RadixDropdownMenu

    return (
      <Menu.Trigger
        aria-label={ariaLabel}
        asChild={asChild}
        className={classNames(
          !asContextMenu && styles.trigger,
          children && styles.withText,
          className,
        )}
        data-cy="dropdown-trigger"
        disabled={disabled}
        ref={ref}
        {...rest}
      >
        {asContextMenu ? (
          children
        ) : asChild ? (
          children
        ) : (
          <>
            {Icon && (
              <Icon className={styles.triggerSvg} color="grey500" data-testid="dropdown-menu-svg" />
            )}
            {children}
          </>
        )}
      </Menu.Trigger>
    )
  },
)
