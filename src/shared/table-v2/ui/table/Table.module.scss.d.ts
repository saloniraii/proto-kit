export type Styles = {
  dividers: string
  empty: string
  scrollable: string
  table: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
