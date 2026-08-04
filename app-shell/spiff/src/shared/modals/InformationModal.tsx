import React from "react"
import { useDispatch } from "react-redux"
import { Button } from "design_system/Button"
import { Icon } from "shared/icons/Icon"
import { StandardModal } from "shared/modals/StandardModal"
import { hideModal } from "src/redux/modal/modalActions"

type InformationModalProps = {
  confirmText?: string
  icon?: Icon
  message: string | JSX.Element
  showConfirm?: boolean
  title?: string
}

const InformationModal = ({
  confirmText = "Sounds good!",
  icon: Icon,
  message,
  showConfirm = true,
  title,
}: InformationModalProps) => {
  const dispatch = useDispatch()

  return (
    <StandardModal className="information-modal">
      {Icon && (
        <div className="icon">
          <Icon size="x-large" />
        </div>
      )}
      {title && <div className="title">{title}</div>}
      <div className="message">{message}</div>
      <div className="buttons">
        {showConfirm && (
          <Button
            // TODO: look into using a render prop for StandardModal children so that
            // we can pass onRequestClose here
            className="confirm"
            data-cy="confirm"
            onClick={() => dispatch(hideModal())}
            size="large"
          >
            {confirmText}
          </Button>
        )}
      </div>
    </StandardModal>
  )
}

// eslint-disable-next-line import/no-default-export -- This component is lazy loaded.
export default InformationModal
