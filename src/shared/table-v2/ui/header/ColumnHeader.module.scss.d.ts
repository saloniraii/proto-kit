export type Styles = {
  clip: string
  column_header: string
  column_header_cell: string
  "column-header": string
  "column-header-cell": string
  columnHeader: string
  columnHeaderCell: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
