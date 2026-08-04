import React, { ChangeEvent, ReactNode, useState } from "react"
import classNames from "classnames"
import { SearchInput } from "shared/search/SearchInput"
import { useTranslation } from "src/i18n"

type SearchAndSortInjectedProps = {
  searchTerm: string
}

type SearchAndSortProps = {
  actionBarExtraComponents?: ReactNode
  children: (p: SearchAndSortInjectedProps) => JSX.Element
  className?: string
  onChangeSearchTerm?: (searchTerm: string) => void
  placeholder?: string
}

export const SearchAndSort = ({
  children,
  className,
  placeholder,
  actionBarExtraComponents,
  onChangeSearchTerm,
}: SearchAndSortProps) => {
  const [searchTerm, setSearchTerm] = useState("")

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    const newSearchTerm = e.target.value
    setSearchTerm(newSearchTerm)
    onChangeSearchTerm && onChangeSearchTerm(newSearchTerm)
  }

  const { t: tCommon } = useTranslation("common")

  return (
    <div className={classNames("view", className)}>
      <div className="action-bar" data-cy="action-bar">
        <SearchInput
          collapsible
          onChange={handleSearchChange}
          placeholder={placeholder ?? tCommon("Search")}
          value={searchTerm}
        />
        {actionBarExtraComponents}
      </div>
      {children({ searchTerm })}
    </div>
  )
}
