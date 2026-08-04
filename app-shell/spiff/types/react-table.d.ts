import {
  UseColumnOrderInstanceProps,
  UseColumnOrderState,
  UseExpandedHooks,
  UseExpandedInstanceProps,
  UseExpandedOptions,
  UseExpandedRowProps,
  UseExpandedState,
  UseFiltersColumnOptions,
  UseFiltersColumnProps,
  UseFiltersInstanceProps,
  UseFiltersOptions,
  UseFiltersState,
  UseGlobalFiltersColumnOptions,
  UseGlobalFiltersInstanceProps,
  UseGlobalFiltersOptions,
  UseGlobalFiltersState,
  UseGroupByCellProps,
  UseGroupByColumnOptions,
  UseGroupByColumnProps,
  UseGroupByHooks,
  UseGroupByInstanceProps,
  UseGroupByOptions,
  UseGroupByRowProps,
  UseGroupByState,
  UsePaginationInstanceProps,
  UsePaginationOptions,
  UsePaginationState,
  UseResizeColumnsColumnOptions,
  UseResizeColumnsColumnProps,
  UseResizeColumnsOptions,
  UseResizeColumnsState,
  UseRowSelectHooks,
  UseRowSelectInstanceProps,
  UseRowSelectOptions,
  UseRowSelectRowProps,
  UseRowSelectState,
  UseRowStateCellProps,
  UseRowStateInstanceProps,
  UseRowStateOptions,
  UseRowStateRowProps,
  UseRowStateState,
  UseSortByColumnOptions,
  UseSortByColumnProps,
  UseSortByHooks,
  UseSortByInstanceProps,
  UseSortByOptions,
  UseSortByState,
} from "react-table"
import { UseEditingHistoryState } from "scenes/in_app/users/index/QuotasTable/useEditingHistory"
import { UseAbsoluteHeaderLayoutHeaderProps } from "shared/table/features/layout/fixAbsolutePositioning"
import {
  UseColumnOrderPersistenceInstanceProps,
  UseColumnOrderPersistenceOptions,
} from "shared/table/plugins/persistence/useColumnOrderPersistence"
import {
  UseColumnPersistenceInstanceProps,
  UseColumnPersistenceOptions,
} from "shared/table/plugins/persistence/useColumnPersistence"
import {
  UseColumnResizingPersistenceInstanceProps,
  UseColumnResizingPersistenceOptions,
} from "shared/table/plugins/persistence/useColumnResizingPersistence"
import {
  UseCellEditingCellProps,
  UseCellEditingColumnOptions,
  UseCellEditingColumnProps,
  UseCellEditingInstanceProps,
  UseCellEditingOptions,
  UseCellEditingState,
} from "shared/table/plugins/useCellEditing"
import {
  UseCellValidationColumnOptions,
  UseCellValidationColumnProps,
  UseCellValidationCellProps,
  UseCellValidationState,
  UseCellValidationRowProps,
  UseCellValidationInstanceProps,
} from "shared/table/plugins/useCellValidation"
import {
  UseColumnAlignCellProps,
  UseColumnAlignColumnOptions,
  UseColumnAlignColumnProps,
} from "shared/table/plugins/useColumnAlign"
import {
  UseColumnFreezeColumnOptions,
  UseColumnFreezeColumnProps,
  UseColumnFreezeInstanceProps,
  UseColumnFreezeOptions,
  UseColumnFreezeState,
} from "shared/table/plugins/useColumnFreeze"
import {
  UseColumnHidingColumnOptions,
  UseColumnHidingColumnProps,
  UseColumnHidingOptions,
} from "shared/table/plugins/useColumnHiding"
import {
  UseColumHighlightColumnOptions,
  UseColumnHighlightColumnProps,
  UseColumnHighlightInstanceProps,
  UseColumnHighlightState,
} from "shared/table/plugins/useColumnHighlight"
import {
  UseColumnReorderDisableOptions,
  UseColumnReorderDisableColumnProps,
} from "shared/table/plugins/useColumnReorderDisable"
import {
  UseContextMenuCellProps,
  UseContextMenuColumnOptions,
  UseContextMenuColumnProps,
} from "shared/table/plugins/useContextMenu"
import { UseIndexColumnColumnOptions } from "shared/table/plugins/useIndexColumn"
import { UseRowDensityInstanceProps, UseRowDensityState } from "shared/table/plugins/useRowDensity"
import {
  UseSelectionCellProps,
  UseSelectionColumnOptions,
  UseSelectionGetCellProps,
  UseSelectionInstanceProps,
  UseSelectionOptions,
} from "shared/table/plugins/useSelection"
import {
  UseStretchyColumnsColumnInstanceProps,
  UseStretchyColumnsState,
} from "shared/table/plugins/useStretchyColumns"
import {
  UseVirtualizationOptions,
  UseVirtualizationInstanceProps,
} from "shared/table/plugins/useVirtualization"
import {
  UseCommonColumnProps,
  UseCommonInstanceProps,
  UseCommonRowProps,
  UseCommonTableBodyProps,
  UseCommonTableProps,
} from "shared/table/useSpiffTable"

declare module "react-table" {
  // take this file as-is, or comment out the sections that don't apply to your plugin configuration

  export interface TableOptions<D extends Record<string, unknown>>
    extends UseExpandedOptions<D>,
      UseFiltersOptions<D>,
      UseGlobalFiltersOptions<D>,
      UseGroupByOptions<D>,
      UsePaginationOptions<D>,
      UseResizeColumnsOptions<D>,
      UseRowSelectOptions<D>,
      UseRowStateOptions<D>,
      UseSortByOptions<D>,
      UseColumnFreezeOptions<D>,
      UseSelectionOptions<D>,
      UseCellEditingOptions<D>,
      UseColumnHidingOptions,
      UseColumnOrderPersistenceOptions,
      UseColumnPersistenceOptions<D>,
      UseColumnResizingPersistenceOptions,
      UseVirtualizationOptions,
      UseColumnReorderDisableOptions,
      // note that having Record here allows you to add anything to the options, this matches the spirit of the
      // underlying js library, but might be cleaner if it's replaced by a more specific type that matches your
      // feature set, this is a safe default.
      Record<string, any> {}

  export interface Hooks<D extends Record<string, unknown> = Record<string, unknown>>
    extends UseExpandedHooks<D>,
      UseGroupByHooks<D>,
      UseRowSelectHooks<D>,
      UseSortByHooks<D> {}

  export interface TableInstance<D extends Record<string, unknown> = Record<string, unknown>>
    extends UseColumnOrderInstanceProps<D>,
      UseExpandedInstanceProps<D>,
      UseFiltersInstanceProps<D>,
      UseGlobalFiltersInstanceProps<D>,
      UseGroupByInstanceProps<D>,
      UsePaginationInstanceProps<D>,
      UseRowSelectInstanceProps<D>,
      UseRowStateInstanceProps<D>,
      UseSortByInstanceProps<D>,
      UseCommonInstanceProps<D>,
      UseRowDensityInstanceProps,
      UseColumnFreezeInstanceProps<D>,
      UseSelectionInstanceProps<D>,
      UseCellEditingInstanceProps<D>,
      UseCellEditingOptions<D>,
      UseColumnOrderPersistenceInstanceProps,
      UseColumnPersistenceInstanceProps<D>,
      UseColumnResizingPersistenceInstanceProps,
      UseCellValidationInstanceProps<D>,
      UseColumnHighlightInstanceProps<D>,
      UseVirtualizationInstanceProps {}

  export interface TableState<D extends Record<string, unknown> = Record<string, unknown>>
    extends UseColumnOrderState<D>,
      UseExpandedState<D>,
      UseFiltersState<D>,
      UseGlobalFiltersState<D>,
      UseGroupByState<D>,
      UsePaginationState<D>,
      UseResizeColumnsState<D>,
      UseRowSelectState<D>,
      UseRowStateState<D>,
      UseSortByState<D>,
      UseRowDensityState,
      UseColumnFreezeState<D>,
      UseCellEditingState<D>,
      UseEditingHistoryState<D>,
      UseCellValidationState<D>,
      UseColumnHighlightState<D>,
      UseStretchyColumnsState {}

  export interface ColumnInterface<D extends Record<string, unknown> = Record<string, unknown>>
    extends UseFiltersColumnOptions<D>,
      UseGlobalFiltersColumnOptions<D>,
      UseGroupByColumnOptions<D>,
      UseResizeColumnsColumnOptions<D>,
      UseSortByColumnOptions<D>,
      UseColumnAlignColumnOptions,
      UseColumnFreezeColumnOptions,
      UseIndexColumnColumnOptions,
      UseSelectionColumnOptions<D>,
      UseCellEditingColumnOptions<D>,
      UseColumHighlightColumnOptions,
      UseColumnHidingColumnOptions,
      UseCellValidationColumnOptions,
      UseContextMenuColumnOptions<D> {}

  export interface ColumnInstance<D extends Record<string, unknown> = Record<string, unknown>>
    extends UseFiltersColumnProps<D>,
      UseGroupByColumnProps<D>,
      UseResizeColumnsColumnProps<D>,
      UseSortByColumnProps<D>,
      UseColumnAlignColumnProps,
      UseColumnFreezeColumnProps,
      UseCellEditingColumnProps<D>,
      UseColumnHighlightColumnProps,
      UseColumnHidingColumnProps,
      UseCellValidationColumnProps<D>,
      UseCommonColumnProps,
      UseContextMenuColumnProps,
      UseColumnReorderDisableColumnProps,
      UseStretchyColumnsColumnInstanceProps<D> {
    /**
     * If no accessor was provided, a fallback accessor function is assigned by react-table
     * based on the column.id. However, it might be undefined when mounting.
     */
    accessor?: Accessor<D>
  }

  export interface Cell<D extends Record<string, unknown> = Record<string, unknown>>
    extends UseGroupByCellProps<D>,
      UseRowStateCellProps<D>,
      UseColumnAlignCellProps,
      UseSelectionCellProps,
      UseCellValidationCellProps,
      UseCellEditingCellProps,
      UseContextMenuCellProps {}

  export interface Row<D extends Record<string, unknown> = Record<string, unknown>>
    extends UseExpandedRowProps<D>,
      UseGroupByRowProps<D>,
      UseRowSelectRowProps<D>,
      UseCellValidationRowProps,
      UseRowStateRowProps<D>,
      UseCommonRowProps {}

  export interface TableProps<D extends object = {}>
    extends TableCommonProps,
      UseCommonTableProps<D> {}

  export interface TableBodyProps<D extends object>
    extends TableCommonProps,
      UseCommonTableBodyProps<D>,
      UseContextMenuTableBodyProps {}

  export interface TableCellProps<D extends object>
    extends TableKeyedProps,
      UseSelectionGetCellProps<D> {}

  export interface TableHeaderProps extends TableKeyedProps, UseAbsoluteHeaderLayoutHeaderProps {}
}
