import React, { useMemo, useState } from "react"
import { groupBy } from "lodash"
import { Group } from "./Group"
import { GroupDropdown } from "./GroupDropdown"
import { sortGroups } from "./GroupedList.helpers"
import { GroupID } from "./GroupedList.types"
import { ToggleItemType } from "./ToggleItem"

type GroupListProps = {
  allGroupsLabel?: GroupID
  defaultGroup?: GroupID
  isSingleSelect?: boolean
  items: ToggleItemType[]
  onToggle?: (item: ToggleItemType) => void
  onToggleVisibility?: (item: ToggleItemType) => void
  showGroupDropdown?: boolean
}

export const GroupedList = ({
  allGroupsLabel = "All",
  defaultGroup,
  items,
  showGroupDropdown,
  ...props
}: GroupListProps) => {
  const [selectedGroup, setSelectedGroup] = useState(defaultGroup || allGroupsLabel)
  const showAll = selectedGroup === allGroupsLabel

  const groups = useMemo(() => groupBy(items, "group"), [items])
  const groupNames = useMemo(() => Object.keys(groups).sort(sortGroups), [groups])

  const shown = useMemo(
    () => (showAll ? groups : groups[selectedGroup]),
    [groups, selectedGroup, showAll],
  )

  return (
    <div>
      {showGroupDropdown && (
        <GroupDropdown
          all={allGroupsLabel}
          groups={groupNames}
          onSelect={setSelectedGroup}
          selected={selectedGroup}
        />
      )}

      {Array.isArray(shown) ? (
        <Group group={selectedGroup} items={shown} {...props} />
      ) : (
        groupNames.map((group) => (
          <Group key={group} group={group} items={groups[group]} showHeader {...props} />
        ))
      )}
    </div>
  )
}
