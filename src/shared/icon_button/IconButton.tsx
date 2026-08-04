import React, { ButtonHTMLAttributes, ComponentType, forwardRef, Ref } from "react"
import classNames from "classnames"
import { ButtonSizes, IconButton as DSIconButton } from "design_system/IconButton"
import { Icon, IconProps } from "shared/icons/Icon"
import { SpinnerProps } from "shared/loaders/Spinner"
import { VisuallyHidden } from "shared/visually_hidden"
import { checkBetaFeatureFlag, BetaFeatureFlag } from "utilities/featureFlagUtilities"
import { borderTransformation, colorsTransformations } from "./IconButton.helpers"
import styles from "./IconButton.module.scss"

export type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  color?: IconProps["color"]
  icon: Icon | ComponentType<SpinnerProps>
  iconSize?: IconProps["size"]
  isEditing?: boolean
  label: string
  size?: "x-small" | "small" | "medium"
  withBorder?: boolean
}

export const IconButton = forwardRef(
  (
    {
      className = "",
      icon: Icon,
      isEditing,
      label,
      onClick,
      iconSize,
      size = "medium",
      withBorder = false,
      color,
      ...props
    }: IconButtonProps,
    ref: Ref<HTMLButtonElement | HTMLAnchorElement>,
  ) => {
    const sizeTransformations: Record<string, ButtonSizes> = {
      small: "medium",
      medium: "large",
    }

    const isNewIconButtonEnabled = checkBetaFeatureFlag(BetaFeatureFlag["SPLIT.DS_ICON_BUTTON"])
    return isNewIconButtonEnabled ? (
      <DSIconButton
        {...props}
        aria-label={label}
        className={className}
        icon={Icon}
        onClick={onClick}
        priority={borderTransformation(withBorder)}
        ref={ref}
        size={sizeTransformations[size]}
        tone={colorsTransformations(color)}
      />
    ) : (
      <button
        {...props}
        className={classNames(
          styles.iconButton,
          styles[size],
          withBorder && styles.withBorder,
          className,
        )}
        data-cy="icon-button"
        onClick={onClick}
        ref={ref as Ref<HTMLButtonElement>}
        type="button"
      >
        <VisuallyHidden>{label}</VisuallyHidden>
        <Icon className={styles.icon} color={color || "currentColor"} size={iconSize || size} />
      </button>
    )
  },
)
