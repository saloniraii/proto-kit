import React from "react"
import { ErrorBoundary } from "shared/error_boundary/ErrorBoundary"
import { useCoreSelector } from "src/redux/helpers"

export const ModalConductor = () => {
  const ActiveModal = useCoreSelector((state) => state.modal.activeModal)
  const modalProps = useCoreSelector((state) => state.modal.modalProps)

  return (
    ActiveModal && (
      <ErrorBoundary>
        <ActiveModal {...modalProps} />
      </ErrorBoundary>
    )
  )
}
