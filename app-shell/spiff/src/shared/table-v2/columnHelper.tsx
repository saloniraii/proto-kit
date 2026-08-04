import React from "react"
import {
  AccessorFn,
  AccessorFnColumnDef,
  AccessorKeyColumnDef,
  ColumnDefBase,
  ColumnHelper,
  DisplayColumnDef,
  IdentifiedColumnDef,
  RowData,
  createColumnHelper as createTableColumnHelper,
} from "@tanstack/react-table"
import { formatAmountAndCurrencyCode } from "utilities/currencyUtilities"
import { DeepKeysByType } from "./types"
import {
  BooleanCell,
  BooleanCellValue,
  ChipCell,
  ChipCellValue,
  CurrencyCell,
  CurrencyCellValue,
  DateCell,
  DateCellValue,
  ExpandToggleCell,
  NumberCell,
  NumberCellValue,
  TextCell,
  TextCellInput,
  TextCellValue,
  UserCell,
  UserCellValue,
} from "./ui"
import { ChipCellTheme } from "./ui/cell/ChipCell"

type ColumnHelperAccessor<TData extends RowData, TValue, TArgs extends any[] = []> = (
  accessor: AccessorFn<TData, TValue> | DeepKeysByType<TData, TValue>,
  ...args: [
    ...other: TArgs,
    columnDef: typeof accessor extends AccessorFn<TData>
      ? DisplayColumnDef<TData, TValue>
      : IdentifiedColumnDef<TData, TValue>,
  ]
) => typeof accessor extends AccessorFn<TData>
  ? AccessorFnColumnDef<TData, TValue>
  : AccessorKeyColumnDef<TData, TValue>

interface SpiffColumnHelper<TData extends RowData> extends ColumnHelper<TData> {
  boolean: ColumnHelperAccessor<TData, BooleanCellValue>
  chip: ColumnHelperAccessor<TData, ChipCellValue, [ChipCellTheme<TData>]>
  currency: ColumnHelperAccessor<TData, CurrencyCellValue>
  date: ColumnHelperAccessor<TData, DateCellValue>
  datetime: ColumnHelperAccessor<TData, DateCellValue>
  expandToggle: ColumnHelper<TData>["display"]
  number: ColumnHelperAccessor<TData, NumberCellValue>
  text: ColumnHelperAccessor<TData, TextCellValue>
  user: ColumnHelperAccessor<TData, UserCellValue>
}

/**
 * Returns a utility for creating column definitions, including built-in definitions for common data
 * types (text, currency, etc).
 */
export const createColumnHelper = <TData extends RowData>(): SpiffColumnHelper<TData> => {
  const columnHelper = createTableColumnHelper<TData>()

  const accessorColumnType = <TValue,>(
    baseColumnDef: ColumnDefBase<TData, TValue>,
  ): ColumnHelperAccessor<TData, TValue> => {
    return (accessor, columnDef) => {
      return columnHelper.accessor(accessor, { ...baseColumnDef, ...columnDef })
    }
  }

  const displayColumnType = (
    baseColumnDef: ColumnDefBase<TData>,
  ): ColumnHelper<TData>["display"] => {
    return (columnDef: DisplayColumnDef<TData>) => {
      return columnHelper.display({ ...baseColumnDef, ...columnDef })
    }
  }

  return {
    ...columnHelper,
    boolean: accessorColumnType<BooleanCellValue>({ align: "center", cell: BooleanCell }),
    chip: (accessor, theme, columnDef) => {
      return columnHelper.accessor(accessor, {
        align: "left",
        cell: (info) => <ChipCell {...info} theme={theme} />,
        ...columnDef,
      })
    },
    currency: accessorColumnType<CurrencyCellValue>({
      align: "right",
      cell: CurrencyCell,
      toClipboardFn: (cell) => {
        const formatted = formatAmountAndCurrencyCode(cell.getValue(), { currencyCode: "USD" })
        return `${formatted.currencyCode} ${formatted.amount}`
      },
    }),
    date: accessorColumnType<DateCellValue>({ align: "right", cell: DateCell }),
    datetime: accessorColumnType<DateCellValue>({
      align: "right",
      cell: (info) => <DateCell {...info} includeTime />,
    }),
    expandToggle: displayColumnType({
      align: "center",
      cell: ExpandToggleCell,
      enableResizing: false,
      padding: 0,
      size: 40,
    }),
    number: accessorColumnType<NumberCellValue>({
      align: "right",
      cell: NumberCell,
    }),
    text: accessorColumnType<TextCellValue>({
      align: "left",
      cell: TextCell,
      input: TextCellInput,
    }),
    user: accessorColumnType<UserCellValue>({ align: "left", cell: UserCell }),
  }
}
