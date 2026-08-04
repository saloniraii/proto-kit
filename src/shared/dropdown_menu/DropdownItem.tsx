import React, { ReactNode, ReactElement, useState, MouseEvent, ComponentType } from "react"
import classNames from "classnames"
import { noop } from "lodash"
import { useDispatch } from "react-redux"
import { LinkProps } from "react-router-dom"
import { ContextMenuItemProps, Item as ContextMenuItem } from "design_system/lib/context_menu"
import { DropdownMenuItemProps, Item as DropdownMenuItem } from "design_system/lib/dropdown_menu"
import { Icon } from "shared/icons/Icon"
import InfoIcon from "shared/icons/notifications/info.svg?react"
import { Spinner, SpinnerProps } from "shared/loaders/Spinner"
import ConfirmationModal from "shared/modals/ConfirmationModal"
import { Tooltip } from "shared/tooltip"
import { useTranslation } from "src/i18n"
import { showModal } from "src/redux/modal/modalActions"
import { AnchorWrapper } from "./AnchorWrapper"
import { DropdownItemIcon } from "./DropdownItemIcon"
import { getIconAndLabel } from "./helpers"
import styles from "./DropdownItem.module.scss"

export type ActionType =
  | "archive"
  | "clone"
  | "close"
  | "delete"
  | "download"
  | "edit"
  | "file"
  | "relationships"
  | "remove"

export type DropdownItemProps = (DropdownMenuItemProps | ContextMenuItemProps) & {
  asContextMenu?: boolean
  className?: string
  confirmationMessage?: string | ReactNode
  content?: ReactNode
  disabled?: boolean
  download?: boolean | string
  hotkey?: string
  href?: string
  icon?: Icon | ComponentType<SpinnerProps>
  label?: string | ReactElement
  modalIcon?: Icon
  /** Unlike onSelect, this is used for both the item onClick and confirmation modal onConfirm. */
  onClick?: (event?: MouseEvent<HTMLDivElement>) => any
  showIcon?: boolean
  showItem?: boolean
  size?: "small" | "medium" | undefined
  target?: string
  theme?: "light" | "dark"
  tip?: ReactNode
  tipId?: string
  tipUsePortal?: boolean
  title?: string
  to?: LinkProps["to"]
  tooltipClassName?: string
  tooltipTriggerClassName?: string
  type?: ActionType
}

export const DropdownItem = ({
  asContextMenu,
  className,
  confirmationMessage,
  disabled = false,
  hotkey,
  modalIcon,
  onClick = noop,
  showIcon = true,
  showItem = true,
  size = "small",
  theme = "dark",
  tip,
  tipUsePortal = true,
  title,
  tooltipClassName,
  tooltipTriggerClassName,
  ...props
}: DropdownItemProps) => {
  const dispatch = useDispatch()
  const [isLoading, setIsLoading] = useState(false)

  const { t } = useTranslation("shared", { keyPrefix: "dropdown_menu" })
  const { t: tCommon } = useTranslation("common")

  const { icon, label } = getIconAndLabel({ ...props, t, tCommon })

  if (!label || !showItem) return null

  const Item = asContextMenu ? ContextMenuItem : DropdownMenuItem

  const handleConfirmation = () =>
    dispatch(
      showModal(ConfirmationModal, {
        icon: modalIcon,
        message: confirmationMessage,
        onConfirm: onClick,
        title,
      }),
    )

  const handleClick = (e?: MouseEvent<HTMLDivElement>) => {
    if (confirmationMessage) return handleConfirmation()

    const result = onClick(e)

    if (result instanceof Promise) {
      e?.preventDefault() // do not close dropdown just yet
      setIsLoading(true)

      result
        .then(() => {
          // Radix does not provide a way to close a Dropdown programmatically :(
          document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }))
        })
        .catch(() => setIsLoading(false))
    }
  }

  const { icon: receivedIcon, ...validProps } = props

  return (
    <AnchorWrapper download={props.download} href={props.href} target={props.target} to={props.to}>
      <Item
        {...validProps}
        className={classNames(
          styles[theme],
          styles.item,
          styles[size],
          className,
          disabled && styles.disabled,
          isLoading && styles.loading,
        )}
        data-cy="item"
        disabled={disabled}
        onClick={disabled ? noop : handleClick}
      >
        {showIcon && icon ? <DropdownItemIcon icon={icon} theme={theme} /> : null}
        {label}

        {isLoading ? (
          <Spinner
            className={styles.loader}
            color={theme === "dark" ? "grey200" : "grey750"}
            size="small"
          />
        ) : (
          tip && (
            <Tooltip
              side="right"
              sideOffset={16}
              tip={tip}
              tipClassName={classNames([styles.tooltip, tooltipClassName])}
              triggerClassName={classNames(styles.tip, tooltipTriggerClassName)}
              usePortal={tipUsePortal}
            >
              <InfoIcon color={theme === "dark" ? "grey300" : "grey650"} size="small" />
            </Tooltip>
          )
        )}
        {hotkey && <span className={styles.hotkey}>{hotkey}</span>}
      </Item>
    </AnchorWrapper>
  )
}
