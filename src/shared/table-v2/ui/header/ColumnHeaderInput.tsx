import React, {
  ChangeEvent,
  FocusEvent,
  forwardRef,
  HTMLAttributes,
  KeyboardEvent,
  Ref,
} from "react"
import classNames from "classnames"
import { ErrorPopover } from "shared/feedback/ErrorPopover"
import { Spinner } from "shared/loaders/Spinner"
import { InputContainer } from "../common"
import styles from "./ColumnHeaderInput.module.scss"

type ColumnHeaderInputProps = Omit<
  HTMLAttributes<HTMLInputElement>,
  "onChange" | "onSubmit" | "value"
> & {
  autoFocus?: boolean
  className?: string
  disabled?: boolean
  error?: string
  loading?: boolean
  onCancel?: () => void
  onChange?: (value: string) => void
  onSubmit: (value: string) => void
  readOnly?: boolean
}

export const ColumnHeaderInput = forwardRef(
  (
    {
      autoFocus,
      className,
      error,
      loading,
      disabled,
      onCancel,
      onChange,
      onSubmit,
      readOnly,
      ...props
    }: ColumnHeaderInputProps,
    ref: Ref<HTMLInputElement>,
  ) => {
    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
      onChange?.(event.target.value)
    }

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "Escape") onCancel?.()
      if (event.key === "Enter") onSubmit(event.currentTarget.value)

      event.stopPropagation()
    }

    const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
      // Prevent submit when interacting with dialogs like the Designer typeahead or confirmation modals.
      const preventSubmit =
        event.relatedTarget instanceof Element && event.relatedTarget.closest("[role='dialog']")

      !preventSubmit && onSubmit(event.currentTarget.value)
    }

    return (
      <InputContainer className={classNames(styles.container, className)}>
        <input
          autoFocus={autoFocus}
          className={styles.input}
          data-cy="table-header-input"
          disabled={disabled || loading}
          onBlur={handleBlur}
          onChange={handleChange}
          onFocus={(e) => e.currentTarget.select()}
          onKeyDown={handleKeyDown}
          readOnly={readOnly}
          ref={ref}
          {...props}
        />

        {loading && (
          <div className={styles.spinner}>
            <Spinner color="grey500" size="small" />
          </div>
        )}

        {error && <ErrorPopover errors={[error]} />}
      </InputContainer>
    )
  },
)
