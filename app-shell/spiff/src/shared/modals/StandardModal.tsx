import React from "react"
import classNames from "classnames"
import Modal from "react-modal"
import { useDispatch } from "react-redux"
import { ErrorBoundary } from "shared/error_boundary/ErrorBoundary"
import XMarkIcon from "shared/icons/basic/x-mark.svg?react"
import { hideModal } from "src/redux/modal/modalActions"
import { getModalProps, getModalStyle } from "./StandardModal.helpers"
import styles from "./StandardModal.module.scss"

interface StandardModalBaseProps {
  children: React.ReactNode
  className?: string
  colorTheme?: "light" | "dark"
  exitButtonIcon?: React.ReactNode
  exitPlacementRight?: string
  exitPlacementTop?: string
  hasExitButton?: boolean
  hasOverlay?: boolean
  onRequestClose?: () => void
}

export type StandardModalProps = StandardModalBaseProps & Partial<Modal.Props>

export const StandardModal = ({
  children,
  className,
  colorTheme = "light",
  style = {},
  exitButtonIcon,
  exitPlacementRight = "15px",
  exitPlacementTop = "15px",
  hasExitButton = true,
  hasOverlay = true,
  onRequestClose = () => {},
  ...incomingModalProps
}: StandardModalProps) => {
  const dispatch = useDispatch()

  const handleClose = () => {
    dispatch(hideModal())
    onRequestClose()
  }

  const modalProps = getModalProps(incomingModalProps)
  const modalStyle = getModalStyle(style, hasOverlay)

  return (
    <Modal
      {...modalProps}
      appElement={document.getElementById("root") || undefined}
      className={classNames(styles.standardModal, "standard-modal", className, styles[colorTheme])}
      onRequestClose={handleClose}
      style={modalStyle as Modal.Styles}
      testId="standard-modal"
    >
      {hasExitButton && (
        <button
          className={classNames("exit", styles.exit)}
          data-cy="exit"
          onClick={handleClose}
          style={{ top: exitPlacementTop, right: exitPlacementRight }}
        >
          {exitButtonIcon || (
            <XMarkIcon color={colorTheme === "light" ? "grey900" : "grey050"} size="large" />
          )}
        </button>
      )}
      <ErrorBoundary>{children}</ErrorBoundary>
    </Modal>
  )
}
