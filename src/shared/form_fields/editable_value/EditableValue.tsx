import React, { useState } from "react"
import classNames from "classnames"
import { useDispatch } from "react-redux"
import { Formats } from "enumerations/externalFields"
import { Select } from "shared/form_fields/Select"
import PencilCreateIcon from "shared/icons/basic/pencil-create.svg?react"
import { AnimatedEllipses } from "shared/loaders/AnimatedEllipses"
import ConfirmationModal from "shared/modals/ConfirmationModal"
import { useTranslation } from "src/i18n"
import { showModal } from "src/redux/modal/modalActions"
import { standardTablePresence } from "utilities/standardFormatter"
import { EditableDateValue } from "./EditableDateValue"

// TODO: discuss refactoring this component into individual editable "types"
//       that would use this component internally.

type EditableValueOption = {
  label: string
  value: string | boolean
}

type EditableValueProps = {
  className?: string
  confirmModal?: { message: string; show: boolean }
  disabled?: boolean
  format?: string
  label?: string
  maxDate?: string | null
  minDate?: string | null
  options?: EditableValueOption[]
  value: any
} & ChangeHandler

type ChangeHandler =
  | {
      onChange?: never
      onPersistChange: (val: Maybe<string>) => Promise<any>
    }
  | {
      onChange: (val: Maybe<string>) => void
      onPersistChange?: never
    }

export const EditableValue = ({
  className = "",
  confirmModal = { show: false, message: "" },
  format,
  label,
  maxDate,
  minDate,
  onChange,
  onPersistChange,
  options,
  value,
  disabled,
}: EditableValueProps) => {
  const dispatch = useDispatch()
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState(false)

  const { t } = useTranslation("shared", { keyPrefix: "form_fields" })

  const deselect = () => {
    setEditing(false)
    setSelected(false)
  }

  const handleKeyDown = (keyEvent: any) => {
    const { key, target } = keyEvent
    if (key === "Escape") {
      deselect()
    }
    if (key === "Enter") {
      handleChange(target?.value)
    }
  }

  const handleChange = (val: Maybe<string>) => {
    // Early exit for non-promise change handling
    if (onChange) {
      onChange(val)
      format === Formats.DATE ? setTimeout(deselect, 0) : deselect() // Dirty, nasty trick for react-datepicker which wants to keep the input focused
      return
    }

    const handleSave = () => {
      setLoading(true)
      onPersistChange(val)
        .catch((error: any) => {
          console.error(error)
        })
        .finally(() => {
          deselect()
          setLoading(false)
        })
    }

    if (confirmModal.show) {
      dispatch(
        showModal(ConfirmationModal, {
          message: confirmModal.message,
          onConfirm: handleSave,
        }),
      )
    } else if (val != value) {
      handleSave()
    } else {
      deselect()
    }
  }

  const renderInput = () => {
    if (loading) return <AnimatedEllipses />

    switch (format) {
      case Formats.DATE:
        return (
          <EditableDateValue
            maxDate={maxDate ?? ""}
            minDate={minDate ?? ""}
            onChange={handleChange}
            onDeselect={deselect}
            onEditing={() => setEditing(true)}
            value={value}
          />
        )
      case Formats.ENUM:
        return (
          <Select
            label={t("test")}
            onBlur={deselect}
            onChange={({ value }: { value: string }) => handleChange(value)}
            onClear={() => handleChange(null)}
            options={options}
            showClear
            value={value}
          />
        )
      case Formats.NUMBER:
        return (
          <input
            autoFocus
            className="numeric-input"
            defaultValue={value}
            onBlur={(element) => handleChange(element?.target?.value)}
            onKeyDown={handleKeyDown}
            type="number"
          />
        )
      default:
        return (
          <input
            autoFocus
            className="text-input"
            defaultValue={value}
            onBlur={(element) => handleChange(element?.target?.value)}
            onKeyDown={handleKeyDown}
            type="text"
          />
        )
    }
  }

  const renderValue = () => {
    const newValue = label || Array.isArray(value) ? label : value
    const val = standardTablePresence({
      value: newValue,
      zeroIsEmpty: false,
    })

    return <div className="value-container">{val}</div>
  }

  if (disabled) {
    return (
      <div className={classNames("editable-value", className, "editing-disabled")}>
        {renderValue()}
      </div>
    )
  }

  return (
    <div
      className={classNames("editable-value", className, { editing, selected })}
      data-cy="formula-editor"
      onClick={() => setSelected(true)}
      onFocus={() => setSelected(true)}
      tabIndex={selected ? undefined : 0}
    >
      {selected ? renderInput() : renderValue()}
      <PencilCreateIcon className="edit-icon" color="grey500" />
    </div>
  )
}
