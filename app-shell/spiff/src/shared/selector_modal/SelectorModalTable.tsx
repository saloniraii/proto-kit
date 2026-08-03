import React from "react"
import { ICellRendererParams, RowClickedEvent } from "ag-grid-community"
import { AgGridColumn, AgGridReact, AgGridReactProps } from "ag-grid-react"
import classNames from "classnames"
import { SelectedIcon } from "./SelectedIcon"
import styles from "./SelectorModalTable.module.scss"

export type SelectorModalColumn = {
  field: string
  headerName: string
}

type SelectorModalTableProps = {
  allowRowDrag?: boolean
  columns: SelectorModalColumn[]
  onRowClick: (event: RowClickedEvent) => void
  rowData: any[]
  selectedRowIds: string[]
}

export const SelectorModalTable = ({
  allowRowDrag = true,
  columns,
  onRowClick,
  rowData,
  selectedRowIds = [],
}: SelectorModalTableProps) => {
  const onGridReady = ({ api }: AgGridReactProps) => {
    if (api) {
      api.sizeColumnsToFit()
    }
  }

  return (
    <AgGridReact
      animateRows
      className={classNames("ag-theme-material", styles.selectorModalTable)}
      gridOptions={{
        suppressCellSelection: true,
      }}
      headerHeight={33}
      onGridReady={onGridReady}
      onRowClicked={onRowClick}
      rowClass={styles.row}
      rowData={rowData}
      rowDragManaged={allowRowDrag}
      rowHeight={33}
    >
      {columns.map((column, index) => (
        <AgGridColumn
          key={column.field}
          cellClass={styles.cell}
          field={column.field}
          headerName={column.headerName}
          rowDrag={allowRowDrag && index === 0}
          sortable
        />
      ))}
      <AgGridColumn
        cellRenderer={({ data }: ICellRendererParams) => (
          <SelectedIcon data={data} selectedRowIds={selectedRowIds} />
        )}
        field="id"
        headerName=""
        width={70}
      />
    </AgGridReact>
  )
}
