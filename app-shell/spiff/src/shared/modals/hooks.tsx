import { ComponentType, useCallback } from "react"
import { useDispatch } from "react-redux"
import { Icon } from "shared/icons/Icon"
import AlertTriangleIcon from "shared/icons/notifications/alert-triangle.svg?react"
import * as modalActions from "src/redux/modal/modalActions"
import ConfirmationModal, { ConfirmationModalProps } from "./ConfirmationModal"
import { DeleteConfirmationModal } from "./DeleteConfirmationModal"

export const useModal = () => {
  const dispatch = useDispatch()
  const hideModal = useCallback(() => dispatch(modalActions.hideModal()), [dispatch])
  const showModal = useCallback(
    (modalName: ComponentType<any>, options = {}) =>
      dispatch(modalActions.showModal(modalName, options)),
    [dispatch],
  )
  return {
    hideModal,
    showModal,
  }
}

export const useConfirmationModal = (options: ConfirmationModalProps) => {
  const { hideModal: hideConfirmationModal, showModal } = useModal()
  const showConfirmationModal = useCallback(
    () =>
      showModal(ConfirmationModal, {
        icon: AlertTriangleIcon,
        ...options,
      }),
    [options, showModal],
  )

  return {
    hideConfirmationModal,
    showConfirmationModal,
  }
}

export const useDeleteConfirmationModal = (
  options: ConfirmationModalProps & { confirmIcon?: Maybe<Icon>; showConfirmInput?: boolean },
) => {
  const { hideModal: hideDeleteConfirmationModal, showModal } = useModal()
  const showDeleteConfirmationModal = useCallback(
    () =>
      showModal(DeleteConfirmationModal, {
        icon: AlertTriangleIcon,
        ...options,
      }),
    [options, showModal],
  )

  return {
    hideDeleteConfirmationModal,
    showDeleteConfirmationModal,
  }
}
