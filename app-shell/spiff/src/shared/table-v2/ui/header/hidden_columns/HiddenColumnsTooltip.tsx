import React, { useMemo, useState } from "react"
import { Column, RowData } from "@tanstack/react-table"
import { without } from "lodash"
import EyeNoIcon from "shared/icons/basic/eye-no.svg?react"
import EyeIcon from "shared/icons/basic/eye.svg?react"
import { ToggleItemType } from "shared/toggle-list"
import { Tooltip, TooltipProps } from "shared/tooltip"
import { HiddenColumnsTip } from "./HiddenColumnsTip"
import styles from "./HiddenColumnsTooltip.module.scss"

type HiddenColumnsTooltipProps<TData extends RowData> = Partial<TooltipProps> & {
  hiddenColumns: Column<TData>[]
  onShowColumns: (columnIds: string[]) => void
}

export const HiddenColumnsTooltip = <TData extends RowData>({
  hiddenColumns,
  onShowColumns,
  ...props
}: HiddenColumnsTooltipProps<TData>) => {
  const [selectedColumnIds, setSelectedColumnIds] = useState<string[]>([])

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
          name: column.getLabel(),
        }
      }),
    [hiddenColumns, selectedColumnIds],
  )

  const handleToggle = ({ id, isVisible }: ToggleItemType) => {
    setSelectedColumnIds((ids) => (isVisible ? without(ids, id) : [...ids, id]))
  }

  const handleSubmit = () => {
    if (!selectedColumnIds.length) return
    onShowColumns(selectedColumnIds)
    setSelectedColumnIds([])
  }

  const handleClear = () => {
    setSelectedColumnIds([])
  }

  return (
    <Tooltip
      {...props}
      align="center"
      delayDuration={500}
      onClick={(event) => event.stopPropagation()} // prevent column selection
      onOpenChange={handleClear}
      side="bottom"
      sideOffset={1}
      theme="light"
      tip={
        <HiddenColumnsTip
          className={styles.toggleList}
          items={toggleItems}
          onCancel={handleClear}
          onSubmit={handleSubmit}
          onToggle={handleToggle}
          showControls={selectedColumnIds.length > 0}
        />
      }
      tipClassName={styles.tooltip}
    />
  )
}
