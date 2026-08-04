export interface ColumnOrderOptions {
  /** Enables/disables column reordering for all columns. */
  enableColumnReordering: boolean
}

export interface ColumnOrderColumnDef {
  /** Enables/disables column reordering for this column. */
  enableReordering?: boolean
}

export interface ColumnOrderInstance {
  /** Move column to the specified index by updating the `columnOrder` state. */
  moveColumn: (columnId: string, index: number) => void
  /** Move column to the right of the specified column by updating the `columnOrder` state. */
  moveColumnAfter: (columnId: string, afterColumnId: string) => void
}

export interface ColumnOrderColumn {
  /** Whether or not this column can be reordered. */
  getCanReorder: () => boolean
}
