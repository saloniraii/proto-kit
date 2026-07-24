export const setStaticViewportWidth = () => {
  const viewportElement = document.querySelector("meta[name=viewport]")
  viewportElement?.setAttribute("content", "width=1200")
}

export const setDeviceDefaultViewportWidth = () => {
  const viewportElement = document.querySelector("meta[name=viewport]")
  viewportElement?.setAttribute("content", "width=device-width, initial-scale=1")
}
