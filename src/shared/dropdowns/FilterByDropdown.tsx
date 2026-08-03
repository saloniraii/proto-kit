import React from "react"
import classNames from "classnames"
import FilterIcon from "shared/icons/shopping/filter.svg?react"
import { Popover } from "shared/popover/Popover"
import { useTranslation } from "src/i18n"

export type FilterItem = {
  label: string
  onChange: (value: string) => void
  selected: boolean
  value: string
}
type FilterDropdownProps = {
  items: FilterItem[]
}

export const FilterByDropdown = ({ items }: FilterDropdownProps) => {
  const { t } = useTranslation("shared", { keyPrefix: "dropdowns" })

  const filterByItems = (
    <>
      {items.map(({ label, value, selected, onChange }) => (
        <button
          key={value}
          className={classNames("filter-by-menu-item", { selected })}
          onClick={() => onChange(value)}
          type="button"
        >
          {label}
        </button>
      ))}
    </>
  )
  return (
    <Popover
      ariaLabel={t("filter-by") ?? ""}
      menuClassName="filter-by-menu"
      theme="light"
      triggerContent={
        <div className="filter-by-dropdown">
          <FilterIcon className="filter-by-icon" />
          <div className="filter-by-text">{t("Filter By")}</div>
        </div>
      }
    >
      {filterByItems}
    </Popover>
  )
}
