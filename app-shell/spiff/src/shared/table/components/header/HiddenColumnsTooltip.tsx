import React, { useMemo, useState } from "react"
import { without } from "lodash"
import { ColumnInstance, IdType } from "react-table"
import EyeNoIcon from "shared/icons/basic/eye-no.svg?react"
import EyeIcon from "shared/icons/basic/eye.svg?react"
import { ToggleItemType } from "shared/toggle-list"
import { OldTooltip, TooltipProps } from "shared/tooltip/OldTooltip"
import { HeaderName } from "./HeaderName"
import { HiddenColumnsTip } from "./HiddenColumnsTip"
import styles from "./HiddenColumnsTooltip.module.scss"

type HiddenColumnsTooltipProps<D extends object = {}> = TooltipProps & {
  hiddenColumns: ColumnInstance<D>[]
  onShowColumns: (columnIds: IdType<D>[]) => void
}

export const HiddenColumnsTooltip = <D extends object = {}>({
  children,
  hiddenColumns,
  onShowColumns,
  ...props
}: HiddenColumnsTooltipProps<D>) => {
  const [selectedColumnIds, setSelectedColumnIds] = useState<IdType<D>[]>([])

  const toggleItems = useMemo(
    () =>
      hiddenColumns.map((column): ToggleItemType => {
        const isVisible = selectedColumnIds.includes(column.id)
        return {
          className: styles.toggleItem,
          icon: isVisible ? (
            <EyeIcon color="scuba500" size="small" />
          ) : (
            <EyeNoIcon color="grey650" size="small" />
          ),
          id: column.id,
          isVisible,
          name: <HeaderName column={column} />,
        }
      }),
    [hiddenColumns, selectedColumnIds],
  )

  const handleToggle = ({ id, isVisible }: ToggleItemType) => {
    setSelectedColumnIds((ids) => (isVisible ? without(ids, id) : [...ids, id]))
  }

  const handleAfterHide = () => {
    if (!selectedColumnIds.length) return
    onShowColumns(selectedColumnIds)
    setSelectedColumnIds([])
  }

  const handleCancel = () => {
    setSelectedColumnIds([])
  }

  return (
    <OldTooltip
      {...props}
      afterHide={handleCancel}
      align="center"
      delayHide={200}
      delayShow={500}
      place="bottom"
      tip={
        <HiddenColumnsTip
          className={styles.toggleList}
          isSingleSelect
          items={toggleItems}
          onCancel={handleCancel}
          onSubmit={handleAfterHide}
          onToggle={handleToggle}
          searchable={false}
          showControls={selectedColumnIds.length > 0}
        />
      }
      tipClass={styles.tooltip}
      type="light"
      usePortal
    >
      {children}
    </OldTooltip>
  )
}
