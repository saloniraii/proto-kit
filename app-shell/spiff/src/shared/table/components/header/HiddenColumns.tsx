import React, { useMemo } from "react"
import { map, takeRightWhile, takeWhile, without } from "lodash"
import { ColumnInstance, IdType, TableInstance } from "react-table"
import { Flex } from "design_system/Flex"
import CaretLeftIcon from "shared/icons/inline/caret-left.svg?react"
import CaretRightIcon from "shared/icons/inline/caret-right.svg?react"
import { defaultHeaderHeight } from "shared/table/plugins/useRowDensity"
import { HiddenColumnsTooltip } from "./HiddenColumnsTooltip"
import styles from "./HiddenColumns.module.scss"

type HiddenColumnsProps<D extends object = {}> = {
  allColumns: ColumnInstance<D>[]
  allHiddenColumns?: IdType<D>[]
  column: ColumnInstance<D>
  headerHeight?: number
  setHiddenColumns: TableInstance<D>["setHiddenColumns"]
}

export const HiddenColumns = <D extends object = {}>({
  allColumns,
  allHiddenColumns = [],
  column,
  headerHeight = defaultHeaderHeight,
  setHiddenColumns,
}: HiddenColumnsProps<D>) => {
  // hidden columns to the right
  const hiddenColumns = useMemo(() => {
    const columns = takeRightWhile(allColumns, ({ id }) => id !== column.id)
    return takeWhile(columns, (column) => !column.isVisible).filter((column) => column.canHide)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allHiddenColumns.length])
  const hiddenColumnIds = map(hiddenColumns, "id")

  if (!hiddenColumns.length) return null

  const handleShowColumns = (columnIds: IdType<D>[]) => {
    setHiddenColumns((allHiddenColumns) => without(allHiddenColumns, ...columnIds))
  }

  const count = hiddenColumns.length > 9 ? "9+" : hiddenColumns.length

  return (
    <>
      <HiddenColumnsTooltip
        containerClass={styles.button}
        containerStyle={{ top: headerHeight / 2 }}
        hiddenColumns={hiddenColumns}
        id={`hidden-columns-tooltip-${column.id}`}
        onShowColumns={handleShowColumns}
      >
        <Flex
          align="center"
          data-cy="hidden-column-flex"
          grow={1}
          justify="space-around"
          onClick={() => handleShowColumns(hiddenColumnIds)}
        >
          <CaretLeftIcon color="white" size="x-small" />
          {count}
          <CaretRightIcon color="white" size="x-small" />
        </Flex>
      </HiddenColumnsTooltip>

      <div className={styles.columnLine} />
    </>
  )
}
