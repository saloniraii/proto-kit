import React, { ReactNode } from "react"
import classNames from "classnames"
import { toast, ToastOptions } from "react-toastify"
import { ToastContent } from "./ToastContent"
import { ToastContentProps } from "./types"

/**
 * Renders a toast with a message.
 * @example
 * makeToast({message: "Your plan was saved."})
 */

export const makeToast = (toastContentProps: ToastContentProps, toastOptions?: ToastOptions) => {
  return toast(<ToastContent {...toastContentProps} />, {
    ...toastOptions,
    autoClose: toastOptions?.autoClose ?? 5000,
    className: classNames(toastContentProps.theme, toastContentProps.size, toastOptions?.className),
    closeButton: toastOptions?.closeButton || false,
    hideProgressBar: toastOptions?.hideProgressBar || true,
    position: toastOptions?.position || toast.POSITION.BOTTOM_CENTER,
  })
}

/**
 * Uses promise to render toast with different messages depending on the status.
 *
 * If you want to coundown the number of promises in the toast use: <PromiseCountdownMessage>
 * @example
 * makePromiseToast(
 *   { size: "small", theme: "dark" },
 *   combinedPromise,
 *   <PromiseCountdownMessage message="Pending" promises={arrayOfPromises} />,
 *   "Success",
 *   "Failed",
 *   { closeButton: true, position: "bottom-right" },
 * )
 */
export const makePromiseToast = (
  toastContentProps: Omit<ToastContentProps, "message" | "iconEnabled">,
  promise: Promise<any>,
  pending: ReactNode,
  success: string,
  error: string,
  toastOptions?: ToastOptions,
  customIcon?: string,
): void => {
  toast.promise(
    promise,
    {
      pending: {
        render() {
          return (
            <ToastContent
              {...toastContentProps}
              customIcon={customIcon}
              iconEnabled={!!customIcon}
              message={pending}
            />
          )
        },
      },
      success: {
        render() {
          return (
            <ToastContent
              {...toastContentProps}
              iconEnabled
              message={success}
              theme="light"
              type="success"
            />
          )
        },
        icon: false,
      },
      error: {
        render() {
          return <ToastContent {...toastContentProps} iconEnabled={false} message={error} />
        },
        icon: false,
      },
    },
    {
      ...toastOptions,
      autoClose: toastOptions?.autoClose ?? 5000,
      className: classNames(
        toastContentProps.theme,
        toastContentProps.size,
        toastOptions?.className,
      ),
      closeButton: toastOptions?.closeButton || false,
      hideProgressBar: toastOptions?.hideProgressBar || true,
      position: toastOptions?.position || toast.POSITION.BOTTOM_CENTER,
    },
  )
}
