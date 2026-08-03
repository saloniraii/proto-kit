import React, { ReactNode, useState } from "react"
import classNames from "classnames"
import { useDispatch } from "react-redux"
import { Button } from "design_system/Button"
import { Icon, IconProps } from "shared/icons/Icon"
import { Loader } from "shared/loaders/Loader"
import { StandardModal, StandardModalProps } from "shared/modals/StandardModal"
import { useTranslation } from "src/i18n"
import { hideModal } from "src/redux/modal/modalActions"

/**
 * This modal is used to confirm actions before performing them (like delete)
 * The title, message and icon are configurable
 * There are confirm and cancel buttons:
 *  - the text can be modified for each
 *  - if the onConfirm handler returns a promise, a loading indicator will be shown
 *    until the promise is resolved
 *  - only the standard "Cancel" and "Confirm" text will be translated by this component, custom
 *  button text needs to be translated prior to passing in.
 *  TODO: look into abstracting the `listItems` prop
 */

export type ConfirmationModalProps = {
  cancelText?: string
  children?: JSX.Element
  className?: string
  confirmClass?: string
  confirmText?: string
  exitButton?: boolean
  header?: ReactNode
  hideOnCancel?: boolean
  hideOnConfirm?: boolean
  icon?: Icon
  iconProps?: IconProps
  listItems?: ReactNode[]
  message?: ReactNode
  onCancel?: () => any
  onConfirm?: () => any
  showCancel?: boolean
  theme?: "green" | "sunrise"
  title?: ReactNode | ((loading: boolean) => ReactNode)
} & Pick<StandardModalProps, "onRequestClose">

const ConfirmationModal = ({
  cancelText = "Cancel",
  children,
  className,
  confirmText = "Confirm",
  exitButton = true,
  header = null,
  hideOnCancel = true,
  hideOnConfirm = true,
  icon: Icon,
  iconProps,
  listItems = [],
  message,
  onCancel = () => {},
  onConfirm = () => {},
  onRequestClose = () => {},
  showCancel = true,
  title,
}: ConfirmationModalProps) => {
  const [loading, setLoading] = useState(false)
  const dispatch = useDispatch()
  const { t } = useTranslation("shared", { keyPrefix: "modals" })
  const { t: tCommon } = useTranslation("common")

  return (
    <StandardModal
      className={classNames("confirmation-modal", className)}
      hasExitButton={exitButton}
      onRequestClose={onRequestClose}
    >
      {header}
      {Icon && (
        <div className="confirmation-modal-icon" data-cy="icon">
          <Icon size="x-large" {...iconProps} />
        </div>
      )}

      {title && (
        <div className="confirmation-modal-title" data-cy="title">
          {typeof title === "function" ? title(loading) : title}
        </div>
      )}

      {loading ? (
        <div className="loading-content" data-cy="loading-content">
          <h3 className="title" data-cy="title">
            {t("Processing...")}
          </h3>
          <Loader />
        </div>
      ) : (
        <>
          {children || (
            <div className="confirmation-modal-message" data-cy="message">
              {message}
            </div>
          )}
          {listItems.length ? <ListItems items={listItems} /> : null}
          <div className="confirmation-modal-buttons" data-cy="buttons">
            <Button
              onClick={() => {
                setLoading(true)
                // Works with promise or value
                // Return a promise from onConfirm to provide a loading status
                Promise.resolve(onConfirm()).then(() => {
                  setLoading(false)
                  hideOnConfirm && dispatch(hideModal())
                })
              }}
              size="medium"
              uppercase
            >
              {confirmText === "Confirm" ? t("Confirm") : confirmText}
            </Button>
            {showCancel && (
              <Button
                onClick={() => {
                  // Works with promise or value
                  Promise.resolve(onCancel()).then(() => {
                    hideOnCancel && dispatch(hideModal())
                  })
                }}
                priority="tertiary"
                size="medium"
                tone="neutral"
                uppercase
              >
                {cancelText === "Cancel" ? tCommon("Cancel") : cancelText}
              </Button>
            )}
          </div>
        </>
      )}
    </StandardModal>
  )
}

// eslint-disable-next-line import/no-default-export -- This component is lazy loaded.
export default ConfirmationModal

// private --------------------------------------------------------------------------

type ListItemProps = {
  items: ReactNode[]
}

// This seems too specific for a confirmation modal
// Maybe we change it to AdditionalContent and pass it in?
const ListItems = ({ items }: ListItemProps) => {
  return (
    <div className="confirmation-modal-list" data-cy="list">
      {items.map((item) => (
        <div key="item" className="confirmation-modal-list-item" data-cy="list-item">
          {item}
        </div>
      ))}
    </div>
  )
}
