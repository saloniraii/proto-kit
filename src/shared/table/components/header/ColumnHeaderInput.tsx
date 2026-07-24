import React, { ChangeEvent, FocusEvent, forwardRef, KeyboardEvent, Ref, useState } from "react"
import { HeaderProps } from "react-table"
import { ErrorPopover } from "shared/feedback/ErrorPopover"
import { AnimatedEllipses } from "shared/loaders/AnimatedEllipses"
import { ColumnSnapshot } from "./ColumnSnapshot"
import styles from "./ColumnHeaderInput.module.scss"

export type ColumnHeaderInputProps<D extends object> = HeaderProps<D> & {
  allowBlurEmpty?: boolean
  autoFocus?: boolean
  error?: string
  loading?: boolean
  onCancel?: () => void
  onChange: (value: string) => void
  onSubmit: (value: string) => void | Promise<any>
  placeholder?: string
  validationSchema?: any | (() => any)
  value: string
}

const ColumnHeaderInputWithRef = <D extends object>(
  {
    autoFocus,
    allowBlurEmpty,
    column,
    error: customError,
    loading,
    onCancel,
    onChange,
    onSubmit,
    placeholder,
    validationSchema,
    value,
  }: ColumnHeaderInputProps<D>,
  ref: Ref<HTMLInputElement>,
) => {
  const [validationError, setValidationError] = useState<string>()
  const error = customError || validationError

  const validate = (value: string) => {
    if (!validationSchema) return true

    try {
      validationSchema.validateSync(value)
      setValidationError(undefined)
      return true
    } catch (err: any) {
      setValidationError(err.errors[0])
      return false
    }
  }

  const handleSubmit = () => {
    if (loading || !validate(value)) return
    onSubmit(value)
  }

  const handleBlur = (event: FocusEvent) => {
    if (value.length === 0 && allowBlurEmpty) {
      onCancel?.()
      return
    }

    const preventSubmit =
      event.relatedTarget instanceof Element && event.relatedTarget.closest("[role='dialog']")

    !preventSubmit && handleSubmit()
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { value } = event.target
    validate(value)
    onChange(value)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (loading) return
    if (event.key === "Escape") onCancel?.()
    if (event.key === "Enter") handleSubmit()
  }

  return (
    <>
      <div {...column.getHeaderProps()} className={styles.headerCell}>
        <input
          autoFocus={autoFocus}
          className={styles.input}
          data-cy="table-header-input"
          onBlur={handleBlur}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          readOnly={loading}
          ref={ref}
          value={value}
        />

        {error && <ErrorPopover errors={[error]} />}

        {loading && <AnimatedEllipses className={styles.loading} />}
      </div>

      {column.canHighlight && (
        <ColumnSnapshot
          column={column}
          portal="[data-portal='layer-1']"
          visible={column.isHighlighted}
          {...column.getHighlightedProps()}
        />
      )}
    </>
  )
}

export const ColumnHeaderInput = forwardRef(ColumnHeaderInputWithRef)
