export type Styles = {
  dark: string
  group: string
  light: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
