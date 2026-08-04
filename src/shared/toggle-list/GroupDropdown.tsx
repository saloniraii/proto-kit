import React from "react"
import classnames from "classnames"
import { DropdownMenu, DropdownItem } from "shared/dropdown_menu"
import ChevronBottomIcon from "shared/icons/arrows/chevron-bottom.svg?react"
import { GroupID } from "./GroupedList.types"
import styles from "./GroupedList.module.scss"

type GroupDropdownProps = {
  all: GroupID
  groups: GroupID[]
  onSelect: (group: GroupID) => void
  selected: GroupID
}

export const GroupDropdown = ({ all, groups, onSelect, selected }: GroupDropdownProps) => (
  <div className={classnames(styles.header, styles.dropdown)}>
    <DropdownMenu
      ariaLabel="draggable-toggler-group-select"
      triggerContent={
        <div>
          <span className={classnames(styles.name, styles.selected)}>{selected.toUpperCase()}</span>
          <ChevronBottomIcon color="grey400" size="small" />
        </div>
      }
    >
      {[all, ...groups].map((group) => (
        <DropdownItem key={group} label={group.toUpperCase()} onClick={() => onSelect(group)} />
      ))}
    </DropdownMenu>
  </div>
)
