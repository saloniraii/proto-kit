import { ReactNode } from "react"

export type ToastTypes = "success" | "error" | "info" | "warning"

export type ToastThemes = "light" | "dark"

export type ToastContentProps = {
  customIcon?: ReactNode
  footer?: ReactNode | string
  iconEnabled?: boolean
  message: ReactNode | string
  size?: "auto" | "medium" | "short" | "small"
  theme?: ToastThemes
  toastContentClassname?: string
  type?: ToastTypes
}
