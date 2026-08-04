import React, { useEffect, useMemo, useState } from "react"
import classnames from "classnames"
import { partition } from "lodash"
import { useDebouncedState } from "shared/hooks"
import { SearchInput, SearchInputProps } from "shared/search/SearchInput"
import { useTranslation } from "src/i18n"
import { DraggableList } from "./DraggableList"
import { GroupedList } from "./GroupedList"
import { ToggleItem, ToggleItemType } from "./ToggleItem"
import styles from "./ToggleList.module.scss"

export type ToggleListProps = {
  activeGroupLabel?: string
  allGroupsLabel?: string
  className?: string
  defaultGroup?: string
  grouped?: boolean
  inactiveGroupLabel?: string
  isSingleSelect?: boolean
  isSquared?: boolean
  items: ToggleItemType[]
  onOrderChange?: (ids: ID[], from: number, to: number) => void
  onToggle?: (item: ToggleItemType) => void
  onToggleVisibility?: (item: ToggleItemType) => void
  order?: ID[]
  searchProps?: Partial<SearchInputProps>
  searchable?: boolean
  showGroupDropdown?: boolean
}

export const ToggleList = ({
  activeGroupLabel,
  allGroupsLabel,
  className,
  defaultGroup,
  grouped,
  inactiveGroupLabel,
  isSquared = true,
  items,
  isSingleSelect,
  onOrderChange,
  onToggle,
  onToggleVisibility,
  order,
  searchable = true,
  searchProps = {},
  showGroupDropdown = true,
}: ToggleListProps) => {
  const { t: tCommon } = useTranslation("common")
  const [keyword, setKeyword] = useState("")
  const [debouncedKeyword, setDebouncedKeyword] = useDebouncedState(keyword, 150)

  useEffect(() => {
    setDebouncedKeyword(keyword)
    return setDebouncedKeyword.cancel
  }, [keyword, setDebouncedKeyword])

  const filteredItems = useMemo(() => {
    return debouncedKeyword.length > 0
      ? items.filter(
          (item) =>
            typeof item.name === "string" &&
            item.name.toLowerCase().indexOf(debouncedKeyword.toLowerCase()) > -1,
        )
      : items
  }, [items, debouncedKeyword])

  const [checkedItems, uncheckedItems] = useMemo(() => {
    return partition(filteredItems, (item) => item.isChecked || item.isRequired)
  }, [filteredItems])

  return (
    <div className={classnames(styles.container, className)}>
      {searchable && (
        <div className={styles.header}>
          <SearchInput
            autoComplete="off"
            collapsible={false}
            naked
            onChange={({ target }) => setKeyword(target.value)}
            placeholder={tCommon("Search")}
            size="medium"
            spellCheck={false}
            value={keyword}
            withClear
            {...searchProps}
          />
        </div>
      )}

      <div className={styles.list}>
        {checkedItems.length > 0 && !isSingleSelect && (
          <div className={classnames({ [styles.ungroupedSection]: activeGroupLabel })}>
            {activeGroupLabel && <span className={styles.ungroupedTitle}>{activeGroupLabel}</span>}
            <div className={styles.items}>
              <DraggableList
                grouped={grouped}
                isDragDisabled={!onOrderChange || !!keyword}
                isSquared={isSquared}
                items={checkedItems}
                onOrderChange={onOrderChange}
                onToggle={onToggle}
                onToggleVisibility={onToggleVisibility}
                order={order}
              />
            </div>
          </div>
        )}

        {!grouped && checkedItems.length > 0 && uncheckedItems.length > 0 && (
          <hr className={styles.divider} />
        )}

        {!grouped && uncheckedItems.length > 0 && (
          <div className={classnames({ [styles.ungroupedSection]: inactiveGroupLabel })}>
            {inactiveGroupLabel && (
              <span className={styles.ungroupedTitle}>{inactiveGroupLabel}</span>
            )}
            <div className={styles.items}>
              {(isSingleSelect ? filteredItems : uncheckedItems).map((item) => (
                <ToggleItem
                  key={item.id}
                  isSingleSelect={isSingleSelect}
                  isSquared={isSquared}
                  item={item}
                  onToggle={onToggle}
                  onToggleVisibility={onToggleVisibility}
                />
              ))}
            </div>
          </div>
        )}

        {grouped && uncheckedItems.length > 0 && (
          <GroupedList
            allGroupsLabel={allGroupsLabel}
            defaultGroup={defaultGroup}
            isSingleSelect={isSingleSelect}
            items={isSingleSelect ? filteredItems : uncheckedItems}
            onToggle={onToggle}
            onToggleVisibility={onToggleVisibility}
            showGroupDropdown={showGroupDropdown}
          />
        )}
      </div>
    </div>
  )
}
