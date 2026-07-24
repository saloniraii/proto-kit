export type Styles = {
  primary: string
  search: string
  secondary: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
