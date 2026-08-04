import React from "react"
import classNames from "classnames"
import { Button, ButtonProps } from "design_system/Button/Button"
import { IconButton, IconButtonProps } from "design_system/IconButton"
import styles from "./ButtonSegment.module.scss"

export type Priority = "secondary" | "tertiary"
export type Size = "small" | "medium" | "large"
export type Tone = "positive" | "neutral"

export type ButtonSegmentProps<T extends any> = (ButtonProps | IconButtonProps) & {
  checked?: boolean
  priority?: Priority
  size?: Size
  tone?: Tone
  value?: T
}

export const ButtonSegment = <T extends any>({
  checked,
  className,
  tone = "positive",
  value,
  ...props
}: ButtonSegmentProps<T>) => {
  const classes = classNames(styles.buttonSegment, styles[tone], className)

  if ("icon" in props) {
    return <IconButton {...props} aria-checked={checked} className={classes} tone={tone} />
  }

  return (
    <Button
      data-cy="button-segment"
      {...props}
      aria-checked={checked}
      className={classes}
      tone={tone}
    />
  )
}
