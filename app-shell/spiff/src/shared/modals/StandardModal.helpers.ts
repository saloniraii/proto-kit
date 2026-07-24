import Modal from "react-modal"

export const getModalProps = (incomingModalProps: object) => {
  const defaultModalProps = {
    closeTimeoutMS: 150,
    isOpen: true,
    shouldCloseOnOverlayClick: true,
    shouldCloseOnEsc: true,
  }

  return { ...defaultModalProps, ...incomingModalProps }
}

export const getModalStyle = (
  style: Modal.Styles | undefined,
  hasOverlay: boolean,
): Modal.Styles => {
  // zIndex must be an inline style so that it will override the library,
  // but can also be overridden with !important for custom modals.
  const defaultStyles: Modal.Styles = {
    overlay: {
      backgroundColor: hasOverlay ? "rgba(255, 255, 255, 0.40)" : "transparent",
      zIndex: 9999,
    },
  }

  return { ...defaultStyles, ...style }
}
