export type Styles = {
  cell: string
  dividers: string
  header_group: string
  "header-group": string
  headerGroup: string
  hoverable: string
  larger_font: string
  "larger-font": string
  largerFont: string
  portal: string
  row: string
  selectable: string
  stretchy: string
  sub_group: string
  "sub-group": string
  subGroup: string
  table: string
  with_custom_scroll: string
  "with-custom-scroll": string
  withCustomScroll: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
