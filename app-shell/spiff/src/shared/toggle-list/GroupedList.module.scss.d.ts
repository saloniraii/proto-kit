export type Styles = {
  dropdown: string
  header: string
  name: string
  selected: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
