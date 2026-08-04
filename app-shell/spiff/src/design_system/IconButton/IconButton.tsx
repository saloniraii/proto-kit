import React, { ComponentType, forwardRef, Ref } from "react"
import classNames from "classnames"
import { Link, LinkProps } from "react-router-dom"
import { Icon } from "shared/icons/Icon"
import { SpinnerProps } from "shared/loaders/Spinner"
import styles from "../Button/Button.module.scss"

export type ButtonThemes = "spiffLight" | "spiffDark"

export type ButtonTones = "positive" | "negative" | "neutral"

export type ButtonSizes = "x-small" | "small" | "medium" | "large" | "x-large"

export type ButtonPriority = "primary" | "secondary" | "tertiary"

export type IconButtonProps = (
  | React.ButtonHTMLAttributes<HTMLButtonElement>
  | LinkProps
  | React.AnchorHTMLAttributes<HTMLAnchorElement>
) & {
  "aria-label": string
  disabled?: boolean
  icon: Icon | ComponentType<SpinnerProps>
  priority?: ButtonPriority
  size?: ButtonSizes
  theme?: ButtonThemes
  tone?: ButtonTones
}

export const IconButton = forwardRef<HTMLAnchorElement | HTMLButtonElement, IconButtonProps>(
  (
    {
      disabled = false,
      priority = "primary",
      size = "medium",
      theme = "spiffLight",
      tone = "positive",
      icon: Icon,
      className,
      ...props
    },
    ref,
  ) => {
    const classes = classNames(
      styles.button,
      styles.iconButton,
      styles[size],
      styles[theme],
      styles[tone],
      styles[priority],
      className,
    )

    const icon = <Icon aria-hidden="true" className={styles.icon} color="currentColor" />

    if ("to" in props) {
      return (
        <Link
          data-cy="icon-button"
          {...props}
          className={classes}
          innerRef={ref as Ref<HTMLAnchorElement>}
        >
          {icon}
        </Link>
      )
    }
    if ("href" in props) {
      return (
        <a data-cy="icon-button" {...props} className={classes} ref={ref as Ref<HTMLAnchorElement>}>
          {icon}
        </a>
      )
    }
    return (
      // @ts-expect-error - href is an optional prop for anchor tags, so it's not an airtight way to discriminate between anchor and button attributes. Typescript correctly believes props could still contain attributes that only apply to anchors and not buttons by the time we reach this return, and raises the alarm. For our purposes, href is plenty for discriminating between these tags, so we chose to ignore the warning. A more robust method of discriminating would be a welcome change if anyone wants to tackle it in the future.
      <button
        data-cy="icon-button"
        {...props}
        className={classes}
        disabled={disabled}
        ref={ref as Ref<HTMLButtonElement>}
      >
        {icon}
      </button>
    )
  },
)
