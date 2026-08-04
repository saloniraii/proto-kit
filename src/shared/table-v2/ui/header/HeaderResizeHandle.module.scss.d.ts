export type Styles = {
  last: string
  resize_handle: string
  "resize-handle": string
  resizeHandle: string
  resizing: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
