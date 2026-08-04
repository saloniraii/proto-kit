export type Styles = {
  container: string
  footer: string
  header: string
  left: string
  right: string
  table: string
  table_cell: string
  table_header: string
  "table-cell": string
  "table-header": string
  tableCell: string
  tableHeader: string
  title: string
  with_footer: string
  with_header: string
  "with-footer": string
  "with-header": string
  withFooter: string
  withHeader: string
}

export type ClassNames = keyof Styles

declare const styles: Styles

export default styles
