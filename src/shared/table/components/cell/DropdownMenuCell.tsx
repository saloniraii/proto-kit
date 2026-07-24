import React from "react"
import classNames from "classnames"
import { CellProps } from "react-table"
import { DropdownItem, DropdownMenu } from "shared/dropdown_menu"
import { DropdownItemProps } from "shared/dropdown_menu/DropdownItem"
import { useTranslation } from "src/i18n"
import { memoBy } from "utilities/memoBy"
import { Cell } from "./Cell"
import styles from "./DropdownMenuCell.module.scss"

type DropdownMenuCellProps<D extends object = {}> = CellProps<D, string> & {
  align?: "center" | "end" | "start"
  dropdownItems: DropdownItemProps[]
  size?: "small" | "medium"
}

export const DropdownMenuCell = memoBy(
  <D extends object = {}>({
    align,
    dropdownItems,
    size = "medium",
    ...props
  }: DropdownMenuCellProps<D>) => {
    const { t: tCommon } = useTranslation("common")

    return (
      <Cell {...props}>
        <DropdownMenu
          align={align}
          ariaLabel={tCommon("More")}
          size={size}
          triggerClassName={classNames("dropdown-trigger", styles.dropdownCellMenuTrigger)}
          useEllipsisIcon
        >
          {dropdownItems.map((item) => (
            <DropdownItem {...item} />
          ))}
        </DropdownMenu>
      </Cell>
    )
  },
)
