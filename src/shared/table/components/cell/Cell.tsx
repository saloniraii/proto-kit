import React, { ReactNode, useRef, useState } from "react"
import { Cell as CellType } from "react-table"
import { Flex, FlexProps } from "design_system/Flex/Flex"
import { ErrorPopover } from "shared/feedback/ErrorPopover"
import { useMountEffect } from "shared/hooks"
import { LoaderCell } from "shared/table-v2/ui"
import { BooleanCell } from "./BooleanCell"
import { CheckBoxCell } from "./CheckBoxCell"
import { ChipCell } from "./ChipCell"
import { ChipListCell } from "./ChipListCell"
import { CurrencyCell } from "./CurrencyCell"
import { DateCell } from "./DateCell"
import { DropdownMenuCell } from "./DropdownMenuCell"
import { IndexCell } from "./IndexCell"
import { LinkCell } from "./LinkCell"
import { NumberCell } from "./NumberCell"
import { PercentageCell } from "./PercentageCell"
import { PlanCell } from "./PlanCell"
import { QuotaCell } from "./QuotaCell"
import { RowCheckboxCell } from "./RowCheckboxCell"
import { StatusCell } from "./StatusCell"
import { TextCell } from "./TextCell"
import { TooltipCell } from "./TooltipCell"
import { TypeaheadCell } from "./TypeaheadCell"
import { UserCell } from "./UserCell"
import { CellInput } from "./components/CellInput"

type Props<D extends object = {}, V = any> = {
  cell: CellType<D, V>
  children?: ReactNode
  className?: string
  errorPopoverDelay?: number
  errorPopoverOffset?: number
  errors?: ReactNode[]
  showErrorPopover?: boolean
  style?: React.CSSProperties
} & Pick<FlexProps, "justify" | "wrap">

export const Cell = <D extends object = {}, V = any>({
  cell,
  children,
  className,
  errorPopoverOffset,
  errorPopoverDelay,
  errors = cell.validationMessages,
  justify,
  showErrorPopover = true,
  style: cellStyle = {},
  wrap = "wrap",
}: Props<D, V>) => {
  const ref = useRef<HTMLDivElement>(null)
  const [isHovered, setIsHovered] = useState(false)
  const style = { width: "100%", ...cellStyle }

  useMountEffect(() => {
    const element = ref.current?.parentElement
    let hoveredTimer: NodeJS.Timeout
    if (!element) return

    const onMouseEnter = () => {
      if (errorPopoverDelay) {
        hoveredTimer = setTimeout(() => setIsHovered(true), errorPopoverDelay)
        return
      }
      setIsHovered(true)
    }

    const onMouseLeave = () => {
      if (errorPopoverDelay) {
        clearTimeout(hoveredTimer)
      }
      setIsHovered(false)
    }

    element.addEventListener("mouseenter", onMouseEnter)
    element.addEventListener("mouseleave", onMouseLeave)

    return () => {
      element.removeEventListener("mouseenter", onMouseEnter)
      element.removeEventListener("mouseleave", onMouseLeave)
    }
  })

  const hasErrors = errors?.length > 0
  const isNull = cell.value === null

  // Renders empty unless editing or has errors.
  const isEmpty = isNull && !cell.isEditing && !hasErrors

  return (
    <Flex
      align="center"
      className={className}
      data-cy="table-row-cell-value"
      grow={1}
      justify={justify}
      ref={ref}
      style={style}
      wrap={wrap}
      {...cell.getAlignmentProps?.({ style })}
    >
      {isEmpty ? null : children ?? cell.value}
      {showErrorPopover && errors?.length > 0 && (
        <ErrorPopover
          errors={errors}
          open={cell.isFocused || isHovered}
          sideOffset={errorPopoverOffset}
        />
      )}
    </Flex>
  )
}

Cell.Boolean = BooleanCell
Cell.CheckBox = CheckBoxCell
Cell.Chip = ChipCell
Cell.ChipList = ChipListCell
Cell.Currency = CurrencyCell
Cell.Date = DateCell
Cell.DropdownMenu = DropdownMenuCell
Cell.Index = IndexCell
Cell.Input = CellInput
Cell.Link = LinkCell
Cell.Loader = LoaderCell
Cell.Number = NumberCell
Cell.Percentage = PercentageCell
Cell.Plan = PlanCell
Cell.Quota = QuotaCell
Cell.RowCheckbox = RowCheckboxCell
Cell.Status = StatusCell
Cell.Text = TextCell
Cell.Tooltip = TooltipCell
Cell.Typeahead = TypeaheadCell
Cell.User = UserCell
