import React from "react"
import classnames from "classnames"
import { GroupID } from "./GroupedList.types"
import { ToggleItem, ToggleItemType } from "./ToggleItem"
import styles from "./GroupedList.module.scss"

type GroupProps = {
  group: GroupID
  isSingleSelect?: boolean
  items: ToggleItemType[]
  onToggle?: (item: ToggleItemType) => void
  onToggleVisibility?: (item: ToggleItemType) => void
  showHeader?: boolean
}

export const Group = ({ group, items, showHeader, ...props }: GroupProps) => (
  <div>
    {showHeader && <div className={classnames(styles.name, styles.header)}>{group}</div>}
    {items.map((item) => (
      <ToggleItem key={item.id} item={item} {...props} />
    ))}
  </div>
)
