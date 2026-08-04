export type Styles = {
  clear: string
  dark: string
  hide_icon: string
  "hide-icon": string
  hideIcon: string
  icon: string
  input: string
  large: string
  light: string
  medium: string
  root: string
  small: string
  square: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
