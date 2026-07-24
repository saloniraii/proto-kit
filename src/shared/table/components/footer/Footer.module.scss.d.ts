export type Styles = {
  cell: string
  dividers: string
  footer: string
  footer_group: string
  "footer-group": string
  footerGroup: string
  group: string
  hoverable: string
  larger_font: string
  "larger-font": string
  largerFont: string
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
