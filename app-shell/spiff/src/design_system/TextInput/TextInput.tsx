import React, { ComponentType, forwardRef, useRef } from "react"
import { uniqueId } from "lodash"
import { useCombineRefs } from "shared/hooks"
import { Icon as IconType } from "shared/icons/Icon"
import { SpinnerProps } from "shared/loaders/Spinner"
import { ClearableIcon } from "./ClearableIcon"
import { Container } from "./Container"
import { Icon } from "./Icon"
import { Input } from "./Input"
import { Label } from "./Label"
import { Root } from "./Root"

export type TextInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> & {
  className?: string
  clearable?: boolean
  errored?: boolean
  icon?: IconType | ComponentType<SpinnerProps>
  label?: string
  onClear?: () => void
  size?: "small" | "medium" | "large"
  value?: string
}

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
  (
    {
      className,
      label,
      icon: PropsIcon,
      errored,
      size = "medium",
      disabled,
      onFocus,
      onBlur,
      onClear,
      onKeyDown,
      clearable,
      ...rest
    },
    ref,
  ) => {
    const backupRef = useRef<HTMLInputElement>(null)
    const inputRef = useCombineRefs<HTMLInputElement>(ref, backupRef)
    const inputId = rest.id || uniqueId("text-input-")

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (backupRef.current) {
        if (clearable && e.key === "Escape") {
          backupRef.current.value = ""
          onClear?.()
        }
      }
      onKeyDown?.(e)
    }

    const handleClearClick = () => {
      if (backupRef.current) {
        backupRef.current.value = ""
        onClear?.()
      }
    }

    return (
      <Root>
        <Label id={inputId} label={label} />
        <Container disabled={disabled} errored={errored} size={size}>
          <Icon icon={PropsIcon} onClick={() => backupRef.current?.focus()} />
          <Input
            className={className}
            disabled={disabled}
            id={inputId}
            onBlur={onBlur}
            onKeyDown={handleKeyDown}
            ref={inputRef}
            {...rest}
          />
          <ClearableIcon clearable={clearable} onClick={handleClearClick} />
        </Container>
      </Root>
    )
  },
)
