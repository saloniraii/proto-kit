export type Styles = {
  body: string
  canvas: string
  center: string
  column: string
  footer: string
  header: string
  index_column: string
  "index-column": string
  indexColumn: string
  left: string
  right: string
  row: string
  row_checkbox_column: string
  "row-checkbox-column": string
  rowCheckboxColumn: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
