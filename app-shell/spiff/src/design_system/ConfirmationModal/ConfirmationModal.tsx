import React, { ReactNode } from "react"
import classNames from "classnames"
import { StandardModal } from "shared/modals/StandardModal"
import { ModalConfirmationButtons } from "./components/ModalConfirmationButtons"
import { ModalMessage } from "./components/ModalMessage"
import { ModalTitle } from "./components/ModalTitle"
import styles from "./ConfirmationModal.module.scss"
import type { ButtonProps } from "design_system/Button"

export type ConfirmationModalProps = {
  cancelButtonText?: string
  className?: string
  confirmButtonClassName?: string
  confirmButtonText?: string
  confirmButtonTone?: ButtonProps["tone"]
  icon?: ReactNode
  message: string | JSX.Element
  messageClassName?: string
  onCancel?: () => void
  onClose?: () => void
  onConfirm?: () => void | Promise<any>
  title: string
  titleClassName?: string
  uppercaseButtons?: boolean
}

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  cancelButtonText,
  className,
  confirmButtonClassName,
  confirmButtonText,
  confirmButtonTone,
  icon,
  message,
  messageClassName,
  onCancel = () => {},
  onClose = () => {},
  onConfirm = () => {},
  title,
  titleClassName,
  uppercaseButtons = false,
}) => {
  return (
    <StandardModal
      className={classNames(styles.modal, className)}
      exitPlacementRight="10px"
      exitPlacementTop="10px"
      hasExitButton
      onRequestClose={onClose}
      shouldCloseOnOverlayClick={false}
    >
      <ModalTitle icon={icon} title={title} titleClassName={titleClassName} />
      <ModalMessage message={message} messageClassName={messageClassName} />
      <ModalConfirmationButtons
        cancelButtonText={cancelButtonText}
        confirmButtonClassName={confirmButtonClassName}
        confirmButtonText={confirmButtonText}
        confirmButtonTone={confirmButtonTone}
        onCancel={onCancel}
        onConfirm={onConfirm}
        uppercase={uppercaseButtons}
      />
    </StandardModal>
  )
}
