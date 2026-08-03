import React, { useState } from "react"
import classNames from "classnames"
import { Button } from "design_system/Button"
import { Input } from "shared/form_fields/Input"
import { Icon } from "shared/icons/Icon"
import { Loader } from "shared/loaders/Loader"
import { useTranslation } from "src/i18n"
import { StandardModal } from "./StandardModal"
import { useModal } from "./hooks"
import styles from "./DeleteConfirmationModal.module.scss"

type DeleteConfirmationModalProps = {
  className?: string
  confirmIcon?: Icon
  confirmText: string
  icon: Icon
  message: string
  onConfirm: () => void
  showConfirmInput: boolean
  title: string
}

export const DeleteConfirmationModal = ({
  className,
  confirmIcon,
  confirmText,
  icon: Icon,
  message,
  onConfirm,
  showConfirmInput = true,
  title,
}: DeleteConfirmationModalProps) => {
  const [inputText, setInputText] = useState<string>("")
  const [loading, setLoading] = useState<boolean>(false)

  const { t: tCommon } = useTranslation("common")
  const { t: tModals } = useTranslation("shared", { keyPrefix: "modals" })

  const { hideModal } = useModal()

  const translatedDelete = tCommon("Delete")
  const disabled = showConfirmInput && inputText !== translatedDelete

  const placeholder = tCommon("Enter '{{ translatedDelete }}' to confirm deletion", {
    translatedDelete,
  })

  const handleDeleteClick = () => {
    setLoading(true)

    Promise.resolve(onConfirm()).finally(() => {
      setLoading(false)
      hideModal()
    })
  }

  return (
    <StandardModal className={classNames(styles.deleteConfirmationModal, className)} hasExitButton>
      {loading && (
        <div className={styles.loading}>
          <div>{tModals("Processing...")}</div>
          <Loader />
        </div>
      )}
      <div className={styles.row}>
        <div className={styles.left}>
          <Icon className={styles.icon} color="conch500" size="x-large" />
        </div>
        <div className={styles.right}>
          <div className={styles.title}>{title}</div>
        </div>
      </div>
      <div className={styles.row}>
        <div className={styles.left} />
        <div className={styles.right}>
          <div className={styles.message}>{message}</div>
          {showConfirmInput && (
            <Input
              className={styles.input}
              onChange={({ target }) => setInputText(target.value)}
              placeholder={placeholder}
              value={inputText}
            />
          )}
          <div className={styles.buttons}>
            <Button
              aria-label={tCommon("Cancel")}
              className={styles.button}
              onClick={hideModal}
              priority="secondary"
              tone="neutral"
            >
              {tCommon("Cancel")}
            </Button>
            <Button
              aria-label={translatedDelete}
              className={styles.button}
              disabled={disabled}
              leadingIcon={confirmIcon}
              onClick={() => handleDeleteClick()}
              priority="primary"
              tone="negative"
            >
              {confirmText ?? translatedDelete}
            </Button>
          </div>
        </div>
      </div>
    </StandardModal>
  )
}
