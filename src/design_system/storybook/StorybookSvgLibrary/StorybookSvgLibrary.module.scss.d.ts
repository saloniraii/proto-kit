export type Styles = {
  categories: string
  container: string
  items: string
  label: string
  search: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
