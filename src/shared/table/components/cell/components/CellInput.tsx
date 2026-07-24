import React, { ChangeEvent, InputHTMLAttributes, KeyboardEvent, useRef, useState } from "react"
import classNames from "classnames"
import { Cell } from "react-table"
import styles from "./CellInput.module.scss"

type CellInputProps<D extends object = {}, V = string> = {
  cell: Cell<D, V | null>
  className?: string
  onBlur?: () => void
  onChange?: (input: string) => string
  parseInput?: (input: string) => V | null
  parseValue?: (value: V | null) => string
  submitOnChange?: boolean
} & Pick<InputHTMLAttributes<HTMLInputElement>, "type">

export const CellInput = <D extends object = {}, V = string>({
  cell,
  className,
  parseValue = (value) => (value === null ? "" : String(value)),
  parseInput,
  type = "text",
  onBlur,
  onChange = (value) => value,
  submitOnChange = false,
}: CellInputProps<D, V>) => {
  const [value, setValue] = useState(() => parseValue((cell.initialValue as V) ?? cell.value))

  /**
   * Indicate whether or not the component is unmounting due to cell.onValueChange
   * being fired on "Enter" press. In these cases we don't want to fire another save on blur.
   */
  const unmounting = useRef(false)

  const handleSubmit = (finalValue = value) => {
    cell.onValueChange(parseInput ? parseInput(finalValue) : finalValue)
  }

  const handleCancel = () => {
    cell.onCancelEditing()
  }

  const handleClick = () => {
    cell.setEditMode("normal")
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      handleCancel()
      unmounting.current = true
      cell.focus?.()
    } else if (e.key === "Enter") {
      handleSubmit()
      unmounting.current = true
    }
  }

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    const newValue = onChange(value)
    setValue(newValue)
    if (submitOnChange) handleSubmit(value)
  }

  const handleBlur = () => {
    onBlur?.()
    !unmounting.current && handleSubmit()
  }

  return (
    <input
      autoFocus
      className={classNames(styles.input, className)}
      onBlur={handleBlur}
      onChange={handleChange}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      type={type}
      value={value}
      {...cell.getAlignmentProps?.()}
    />
  )
}
