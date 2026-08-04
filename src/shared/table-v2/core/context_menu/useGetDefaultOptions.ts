import { useCallback } from "react"
import { RowData } from "@tanstack/react-table"
import { compact, map } from "lodash"
import CircleMinus from "shared/icons/basic/circle-minus.svg?react"
import CopyIcon from "shared/icons/basic/copy.svg?react"
import EyeNoIcon from "shared/icons/basic/eye-no.svg?react"
import FilterIcon from "shared/icons/shopping/filter.svg?react"
import SortAscIcon from "shared/icons/shopping/sort-ascending.svg?react"
import SortDescIcon from "shared/icons/shopping/sort-descending.svg?react"
import SnowflakeNoIcon from "shared/icons/various/snowflake-no.svg?react"
import SnowflakeIcon from "shared/icons/various/snowflake.svg?react"
import {
  ContextMenuOptionsContext,
  DefaultContextMenuOption,
  useFilteringStore,
  useTableStore,
} from "shared/table-v2/core"
import { useTranslation } from "src/i18n"
import { getIsMac } from "utilities/keyboard"

type DefaultOptionsContext<TData extends RowData> = Omit<
  ContextMenuOptionsContext<TData>,
  "defaultOptions"
>

export const useGetDefaultOptions = () => {
  const { t } = useTranslation("shared", { keyPrefix: "table" })

  const openFilterInput = useFilteringStore((state) => state.openFilterInput)

  const selectionStore = useTableStore("selection")

  return useCallback(
    <TData extends RowData>({
      cell,
      column,
      rangeSelectionMode,
      table,
    }: DefaultOptionsContext<TData>): DefaultContextMenuOption[] => {
      const isColumnHeader = column && !cell

      const sortDirection = column?.getIsSorted()

      const defaultOptions = [
        table.getCanCopy(rangeSelectionMode) && {
          id: "copy" as const,
          icon: CopyIcon,
          hotkey: getIsMac() ? "⌘ C" : "Ctrl+C",
          label: t("Copy"),
          onClick: () => table.copyToClipboard(selectionStore.getState()),
        },
        "separator",
        column?.getCanHide() && {
          id: "hide" as const,
          icon: EyeNoIcon,
          label: t("Hide column"),
          onClick: () => column.toggleVisibility(false),
        },
        column?.getCanPin() && {
          id: "freeze" as const,
          icon: SnowflakeIcon,
          label: t("Freeze Up To This Column"),
          onClick: () => {
            const columns = [...column.getColumnsBefore(), column]
            table.setColumnPinning({ left: map(columns, "id"), right: [] })
          },
        },
        column?.getIsPinned() && {
          id: "unfreeze" as const,
          icon: SnowflakeNoIcon,
          label: t("Unfreeze Columns"),
          onClick: () => table.resetColumnPinning(true),
        },
        "separator",
        column?.getCanSort() && {
          id: "sort-asc" as const,
          icon: sortDirection === "asc" ? CircleMinus : SortAscIcon,
          label: sortDirection === "asc" ? t("Remove Ascending Sort") : t("Sort Ascending"),
          onClick: () => {
            sortDirection === "asc"
              ? column.clearSorting()
              : column.toggleSorting(false, column.getCanMultiSort())
          },
        },
        column?.getCanSort() && {
          id: "sort-desc" as const,
          icon: sortDirection === "desc" ? CircleMinus : SortDescIcon,
          label: sortDirection === "desc" ? t("Remove Descending Sort") : t("Sort Descending"),
          onClick: () => {
            sortDirection === "desc"
              ? column.clearSorting()
              : column.toggleSorting(true, column.getCanMultiSort())
          },
        },
        column?.getCanFilter() &&
          isColumnHeader && {
            id: "set-filter" as const,
            icon: FilterIcon,
            label: column.getIsFiltered() ? t("Edit Filter") : t("Filter By Value"),
            onClick: () => openFilterInput(column.id),
          },
        column?.getIsFiltered() &&
          isColumnHeader && {
            id: "remove-filter" as const,
            icon: CircleMinus,
            label: t("Remove Filter"),
            onClick: () => column.setFilterValue(undefined),
          },
      ] as const

      return compact(defaultOptions)
    },
    [openFilterInput, selectionStore, t],
  )
}
