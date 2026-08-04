import React, { ReactNode } from "react"
import classNames from "classnames"
import CircleCheckedIcon from "shared/icons/basic/circle-checked.svg?react"
import AlertOctagonIcon from "shared/icons/notifications/alert-octagon.svg?react"
import AlertTriangleIcon from "shared/icons/notifications/alert-triangle.svg?react"
import InfoIcon from "shared/icons/notifications/info.svg?react"
import { ToastContentProps, ToastThemes, ToastTypes } from "./types"

const ICONS: Record<ToastTypes, null | Record<ToastThemes, ReactNode>> = {
  error: {
    light: <AlertOctagonIcon color="coral600" />,
    dark: <AlertOctagonIcon color="coral300" />,
  },
  info: {
    light: <InfoIcon color="scuba600" />,
    dark: <InfoIcon color="scuba300" />,
  },
  success: {
    light: <CircleCheckedIcon color="bahamas600" />,
    dark: <CircleCheckedIcon color="bahamas300" />,
  },
  warning: {
    light: <AlertTriangleIcon color="coral600" />,
    dark: <AlertTriangleIcon color="coral300" />,
  },
}

export const ToastContent = ({
  message,
  theme = "light",
  type = "success",
  iconEnabled = true,
  customIcon,
  footer,
  toastContentClassname,
}: ToastContentProps) => {
  const icon = customIcon || ICONS[type]?.[theme]

  return (
    <>
      <div className={classNames("toast-content", toastContentClassname)}>
        {iconEnabled && icon}
        <div className="toast-message">
          {message}
          {footer && <div className="toast-footer">{footer}</div>}
        </div>
      </div>
    </>
  )
}
