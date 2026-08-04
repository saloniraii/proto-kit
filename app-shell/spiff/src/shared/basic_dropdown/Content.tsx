import React, { useState } from "react"
import classNames from "classnames"
import { NavLink } from "react-router-dom"
import { Close } from "design_system/lib/popover"
import { SearchInput } from "shared/search/SearchInput"
import { useTranslation } from "src/i18n"
import { useFuzzyMatch } from "./hooks"
import { BasicDropdownOption } from "./types"

type BasicDropdownContentProps<T extends BasicDropdownOption> = {
  ListComponent?: React.ComponentType<{ item: T }>
  children?: React.ReactNode
  dropdownListClassName?: string
  items: T[]
  onItemClick?: (item: T) => void
  searchBy?: keyof T
}

export const Content = <T extends BasicDropdownOption>({
  ListComponent,
  children,
  items,
  onItemClick,
  searchBy,
  dropdownListClassName,
}: BasicDropdownContentProps<T>) => {
  const [searchTerm, setSearchTerm] = useState<string>("")
  const fuzzyMatch = useFuzzyMatch(searchTerm, searchBy)
  const filteredItems = items.filter(fuzzyMatch)
  const { t } = useTranslation("common")

  return (
    <>
      {searchBy && (
        <header className="search-container">
          <SearchInput
            collapsible={false}
            hideIcon
            naked
            onChange={(e) => setSearchTerm(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            placeholder={t("Search")}
            size="medium"
            value={searchTerm}
          />
        </header>
      )}
      {children}
      <ul className={classNames("basic-dropdown-list", dropdownListClassName)}>
        {filteredItems.map((item, index) => {
          const selectedClassName = item.selected ? "selected disabled" : ""
          return (
            <li key={item.key || index} className={classNames(selectedClassName, item.className)}>
              {ListComponent ? (
                <ListComponent item={item} />
              ) : (
                <Close asChild>
                  <NavLink
                    onClick={onItemClick ? () => onItemClick(item) : undefined}
                    to={item.url ? item.url : ""}
                    type="text/html"
                  >
                    {item.label}
                  </NavLink>
                </Close>
              )}
            </li>
          )
        })}
      </ul>
    </>
  )
}
