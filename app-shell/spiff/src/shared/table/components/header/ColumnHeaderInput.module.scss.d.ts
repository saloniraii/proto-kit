export type Styles = {
  cell: string
  dividers: string
  header_cell: string
  "header-cell": string
  headerCell: string
  hoverable: string
  input: string
  larger_font: string
  "larger-font": string
  largerFont: string
  loading: string
  portal: string
  row: string
  selectable: string
  stretchy: string
  table: string
  with_custom_scroll: string
  "with-custom-scroll": string
  withCustomScroll: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
