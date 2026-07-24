import React, { MouseEvent, ReactElement, useMemo } from "react"
import { ColumnInstance } from "react-table"
import { DropdownMenuSeparator } from "shared/dropdown_menu"
import { DropdownItem } from "shared/dropdown_menu/DropdownItem"
import { DropdownItemSubMenu } from "shared/dropdown_menu/DropdownItemSubMenu"
import { DropdownMenu } from "shared/dropdown_menu/DropdownMenu"
import EyeNoIcon from "shared/icons/basic/eye-no.svg?react"
import XOctagonIcon from "shared/icons/notifications/x-octagon.svg?react"
import FilterIcon from "shared/icons/shopping/filter.svg?react"
import SortAscIcon from "shared/icons/shopping/sort-ascending.svg?react"
import SortDescIcon from "shared/icons/shopping/sort-descending.svg?react"
import BrightnessHigh from "shared/icons/various/brightness-high.svg?react"
import SnowflakeIcon from "shared/icons/various/snowflake.svg?react"
import { useTranslation } from "src/i18n"
import CircleMinus from "src/shared/icons/basic/circle-minus.svg?react"
import styles from "./HeaderContextMenu.module.scss"

type HeaderContextMenuProps<D extends object = {}> = {
  asChild?: boolean
  asContextMenu?: boolean
  children: ReactElement<any>
  column: ColumnInstance<D>
  onToggleFilter?: (bool: boolean) => void
  removeFilters?: (emptyArray: []) => void
  triggerClassName?: string
}

export const HeaderContextMenu = <D extends object = {}>({
  asChild,
  asContextMenu,
  children,
  column,
  triggerClassName,
  removeFilters,
  onToggleFilter,
}: HeaderContextMenuProps<D>) => {
  const { t } = useTranslation("shared", { keyPrefix: "table" })

  const options = useMemo(() => {
    if (!column.hasContextMenu) return []

    const isSortedDesc = column.isSortedDesc
    const descSortIcon = isSortedDesc ? CircleMinus : SortDescIcon
    const descSortLabel = isSortedDesc ? t("Remove Descending Sort") : t("Sort Descending")

    const isSortedAsc = column.isSorted && !isSortedDesc
    const ascSortIcon = isSortedAsc ? CircleMinus : SortAscIcon
    const ascSortLabel = isSortedAsc ? t("Remove Ascending Sort") : t("Sort Ascending")

    return column.getContextMenuOptions([
      column.canHide && {
        icon: EyeNoIcon,
        label: t("Hide column"),
        onClick: () => column.toggleHidden(),
      },
      column.canFreeze && {
        icon: SnowflakeIcon,
        label: t("Freeze Up To This Column"),
        onClick: column.freeze,
      },
      column.canFreeze &&
        column.isFrozen && {
          icon: BrightnessHigh,
          label: t("Unfreeze Columns"),
          onClick: column.unfreeze,
        },
      column.canFilter && {
        icon: FilterIcon,
        label: column.filterValue ? t("Edit Filter") : t("Filter By Value"),
        onClick: onToggleFilter,
      },
      column.filterValue && {
        icon: XOctagonIcon,
        label: t("Remove Filter"),
        onClick: () => {
          if (removeFilters) {
            removeFilters([])
          }
        },
      },
      column.canSort && {
        icon: ascSortIcon,
        label: ascSortLabel,
        className: styles.sortIcon,
        onClick: () => {
          isSortedAsc ? column.clearSortBy() : column.toggleSortBy(false, true)
        },
      },
      column.canSort && {
        icon: descSortIcon,
        label: descSortLabel,
        className: styles.sortIcon,
        onClick: () => {
          isSortedDesc ? column.clearSortBy() : column.toggleSortBy(true, true)
        },
      },
    ])
    // Check mutated values on column
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    column,
    column.canFilter,
    column.canHide,
    column.canSort,
    column.canFreeze,
    column.filterValue,
    column.isFrozen,
    column.hasContextMenu,
    column.isSorted,
    column.isSortedDesc,
    t,
  ])

  if (!options.length) {
    return asContextMenu ? children : null
  }

  return (
    <DropdownMenu
      ariaLabel={t("More options") ?? ""}
      asChild={asChild}
      asContextMenu={asContextMenu}
      triggerClassName={triggerClassName}
      triggerContent={children}
    >
      {options.map((option, index) =>
        option === "separator" ? (
          <DropdownMenuSeparator key={index} />
        ) : option.subItems ? (
          <DropdownItemSubMenu
            key={`${option.key}-${index}`}
            contentTheme={option.theme}
            icon={option.icon}
            label={option.label}
          >
            {option.subItems}
          </DropdownItemSubMenu>
        ) : (
          <DropdownItem
            {...option}
            key={`${option.key}-${index}`}
            className={styles.dropdownItem}
            onClick={(e?: MouseEvent<HTMLDivElement>) => {
              e?.stopPropagation()
              return option?.onClick?.(e)
            }}
          />
        ),
      )}
    </DropdownMenu>
  )
}
