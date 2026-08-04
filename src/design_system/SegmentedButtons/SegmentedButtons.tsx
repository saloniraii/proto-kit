import React from "react"
import classNames from "classnames"
import { isEqual, isUndefined } from "lodash"
import { ButtonSegmentProps, Priority, Size, Tone } from "./ButtonSegment"
import styles from "./SegmentedButtons.module.scss"

type SegmentedButtonsProps<T extends any> = {
  children: React.ReactElement<ButtonSegmentProps<T>>[]
  className?: string
  disabled?: boolean
  onChange?: (value: T) => any
  /**
   * **default**: `secondary`
   *
   * `priority` is a semantic name for outlined/naked
   * - `secondary`: outline only
   * - `tertiary`:  no fill or outline
   */
  priority?: Priority
  /**
   * **default**: `medium`
   *
   * ```plain
   * small:   24px
   * medium:  32px
   * large:   36px
   * ```
   */
  size?: Size
  /**
   * **default**: `positive`
   *
   * `tone` is basically just the color of the button
   * - `positive`: blurple color
   * - `neutral`:  grayish color
   */
  tone?: Tone
  value?: T | T[]
}

export const SegmentedButtons = <T extends any>({
  children,
  className,
  disabled = false,
  onChange,
  priority = "secondary",
  size = "medium",
  tone = "positive",
  value,
  ...props
}: SegmentedButtonsProps<T>) => {
  const classes = classNames(styles.segmentedButtons, className)

  return (
    <div data-cy="segmented-buttons" {...props} className={classes} role="group">
      {React.Children.map(children, (child) => {
        const childValue = child.props.value
        const hasValue = !isUndefined(value)
        const isSelected = (value?: T) => hasValue && isEqual(value, childValue)
        const checked = Array.isArray(value) ? value.some(isSelected) : isSelected(value)
        const role = Array.isArray(value) ? "checkbox" : "radio"

        return React.cloneElement(child, {
          checked,
          disabled,
          onClick: onChange && !isUndefined(childValue) ? () => onChange(childValue) : undefined,
          priority,
          role: hasValue ? role : undefined,
          size,
          tone,
          type: "button", // prevents click behavior when Enter is pressed on an active form input
        })
      })}
    </div>
  )
}
