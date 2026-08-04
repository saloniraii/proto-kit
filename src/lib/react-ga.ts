import ReactGA from "react-ga"

/**
 * @module react-ga google analytics wrapper
 * All functions are configured to only fire in production.
 */

export const initialize: (typeof ReactGA)["initialize"] = (...args) => {
  // @ts-ignore TS has trouble with the lib's overloads on this function
  if (import.meta.env.PROD) ReactGA.initialize(...args)
}

export const pageview: (typeof ReactGA)["pageview"] = (...args) => {
  if (import.meta.env.PROD) ReactGA.pageview(...args)
}

export const set: (typeof ReactGA)["set"] = (...args) => {
  if (import.meta.env.PROD) ReactGA.set(...args)
}
