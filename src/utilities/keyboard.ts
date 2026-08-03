import React from "react"

export function getIsMac(): boolean {
  const platformRegex = /\(.*\)/ // https://developer.mozilla.org/en-US/docs/Web/API/NavigatorID/userAgent#value
  const [platformInfo] = platformRegex.exec(window.navigator.userAgent) || []
  if (!platformInfo) return false
  const macRegex = /mac/i
  return macRegex.test(platformInfo)
}

/** Returns true if Cmd (MacOS) or Ctrl is pressed */
export const getHasKeyModifier = (
  event: React.KeyboardEvent | KeyboardEvent | MouseEvent,
): boolean => {
  return getIsMac() ? event.metaKey : event.ctrlKey
}
