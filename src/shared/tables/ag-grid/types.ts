import { RowNode, ValueFormatterParams } from "ag-grid-community"

export type CellFormatter = ValueFormatterParams

export type ColumnFilterType = boolean | "date" | "number" | "set" | "text"

export type Column<T> = (
  | { field: string; getValue?: never; renderer?: never }
  | { field?: never; getValue: (row: T) => unknown; renderer?: never }
  | {
      field?: never
      getValue?: never
      renderer: (props: ColumnRendererProps<T>) => Maybe<JSX.Element>
    }
) & {
  alignment?: "left" | "right"
  cellClass?: string
  cellClassRules?: any // TODO: Add better type, maybe: <Record<symbol, () => void | string>
  checkboxSelection?: boolean
  filter?: ColumnFilterType
  flex?: number
  formatter?: (params: CellFormatter) => string
  header?: string
  headerCheckboxSelection?: boolean
  headerClass?: string
  headerComponent?: any
  headerComponentParams?: any
  hidden?: boolean
  maxWidth?: number
  minWidth?: number
  pinned?: "left" | "right"
  rendererParams?: never
  resizable?: boolean
  sort?: "desc" | "asc"
  sortFunc?: (
    valueA: any,
    valueB: any,
    nodeA: RowNode,
    nodeB: RowNode,
    isInverted: boolean,
  ) => number
  sortable?: boolean
  suppressMovable?: boolean
  suppressSizeToFit?: boolean
  unSortIcon?: boolean
  width?: number
}

export type ColumnRendererProps<T> = {
  data: T
}

export type ServerSideParams = {
  context?: any
  endRow: number
  searchTerm?: string
  startRow: number
}
