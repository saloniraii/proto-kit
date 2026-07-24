import { KeyboardEvent } from "react"

export const handleCancel = ({
  focus,
  onCancelEditing,
}: {
  focus?: () => void
  onCancelEditing: () => void
}) => {
  onCancelEditing()
  focus?.()
}

export const handleKeyDown = ({
  e,
  focus,
  onCancelEditing,
}: {
  e: KeyboardEvent<HTMLInputElement | HTMLDivElement>
  focus?: () => void
  onCancelEditing: () => void
}) => {
  if (e.key === "Escape") {
    handleCancel({ focus, onCancelEditing })
  }

  if (e.key === "Enter") {
    focus?.()
  }
}

export const handleChange = ({
  setValue,
  value,
}: {
  setValue: React.Dispatch<React.SetStateAction<string | null>>
  value?: string | null
}) => {
  setValue(value ?? null)
}

export const handleSubmit = ({
  onValueChange,
  parseInput,
  value,
}: {
  onValueChange: (value: string | null) => void
  parseInput?: (value: string | null) => string | null
  value: string | null
}) => {
  onValueChange(parseInput ? parseInput(value) : value)
}
