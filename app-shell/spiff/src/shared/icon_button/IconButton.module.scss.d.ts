export type Styles = {
  icon: string
  icon_button: string
  "icon-button": string
  iconButton: string
  medium: string
  small: string
  with_border: string
  "with-border": string
  withBorder: string
  x_small: string
  "x-small": string
  xSmall: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
