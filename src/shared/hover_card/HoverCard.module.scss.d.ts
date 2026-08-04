export type Styles = {
  card: string
  children: string
  content: string
  dark: string
  header: string
  light: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
