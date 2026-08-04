import React from "react"
import SearchIcon from "shared/icons/basic/search.svg?react"
import styles from "./TableCard.module.scss"

type TableCardProps = {
  searchPlaceholder?: string
  toolbarLeading?: React.ReactNode
  toolbarTrailing?: React.ReactNode
  children: React.ReactNode
}

export const TableCard = ({
  searchPlaceholder = "Search this table...",
  toolbarLeading,
  toolbarTrailing,
  children,
}: TableCardProps) => (
  <div className={styles.card}>
    <div className={styles.toolbar}>
      <div className={styles.toolbarLeft}>
        <label className={styles.search}>
          <input type="text" placeholder={searchPlaceholder} />
          <SearchIcon className={styles.searchIcon} />
        </label>
        {toolbarLeading}
      </div>
      <div className={styles.toolbarRight}>{toolbarTrailing}</div>
    </div>
    {children}
  </div>
)
