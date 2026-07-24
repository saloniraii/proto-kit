import React, { ChangeEvent, useEffect, useState } from "react"
import { useFocusRing } from "@react-aria/focus"
import classNames from "classnames"
import { useUniqueId } from "shared/hooks"
import CheckMarkIcon from "shared/icons/basic/check-mark.svg?react"

const CheckedIcon = <CheckMarkIcon color="scuba500" />

// TODO: look into adding an `externalText` prop that will display text outside
//       the toggle if desired. There needs to be some re-styling/ re-structuring
//       to make this happen.

export type ToggleSliderProps = {
  autoFocus?: boolean
  checkedIcon?: React.ReactNode
  checkedText?: string
  className?: string
  disabled?: boolean
  hasModal?: boolean
  height?: number
  id?: string
  isCheckbox?: boolean
  isChecked: boolean
  isSquared?: boolean
  name?: string
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void
  onToggleChange: (event: ChangeEvent<HTMLInputElement>) => void
  sliderTextClassName?: string
  squareSize?: "small" | "large"
  toggleChangeTimeout?: number
  uncheckedIcon?: React.ReactNode
  uncheckedText?: string
} & (
  | {
      autoSize: true
      width?: never
    }
  | {
      autoSize?: never
      width?: number
    }
)

export const ToggleSlider = ({
  autoFocus,
  autoSize,
  checkedIcon = CheckedIcon,
  checkedText,
  className,
  sliderTextClassName,
  disabled,
  hasModal,
  height = 34,
  id: idProp,
  isChecked: isCheckedProp = false,
  isCheckbox = false,
  name,
  onBlur = () => {},
  onToggleChange,
  toggleChangeTimeout = 300,
  uncheckedIcon,
  uncheckedText,
  width = 120,
  isSquared = false,
  squareSize = "small",
}: ToggleSliderProps) => {
  // We keep an `isChecked` state so the toggle is more responsive
  // and doesn't lag in toggling while waiting for an API response.
  // By updating the state if the prop changes, any API error would
  // reset the toggle to be in sync with the backend.
  const [isChecked, setisChecked] = useState(isCheckedProp)
  const { isFocusVisible, focusProps } = useFocusRing({ within: true })

  const id = useUniqueId(idProp)

  // Update isChecked when prop changes
  useEffect(() => setisChecked(isCheckedProp), [isCheckedProp])

  const handleToggleChange = (e: ChangeEvent<HTMLInputElement>) => {
    e.preventDefault()

    const newIsChecked = !isChecked
    if (!hasModal) setisChecked(newIsChecked)

    // Perform action _after_ the toggle has animated to finished position. This
    // feels more natural to the user. NOTE: this timeout is also needed to prevent
    // race conditions when used as a controlled component.
    setTimeout(
      () => onToggleChange({ target: { name, checked: newIsChecked, value: newIsChecked } }),
      toggleChangeTimeout,
    )
  }

  const handleSize = height - 2 // account for border
  const checkedClass = isChecked ? "checked" : "unchecked"
  const squareSizeDiff = squareSize === "small" ? 2 : 1

  return isCheckbox ? (
    <input
      autoFocus={autoFocus}
      checked={isChecked}
      className="toggle-slider-hidden-input"
      disabled={disabled}
      id={id}
      onBlur={onBlur}
      onChange={handleToggleChange}
      type="checkbox"
    />
  ) : (
    <div className="toggle-slider-container" data-cy="toggle-slider-container">
      <label
        {...focusProps}
        className={classNames(className, "toggle-slider", checkedClass, {
          autoSize,
          "focus-visible": isFocusVisible,
        })}
        data-cy="toggle-slider"
        data-state={isChecked ? "checked" : "unchecked"}
        style={{
          width: autoSize ? undefined : `${width}px`,
          height: `${height}px`,
          borderRadius: isSquared ? "4px" : `${height}px`,
        }}
      >
        <div
          className={classNames("toggle-slider-text", sliderTextClassName)}
          data-cy="toggle-slider-text"
          style={{
            marginRight: isChecked ? handleSize : 0,
            marginLeft: isChecked ? 0 : handleSize,
          }}
        >
          {autoSize ? (
            <>
              <span aria-hidden={!isChecked} className="toggle-slider-text-checked">
                {checkedText}
              </span>
              <span aria-hidden={isChecked} className="toggle-slider-text-unchecked">
                {uncheckedText}
              </span>
            </>
          ) : isChecked ? (
            checkedText
          ) : (
            uncheckedText
          )}
        </div>
        {/* using only the left value and calculate when checked to keep the animation */}
        <div
          className={classNames("toggle-slider-handle", checkedClass)}
          style={{
            width: isSquared ? handleSize - squareSizeDiff : handleSize,
            height: isSquared ? handleSize - squareSizeDiff : handleSize,
            borderRadius: isSquared ? "2px" : handleSize,
            marginLeft: isSquared ? "1px" : 0,
            left: isChecked ? `calc(100% - ${handleSize + 1}px)` : 1,
          }}
        >
          {isChecked ? checkedIcon : uncheckedIcon}
        </div>
        <input
          autoFocus={autoFocus}
          checked={isChecked}
          className="toggle-slider-hidden-input"
          disabled={disabled}
          id={id}
          onBlur={onBlur}
          onChange={handleToggleChange}
          type="checkbox"
        />
      </label>
    </div>
  )
}
