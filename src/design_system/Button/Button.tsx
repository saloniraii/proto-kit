import React, { ComponentType, forwardRef, Ref } from "react"
import classNames from "classnames"
import { Link, LinkProps } from "react-router-dom"
import { Icon } from "shared/icons/Icon"
import { SpinnerProps } from "shared/loaders/Spinner"
import styles from "./Button.module.scss"

export type ButtonProps = (
  | ({ href?: undefined; to?: undefined } & React.ComponentPropsWithoutRef<"button">)
  | ({ href?: undefined; to: LinkProps["to"] } & React.ComponentPropsWithoutRef<typeof Link>)
  | ({ href: string; to?: undefined } & React.ComponentPropsWithoutRef<"a">)
) & {
  children: string | number | Array<string | number>
  disabled?: boolean
  leadingIcon?: Icon | ComponentType<SpinnerProps>
  /**
   * **default**: `primary`
   *
   * `priority` is a semantic name for filled/outlined/naked
   * - `primary`:   filled
   * - `secondary`: outline only
   * - `tertiary`:  no fill or outline
   */
  priority?: "primary" | "secondary" | "tertiary"
  /**
   * **default**: `medium`
   *
   * ```plain
   * x-small: 18px
   * small:   24px
   * medium:  32px
   * large:   40px
   * x-large: 48px
   * ```
   */
  size?: "x-small" | "small" | "medium" | "large" | "x-large"
  /**
   * **default**: `positive`
   *
   * `tone` is basically just the color of the button
   * - `positive`: blurple color
   * - `neutral`:  grayish color
   * - `negative`: red color
   */
  theme?: "spiffLight" | "spiffDark"
  tone?: "positive" | "negative" | "neutral"
  trailingIcon?: Icon | ComponentType<SpinnerProps>
  uppercase?: boolean
}

export const Button = forwardRef<HTMLAnchorElement | HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      className,
      disabled = false,
      leadingIcon: LeadingIcon,
      priority = "primary",
      size = "medium",
      theme = "spiffLight",
      tone = "positive",
      trailingIcon: TrailingIcon,
      uppercase = false,
      ...props
    },
    ref,
  ) => {
    const classes = classNames(
      styles.button,
      styles[theme],
      styles[size],
      styles[tone],
      styles[priority],
      {
        [styles.uppercase]: uppercase,
      },
      className,
    )

    const leadingIcon = LeadingIcon && (
      <LeadingIcon aria-hidden="true" className={styles.leadingIcon} color="currentColor" />
    )
    const trailingIcon = TrailingIcon && (
      <TrailingIcon aria-hidden="true" className={styles.trailingIcon} color="currentColor" />
    )

    if ("to" in props && typeof props.to !== "undefined") {
      return (
        <Link
          data-cy="shared-button"
          {...props}
          className={classes}
          innerRef={ref as Ref<HTMLAnchorElement>}
        >
          {leadingIcon}
          {children}
          {trailingIcon}
        </Link>
      )
    }
    if ("href" in props && typeof props.href !== "undefined") {
      return (
        <a
          data-cy="shared-button"
          {...props}
          className={classes}
          ref={ref as Ref<HTMLAnchorElement>}
        >
          {leadingIcon}
          {children}
          {trailingIcon}
        </a>
      )
    }
    return (
      <button
        data-cy="shared-button"
        {...props}
        className={classes}
        disabled={disabled}
        ref={ref as Ref<HTMLButtonElement>}
      >
        {leadingIcon}
        {children}
        {trailingIcon}
      </button>
    )
  },
)
