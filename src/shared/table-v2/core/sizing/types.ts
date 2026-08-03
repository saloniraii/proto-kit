export interface ColumnFlexSizingColumnDef {
  /**
   * The flex grow factor for the column, which specifies how much of the table's positive free
   * space, if any, should be assigned to the column's size.
   */
  flex?: number
}

export interface ColumnFlexSizingTableState {
  columnFlexSizing: Record<string, number>
}

export interface ColumnFlexSizingInstance {
  /** Set the initial flex-sizing for columns depending on the available space. */
  updateFlexSizing: () => void
}
