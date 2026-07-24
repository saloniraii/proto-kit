import React, { useCallback, useEffect } from "react"
import { Action, Location } from "history"
import { useDispatch } from "react-redux"
import { useHistory } from "react-router-dom"
import { ConfirmationModalProps } from "design_system/ConfirmationModal/ConfirmationModal"
import AlertTriangleIcon from "shared/icons/notifications/alert-triangle.svg?react"
import { ConfirmationModal } from "src/design_system/ConfirmationModal"
import { useTranslation } from "src/i18n"
import { showModal } from "src/redux/modal/modalActions"
import { getPath } from "./useBlockNavigation.helpers"

type modalProps = {
  onCancel?: (location: Location, action: Action) => void
  onConfirm?: (location: Location, action: Action) => void
  props?: Partial<ConfirmationModalProps>
  shouldBlock: boolean // if true, block navigation and window close/reload
}

export const useBlockNavigation = ({ onCancel, onConfirm, props, shouldBlock }: modalProps) => {
  const history = useHistory()
  const dispatch = useDispatch()
  const { t } = useTranslation("designer", { keyPrefix: "formula" })

  const handleRedirect = useCallback(
    (location: Location, action: Action) => {
      if (action === "PUSH") {
        history.push(location)
      } else {
        history.replace(location)
      }
    },
    [history],
  )

  useEffect(() => {
    if (shouldBlock) {
      const unblock = history.block((location, action) => {
        const isSamePath = getPath(location) === getPath(history.location)

        if (isSamePath) return

        const handleConfirm = () => {
          unblock()
          if (onConfirm) {
            onConfirm(location, action)
          } else {
            handleRedirect(location, action)
          }
        }

        const handleCancel = () => {
          if (onCancel) {
            unblock()
            onCancel(location, action)
          }
        }

        dispatch(
          showModal(ConfirmationModal, {
            cancelButtonText: t("Keep editing"),
            confirmButtonText: t("Continue"),
            icon: <AlertTriangleIcon color="coral500" size="x-large" />,
            message: t(
              "You have unsaved changes. Are you sure you want to continue without saving?",
            ),
            title: t("Discard changes?"),
            ...props,
            onCancel: handleCancel,
            onConfirm: handleConfirm,
          }),
        )
        return false
      })

      const handleBeforeUnload = (event: BeforeUnloadEvent) => {
        const prompt = t("Any unsaved changes will be lost.")
        event.preventDefault()
        event.returnValue = prompt
        return prompt
      }

      window.addEventListener("beforeunload", handleBeforeUnload)

      // unmount
      return () => {
        unblock()
        window.removeEventListener("beforeunload", handleBeforeUnload)
      }
    }
  }, [dispatch, handleRedirect, history, onCancel, onConfirm, props, shouldBlock, t])
}
