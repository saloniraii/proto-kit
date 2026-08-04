import React from "react"
import { ICellRendererParams } from "ag-grid-community"
import CheckMarkIcon from "shared/icons/basic/check-mark.svg?react"
import PlusIcon from "shared/icons/basic/plus.svg?react"
import styles from "./SelectedIcon.module.scss"

type SelectedIconProps = {
  data: ICellRendererParams["data"]
  selectedRowIds: ID[]
}

export const SelectedIcon = ({ data, selectedRowIds }: SelectedIconProps) => {
  const isSelected = selectedRowIds.includes(data.tableId)

  return (
    <div className={styles.selectedIcon}>
      {isSelected ? (
        <CheckMarkIcon color="bahamas600" size="medium" />
      ) : (
        <PlusIcon color="grey500" size="small" />
      )}
    </div>
  )
}
