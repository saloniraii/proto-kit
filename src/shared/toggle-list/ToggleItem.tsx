import React, { ComponentPropsWithRef, forwardRef } from "react"
import classnames from "classnames"
import { EllipsisText } from "shared/ellipsis_text/EllipsisText"
import { ToggleSlider } from "shared/form_fields/ToggleSlider"
import { IconButton } from "shared/icon_button/IconButton"
import CheckMarkIcon from "shared/icons/basic/check-mark.svg?react"
import EyeNoIcon from "shared/icons/basic/eye-no.svg?react"
import EyeIcon from "shared/icons/basic/eye.svg?react"
import DragIcon from "shared/icons/grid/drag.svg?react"
import { useTranslation } from "src/i18n"
import styles from "./ToggleItem.module.scss"

export enum ToggleItemTypeEnum {
  // Column Selector Types
  NORMALIZED = "NORMALIZED",
  CONNECTOR_FIELD = "CONNECTOR_FIELD",
  VARIABLE = "VARIABLE",
  COMMISSION = "COMMISSION",
}

export type ToggleItemType = {
  className?: string
  group?: string
  icon?: React.ReactNode
  id: ID
  isChecked?: boolean
  isRequired?: boolean
  isVisible?: boolean
  itemType?: ToggleItemTypeEnum
  name: React.ReactNode
  tag?: string
}

export type ToggleItemProps = {
  isDraggable?: boolean
  isDragging?: boolean
  isSingleSelect?: boolean
  isSquared?: boolean
  item: ToggleItemType
  onToggle?: (item: ToggleItemType) => void
  onToggleVisibility?: (item: ToggleItemType) => void
} & ComponentPropsWithRef<"div">

export const ToggleItem = React.memo(
  forwardRef<HTMLDivElement, ToggleItemProps>(
    (
      {
        className,
        item,
        isDraggable,
        isDragging,
        isSingleSelect = false,
        isSquared = true,
        onClick,
        onKeyPress,
        onToggle,
        onToggleVisibility,
        ...rest
      },
      ref,
    ) => {
      const { t: tCommon } = useTranslation("common")
      const handleItemClick = (shouldTrigger: boolean) => {
        if (!shouldTrigger || !onToggle) return
        onToggle({ ...item, isChecked: !item.isChecked })
      }

      const groupTag = item.isChecked ? item.group : ""
      const tag = item.tag ?? groupTag

      return (
        <div
          className={classnames(
            styles.item,
            isDraggable && !isSingleSelect && styles.draggable,
            isDragging && styles.dragging,
            item.className,
            className,
          )}
          data-cy="toggle-list-item"
          onClick={(e) => {
            handleItemClick(isSingleSelect)
            onClick?.(e)
          }}
          onKeyPress={(e) => {
            handleItemClick(isSingleSelect && e.key === "Enter")
            onKeyPress?.(e)
          }}
          ref={ref}
          role="button"
          tabIndex={0}
          {...rest}
        >
          {isDraggable && !isSingleSelect && (
            <div className={styles.dragIcon}>
              <DragIcon color="grey500" size="small" />
            </div>
          )}

          {item.icon && <span className={styles.icon}>{item.icon}</span>}

          <EllipsisText
            className={classnames(styles.name, !tag && styles.withoutTag)}
            usePortal={false}
          >
            {item.name}
          </EllipsisText>

          {tag && (
            <div className={styles.tag}>
              <EllipsisText usePortal={false}>{tag}</EllipsisText>
            </div>
          )}

          {(item.isChecked || item.isRequired) && onToggleVisibility && (
            <IconButton
              className={styles.visibilityButton}
              icon={() =>
                item.isVisible ? <EyeIcon color="grey600" /> : <EyeNoIcon color="grey600" />
              }
              label={tCommon("Visible")}
              onClick={() => onToggleVisibility({ ...item, isVisible: !item.isVisible })}
              size="small"
            />
          )}

          {onToggle && !isSingleSelect && (
            <ToggleSlider
              checkedIcon={null}
              className={classnames(styles.toggle, item.isRequired && styles.disabled)}
              disabled={item.isRequired}
              height={16}
              isChecked={Boolean(item.isChecked || item.isRequired)}
              isSquared={isSquared}
              name={item.id}
              onToggleChange={() => onToggle({ ...item, isChecked: !item.isChecked })}
              squareSize="large"
              width={28}
            />
          )}

          {onToggle && isSingleSelect && item.isChecked && (
            <CheckMarkIcon className={styles.checkmark} color="grey500" data-cy="checkmark-icon" />
          )}
        </div>
      )
    },
  ),
)
