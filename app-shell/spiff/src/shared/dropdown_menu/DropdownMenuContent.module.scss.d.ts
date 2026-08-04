export type Styles = {
  dark: string
  label: string
  light: string
  menu: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
