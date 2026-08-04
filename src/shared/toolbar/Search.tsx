import React from "react"
import classnames from "classnames"
import { SearchInput, SearchInputProps } from "shared/search/SearchInput"
import { OldTooltip } from "shared/tooltip/OldTooltip"
import { useTranslation } from "src/i18n"
import { ToolbarTheme } from "./Toolbar"
import styles from "./Search.module.scss"

type SearchProps = Omit<SearchInputProps, "theme"> & {
  theme?: ToolbarTheme
}

export const Search = ({ className, theme = "primary", ...props }: SearchProps) => {
  const { t } = useTranslation("shared", { keyPrefix: "search" })
  const { t: tCommon } = useTranslation("common")

  const searchInput = (
    <SearchInput
      className={classnames(styles.search, styles[theme], className)}
      collapsible={false}
      placeholder={t("Search this table...")}
      square
      {...props}
    />
  )

  if (props.collapsible === false) return searchInput

  return (
    <OldTooltip
      id="toolbar-search"
      multiline={false}
      place="bottom"
      tip={tCommon("Search")}
      usePortal
    >
      {searchInput}
    </OldTooltip>
  )
}
