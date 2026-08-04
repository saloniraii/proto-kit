import React, { useEffect, useMemo, useState } from "react"
import {
  ColDef,
  ColumnApi,
  ColumnMovedEvent,
  ColumnResizedEvent,
  ColumnVisibleEvent,
  ComponentStateChangedEvent,
  DragStoppedEvent,
  FilterChangedEvent,
  FirstDataRenderedEvent,
  GridApi,
  GridColumnsChangedEvent,
  GridOptions,
  GridReadyEvent,
  IGetRowsParams,
  RowClickedEvent,
  RowDataChangedEvent,
  SelectionChangedEvent,
  ValueGetterParams,
  AgGridEvent,
} from "ag-grid-community"
import { AgGridReact } from "ag-grid-react"
import classnames from "classnames"
import { useDebouncedState } from "shared/hooks"
import { SearchInput } from "shared/search/SearchInput"
import { columnFilterType, getSortMap, ColumnSortDetails } from "shared/tables/ag-grid/helpers"
import { useTranslation } from "src/i18n"
import { PageInfo } from "types"
import { Column, ServerSideParams } from "./types"
import styles from "./Table.module.scss"

type TableProps<T> = {
  FrameworkComponents?: any // TODO: Type this
  cacheBlockSize?: number
  className?: string
  columns: Column<T>[]
  context?: any
  /**
   * CAUTION: Could cause issues if using custom cell renders.
   * Use if columns defs need to be updated after initial render
   * TODO: Remove once AG-Grid fixes issue.
   * https://github.com/ag-grid/ag-grid/issues/4705
   */
  defaultColDef?: ColDef
  dynamicColumns?: boolean
  enableFiltering?: boolean
  getImmutableRowId?: (row: T) => string
  getRowClass?: (row: T) => string
  headerHeight?: number
  onColumnMoved?: (columnMovedEvent: ColumnMovedEvent) => void
  onColumnResized?: (columnResizedEvent: ColumnResizedEvent) => void
  onColumnVisible?: (columnVisibleEvent: ColumnVisibleEvent) => void
  onColumnsChanged?: (gridColumnsChangedEvent: GridColumnsChangedEvent) => void
  onComponentStateChanged?: (componentStateChangedEvent: ComponentStateChangedEvent) => void
  onDragStopped?: (dragStoppedEvent: DragStoppedEvent) => void
  onFilterChanged?: (filterChangedEvent: FilterChangedEvent) => void
  onFirstDataRendered?: (firstDataRenderedEvent: FirstDataRenderedEvent) => void
  onRowClicked?: (rowClickedEvent: RowClickedEvent) => void
  onRowDataChanged?: (rowDataChangedEvent: RowDataChangedEvent) => void
  onSelectionChange?: (selectedRows: T[]) => void
  onSortChange?: (sorting: Record<string, ColumnSortDetails>) => void
  onTableReady?: (tableReadyEvent: GridReadyEvent) => void
  options?: GridOptions
  /**
   * Set the columns resize strategy.
   *
   * - fit: adjust size to fit the grid horizontally
   * - auto: auto size based on contents (including headers)
   * - value: auto size based on contents
   */
  resize?: "fit" | "auto" | "value"
  rowHeight?: number
  rowSelection?: "single" | "multiple"
  suppressMenuHide?: boolean
  suppressNoRowsOverlay?: boolean
  suppressRowClickSelection?: boolean
  title?: string
  titleAs?: "h2" | "h3" | "h4" | "h5" | "span"
}

type ClientSideTableProps<T> = {
  fetchRows?: never
  rows: T[]
}

type ServerSideTableProps<T> = {
  fetchRows: (
    params: ServerSideParams,
  ) => Promise<Partial<PageInfo> & { rows: T[]; totalRows?: number }>
  rows?: never
}

type Props<T> = TableProps<T> & (ClientSideTableProps<T> | ServerSideTableProps<T>)

export const Table = <T extends {} = any>({
  cacheBlockSize,
  className,
  columns,
  context,
  defaultColDef = { resizable: true },
  dynamicColumns = false,
  enableFiltering,
  fetchRows,
  FrameworkComponents,
  getImmutableRowId,
  getRowClass,
  headerHeight = 45,
  onColumnMoved,
  onColumnResized,
  onColumnVisible,
  onColumnsChanged,
  onComponentStateChanged,
  onDragStopped,
  onFilterChanged,
  onFirstDataRendered,
  onRowClicked,
  onRowDataChanged,
  onSelectionChange,
  onTableReady,
  onSortChange,
  options = {},
  resize,
  rowHeight = 32,
  rows,
  rowSelection,
  suppressMenuHide = false,
  suppressNoRowsOverlay = false,
  suppressRowClickSelection,
  title,
  titleAs: Title = "span",
}: Props<T>) => {
  const { t } = useTranslation("shared", { keyPrefix: "tables" })

  const [gridApi, setGridApi] = useState<GridApi>()
  const [cursor, setCursor] = useState<Maybe<string>>()
  const [totalCount, setTotalCount] = useState<number>()
  const [rowCount, setRowCount] = useState<number>()
  const [searchTerm, setSearchTerm] = useDebouncedState("", 500)

  const isServerSide = Boolean(fetchRows)

  const handleGridReady = (gridReadyEvent: GridReadyEvent) => {
    if (onTableReady) {
      onTableReady(gridReadyEvent)
    }
    setGridApi(gridReadyEvent.api)
  }

  const handleComponentStateChange = (stateChangedEvent: ComponentStateChangedEvent) => {
    if (onComponentStateChanged) {
      onComponentStateChanged(stateChangedEvent)
    }
  }

  const handleColumnsChanged = (columnsChangedEvent: GridColumnsChangedEvent) => {
    if (onColumnsChanged) {
      onColumnsChanged(columnsChangedEvent)
    }
  }

  const handleColumnMoved = (columnMovedEvent: ColumnMovedEvent) => {
    if (onColumnMoved) {
      onColumnMoved(columnMovedEvent)
    }
  }

  const handleColumnVisible = (columnVisibleEvent: ColumnVisibleEvent) => {
    if (onColumnVisible) {
      onColumnVisible(columnVisibleEvent)
    }
  }

  const handleSortChanged = ({ columnApi }: AgGridEvent) => {
    const sorting = getSortMap(columnApi.getColumnState())
    if (onSortChange) {
      onSortChange(sorting)
    }
  }

  const handleColumnResized = (columnResizedEvent: ColumnResizedEvent) => {
    if (onColumnResized) {
      onColumnResized(columnResizedEvent)
    }
  }

  const handleDragStopped = (dragStoppedEvent: DragStoppedEvent) => {
    if (onDragStopped) {
      onDragStopped(dragStoppedEvent)
    }
  }

  const handleFilterChanged = (filterChangedEvent: FilterChangedEvent) => {
    if (onFilterChanged) {
      onFilterChanged(filterChangedEvent)
    }
  }

  const handleFirstDataRendered = (firstDataRenderedEvent: FirstDataRenderedEvent) => {
    if (onFirstDataRendered) {
      onFirstDataRendered(firstDataRenderedEvent)
    }
    handleResize(firstDataRenderedEvent)
  }

  const handleResize = ({ api, columnApi }: { api: GridApi; columnApi: ColumnApi }) => {
    if (!resize) return
    if (resize === "fit") api.sizeColumnsToFit()
    else columnApi.autoSizeAllColumns(resize === "value")
  }

  const handleRowClicked = (rowClickedEvent: RowClickedEvent) => {
    if (onRowClicked) {
      onRowClicked(rowClickedEvent)
    }
  }

  const handleRowDataChanged = (rowDataChangedEvent: RowDataChangedEvent) => {
    if (onRowDataChanged) {
      onRowDataChanged(rowDataChangedEvent)
    }
  }

  const handleSearchChange = ({ target }: { target: HTMLInputElement }) =>
    setSearchTerm(target.value)

  const handleSelectionChanged = ({ api }: SelectionChangedEvent) => {
    if (onSelectionChange) {
      onSelectionChange(api.getSelectedRows())
    }
  }

  /**
   * Trigger filtering, either by using ag-grid internal quick filter when client side,
   * or by purging the infinite row model cache when server side.
   */
  useEffect(() => {
    if (!gridApi) return

    if (!isServerSide) {
      gridApi.setQuickFilter(searchTerm)
    } else {
      gridApi.purgeInfiniteCache()
    }
  }, [gridApi, isServerSide, searchTerm])

  /**
   * Fetch rows when using server side model.
   */
  const datasource = useMemo(
    () => ({
      getRows: async ({
        startRow,
        endRow,
        successCallback,
        failCallback,
        context,
      }: IGetRowsParams) => {
        if (!fetchRows) return
        try {
          const { rows, hasNextPage, totalRows, endCursor } = await fetchRows({
            context,
            startRow,
            endRow,
            searchTerm,
          })
          const rowCount = startRow + rows.length
          setCursor(endCursor)
          setRowCount(rowCount)
          setTotalCount(totalRows)
          successCallback(rows, !hasNextPage ? rowCount : undefined)
        } catch {
          failCallback()
        }
      },
    }),
    [searchTerm],
  )

  const showHeader = title || enableFiltering
  const showFooter = Boolean(isServerSide)

  const gridOptions: GridOptions = {
    suppressCellSelection: true,
    ...options,
  }

  /**
   * The columns definition should not change between renders, this can cause unexpected issues.
   */
  const columnDefDependency = dynamicColumns ? [columns] : []
  const columnDefs = useMemo(
    () =>
      columns.map((column, index) => ({
        cellClassRules: column.cellClassRules || "",
        cellClass: classnames(
          styles.tableCell,
          column.cellClass,
          styles[column.alignment || "left"],
        ),
        cellRendererFramework: column.renderer,
        cellRendererParams: column.rendererParams,
        checkboxSelection: column.checkboxSelection,
        comparator: column.sortFunc,
        field: column.field,
        filter: columnFilterType(column.filter || false),
        flex: column.flex,
        headerCheckboxSelection: column.headerCheckboxSelection,
        headerClass: classnames(
          styles.tableHeader,
          column.headerClass,
          styles[column.alignment || "left"],
        ),
        headerComponent: column.headerComponent ?? "",
        headerComponentParams: column.headerComponentParams ?? "",
        headerName: column.header ?? column.field ?? "",
        hide: column.hidden,
        key: column.field || `grid-column-${index}`,
        suppressMovable: column.suppressMovable || false,
        maxWidth: column.maxWidth,
        minWidth: column.minWidth,
        pinned: column.pinned || false,
        resizable: column.resizable ?? defaultColDef.resizable,
        sortable: column.sortable,
        suppressSizeToFit: column.suppressSizeToFit,
        unSortIcon: column.unSortIcon || false,
        valueFormatter: column.formatter,
        valueGetter: column.getValue && (({ data }: ValueGetterParams) => column.getValue?.(data)),
        width: column.width,
        ...(column.sort && { sort: column.sort }),
      })),
    columnDefDependency, // eslint-disable-line react-hooks/exhaustive-deps
  )

  return (
    <div className={classnames(styles.container, className)}>
      {showHeader && (
        <header className={styles.header}>
          {title && <Title className={styles.title}>{title}</Title>}
          {enableFiltering && (
            <SearchInput naked onChange={handleSearchChange} size="medium" theme="dark" withClear />
          )}
        </header>
      )}
      <div
        className={classnames(
          "ag-theme-alpine",
          "ag-theme-custom",
          styles.table,
          showHeader && styles.withHeader,
          showFooter && styles.withFooter,
        )}
      >
        <AgGridReact
          animateRows
          applyColumnDefOrder
          cacheBlockSize={cacheBlockSize}
          cacheOverflowSize={1}
          columnDefs={columnDefs}
          context={{ cursor, ...context }}
          datasource={isServerSide ? datasource : undefined}
          defaultColDef={defaultColDef}
          frameworkComponents={FrameworkComponents}
          getRowClass={getRowClass && (({ data }) => getRowClass(data))}
          getRowNodeId={getImmutableRowId}
          gridOptions={gridOptions}
          headerHeight={headerHeight}
          immutableData={Boolean(getImmutableRowId)}
          infiniteInitialRowCount={5}
          onColumnMoved={handleColumnMoved}
          onColumnResized={handleColumnResized}
          onColumnVisible={handleColumnVisible}
          onComponentStateChanged={handleComponentStateChange}
          onDragStopped={handleDragStopped}
          onFilterChanged={handleFilterChanged}
          onFirstDataRendered={handleFirstDataRendered}
          onGridColumnsChanged={handleColumnsChanged}
          onGridReady={handleGridReady}
          onRowClicked={handleRowClicked}
          onRowDataChanged={handleRowDataChanged}
          onSelectionChanged={handleSelectionChanged}
          onSortChanged={handleSortChanged}
          rowData={isServerSide ? undefined : rows}
          rowHeight={rowHeight}
          rowModelType={isServerSide ? "infinite" : undefined}
          rowSelection={rowSelection}
          suppressMenuHide={suppressMenuHide}
          suppressNoRowsOverlay={suppressNoRowsOverlay}
          suppressRowClickSelection={suppressRowClickSelection}
        />
      </div>
      {showFooter && (
        <footer className={styles.footer}>
          {rowCount && (
            <span>
              {totalCount ? (
                <>{t("Showing {{rowCount}} rows of {{totalCount}}", { rowCount, totalCount })}</>
              ) : (
                <>{t("Showing {{rowCount}} rows", { rowCount })}</>
              )}
            </span>
          )}
        </footer>
      )}
    </div>
  )
}
