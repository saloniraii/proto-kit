export type Styles = {
  dark: string
  light: string
  menu: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
