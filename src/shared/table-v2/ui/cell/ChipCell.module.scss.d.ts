export type Styles = {
  chip: string
  dark: string
  error: string
  light: string
  scuba: string
  success: string
  warning: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
