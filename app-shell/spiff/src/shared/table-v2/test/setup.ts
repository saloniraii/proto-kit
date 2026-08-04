export const setupTableViewport = (width = 1024, height = 768) => {
  Object.defineProperties(HTMLElement.prototype, {
    clientHeight: { value: height },
    clientWidth: { value: width },
    getBoundingClientRect: {
      value() {
        // define getBoundingClientRect based on CSS style attributes
        const style = this instanceof Element ? getComputedStyle(this) : null
        const { height = "0", width = "0" } = style || {}
        const { clientLeft: left = 0, clientTop: top = 0 } = this
        return new DOMRect(left, top, parseInt(width, 10), parseInt(height, 10))
      },
    },
    scrollHeight: {
      get() {
        const bodyHeight = this.style.getPropertyValue("--body-height")
        return Math.max(parseInt(bodyHeight, 10), this.clientHeight)
      },
    },
    scrollTo: {
      value(options: ScrollToOptions) {
        if (options.left) this.scrollLeft = options.left
        if (options.top) this.scrollTop = options.top
      },
    },
    scrollWidth: {
      get() {
        const bodyWidth = this.style.getPropertyValue("--body-width")
        return Math.max(parseInt(bodyWidth, 10), this.clientWidth)
      },
    },
  })
}
