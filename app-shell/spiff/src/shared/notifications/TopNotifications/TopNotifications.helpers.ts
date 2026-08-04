const MIN_HEIGHT = 60

export const setupStyles = (height: number, position: React.CSSProperties["position"]) => {
  height = height >= MIN_HEIGHT || height === 0 ? height : MIN_HEIGHT

  const styles = `
    .top-notifications { height: ${height}px; }
    .drawer-slider.top { top: -${height}px; height: ${height}px; }
    .content { position: ${position}; }
    body {
      transform: translateY(${height}px);
      height: calc(100% - ${height}px);
    }
    .react-datepicker-popper,
    [data-radix-popper-content-wrapper] {
      top: -${height}px !important;
    }
  `
  addStyles(styles)
}

const addStyles = (css: string) => {
  const style = document.createElement("style")
  style.type = "text/css"
  style.appendChild(document.createTextNode(css))
  document.head.appendChild(style)
  return style
}
