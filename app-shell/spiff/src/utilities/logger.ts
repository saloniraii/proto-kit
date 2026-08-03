import { reportError } from "shared/error_boundary/reportError"

export const logAndNotifyError = (
  error: Error | string,
  extraNoticeDetails: Record<string, any> = {},
) => {
  reportError(error, {
    ...extraNoticeDetails,
    context: {
      ...extraNoticeDetails.context,
      // To help us track down where errors are coming from
      logAndNotifyError: true,
    },
  })
}

/** DEV mode only call to console.debug */
export const debug = (...args: any[]) => {
  if (import.meta.env.DEV) {
    // eslint-disable-next-line no-console
    console.debug(...args)
  }
}

/** DEV mode only call to console.error */
export const error = (...args: any[]) => {
  if (import.meta.env.DEV) {
    // eslint-disable-next-line no-console
    console.error(...args)
  }
}

/** DEV mode only call to console.log */
export const log = (...args: any[]) => {
  if (import.meta.env.DEV) {
    // eslint-disable-next-line no-console
    console.log(...args)
  }
}

/** DEV mode only call to console.warn */
export const warn = (...args: any[]) => {
  if (import.meta.env.DEV) {
    // eslint-disable-next-line no-console
    console.warn(...args)
  }
}
