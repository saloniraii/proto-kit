import React from "react"
import CheckMarkIcon from "shared/icons/basic/check-mark.svg?react"
import CircleBlockIcon from "shared/icons/basic/circle-block.svg?react"
import { Spinner } from "shared/loaders/Spinner"
import { useTranslation } from "src/i18n"
import { Button } from "./Button"

type EditButtonProps = {
  canSave?: boolean
  isSaving?: boolean
  onCancel: () => void
  onSave: () => void
}

export const EditButton = ({ canSave = true, isSaving, onCancel, onSave }: EditButtonProps) => {
  const { t: tCommon } = useTranslation("common")

  if (isSaving) {
    return (
      <Button disabled leadingIcon={Spinner}>
        {tCommon("Saving")}
      </Button>
    )
  }

  return (
    <>
      <Button leadingIcon={CircleBlockIcon} onClick={onCancel} priority="secondary" tone="positive">
        {tCommon("Cancel")}
      </Button>
      <Button
        disabled={!canSave}
        leadingIcon={CheckMarkIcon}
        onClick={onSave}
        priority="primary"
        tone="positive"
      >
        {tCommon("Save")}
      </Button>
    </>
  )
}
