import React, { ReactNode, useEffect, useRef, useState } from "react"
import classnames from "classnames"
import { HeaderProps } from "react-table"
import { ColumnHeader } from "shared/table"
import { ColumnHeaderInputProps } from "./ColumnHeaderInput"
import styles from "./EditableColumnHeader.module.scss"

export type EditableColumnHeaderProps<D extends object> = HeaderProps<D> &
  Optional<ColumnHeaderInputProps<D>, "onChange"> &
  Omit<ColumnHeaderInputProps<D>, "value"> & {
    autoFocus?: boolean
    children?: ReactNode
    className?: string
    defaultValue?: string
    editEventType?: "click" | "doubleClick"
    icon?: ReactNode
    readOnly?: boolean
  }

export const EditableColumnHeader = <D extends object>({
  className,
  defaultValue = "",
  editEventType,
  error,
  loading,
  onCancel,
  onChange,
  onSubmit,
  placeholder,
  readOnly,
  autoFocus = false,
  validationSchema,
  ...props
}: EditableColumnHeaderProps<D>) => {
  const [isEditing, setIsEditing] = useState(autoFocus)
  const [value, setValue] = useState(defaultValue)
  const inputRef = useRef<HTMLInputElement>(null)

  const shouldEditOnSingleClick = editEventType === "click"

  const handleChange = (value: string) => {
    setValue(value)
    onChange?.(value)
  }

  const handleReset = () => {
    setValue(defaultValue)
    setIsEditing(false)
  }

  const handleSubmit = (value: string) => {
    return Promise.resolve(onSubmit(value)).then(handleReset)
  }

  const handleCancel = () => {
    handleReset()
    onCancel?.()
  }

  useEffect(() => {
    if (isEditing) {
      setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 10)
    }
  }, [isEditing])

  if (readOnly) return <ColumnHeader {...props} />

  return isEditing ? (
    <ColumnHeader.Input
      {...props}
      error={error}
      loading={loading}
      onCancel={handleCancel}
      onChange={handleChange}
      onSubmit={handleSubmit}
      placeholder={placeholder}
      ref={inputRef}
      validationSchema={validationSchema}
      value={value}
    />
  ) : (
    <ColumnHeader
      {...props}
      className={classnames(styles.editableHeader, className)}
      {...(shouldEditOnSingleClick
        ? { onClick: () => setIsEditing(true) }
        : { onDoubleClick: () => setIsEditing(true) })}
    />
  )
}
