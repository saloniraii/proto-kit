export type Styles = {
  chip: string
  dark: string
  light: string
  medium: string
  remove: string
  small: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
