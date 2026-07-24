import React, { HTMLAttributes, ReactNode, useEffect, useState } from "react"
import classnames from "classnames"
import { useDrag, useDrop } from "react-dnd"
import { getEmptyImage } from "react-dnd-html5-backend"
import { ColumnInstance, HeaderProps } from "react-table"
import { EllipsisText } from "shared/ellipsis_text/EllipsisText"
import CaretDownIcon from "shared/icons/arrows/caret-down.svg?react"
import SortAscendingIcon from "shared/icons/inline/sort-ascending.svg?react"
import SortDescendingIcon from "shared/icons/inline/sort-descending.svg?react"
import FilterIcon from "shared/icons/shopping/filter.svg?react"
import { ColumnFilterInput } from "shared/table/components/header/ColumnFilterInput"
import { OldTooltip } from "shared/tooltip/OldTooltip"
import { moveItem } from "utilities/arrayUtilities"
import { ColumnHeaderInput } from "./ColumnHeaderInput"
import { ColumnResizer } from "./ColumnResizer"
import { ColumnSnapshot } from "./ColumnSnapshot"
import { EditableColumnHeader } from "./EditableColumnHeader"
import { HeaderContextMenu } from "./HeaderContextMenu"
import { HiddenColumns } from "./HiddenColumns"
import styles from "./ColumnHeader.module.scss"

export type DragItem<D extends object> = ColumnInstance<D>
type DragCollected = { isDragging: boolean }
type DropCollected<D extends object> = { canDrop: boolean; dragItem?: DragItem<D>; isOver: boolean }

export type ColumnHeaderProps<D extends object = {}> = HeaderProps<D> & {
  alwaysShowContextIcon?: boolean
  children?: ReactNode
  className?: string
  disableTooltip?: boolean
  icon?: ReactNode
  isSelected?: boolean
  onClick?: HTMLAttributes<HTMLDivElement>["onClick"]
  onDoubleClick?: HTMLAttributes<HTMLDivElement>["onDoubleClick"]
}

export const ColumnHeader = <D extends object = {}>({
  allColumns,
  alwaysShowContextIcon,
  children,
  className,
  column,
  disableTooltip,
  headers,
  isSelected,
  icon,
  onClick,
  onDoubleClick,
  setAllFilters,
  setColumnOrder,
  setHiddenColumns,
  useTableSelector,
}: ColumnHeaderProps<D>) => {
  const [columnWidth, setColumnWidth] = useState(column.width)
  const hiddenColumns = useTableSelector((state) => state.hiddenColumns)
  const headerHeight = useTableSelector((state) => state.headerHeight ?? state.rowHeight)

  const { align = "left" } = column
  const dragType = `header-${column.depth}`
  const canDrag =
    !!setColumnOrder &&
    !column.disableReorder &&
    !column.isResizing &&
    !column.isIndex &&
    !column.isFrozen
  const SortIcon = column.isSortedDesc ? SortDescendingIcon : SortAscendingIcon
  const [showFilterInput, setShowFilterInput] = React.useState(false)
  const onDrop = React.useCallback(
    (sourceId: string, targetId: string) => {
      if (!setColumnOrder) return
      if (sourceId === targetId) return
      const columns = headers.map((column) => column.id)
      const columnOrder = moveItem(columns, sourceId, columns.indexOf(targetId))
      setColumnOrder(columnOrder)
    },
    [headers, setColumnOrder],
  )

  const [{ isDragging }, drag, preview] = useDrag<DragItem<D>, unknown, DragCollected>(
    () => ({
      type: dragType,
      item: column,
      canDrag,
      collect: (monitor) => ({ isDragging: monitor.isDragging() }),
    }),
    [canDrag],
  )

  const [{ canDrop, isOver, dragItem }, drop] = useDrop<DragItem<D>, unknown, DropCollected<D>>(
    () => ({
      accept: dragType,
      collect: (monitor) => ({
        canDrop: monitor.canDrop(),
        isOver: monitor.isOver(),
        dragItem: monitor.getItem(),
      }),
      canDrop: () => canDrag,
      drop: (item) => onDrop(item.id, column.id),
    }),
    [canDrag, onDrop],
  )

  useEffect(() => {
    // do not use the default preview
    preview(getEmptyImage(), { captureDraggingState: true })
  }, [])

  useEffect(() => {
    !column.isResizing && setColumnWidth(column.width)
  }, [column.isResizing, column.width])

  return (
    <>
      <HeaderContextMenu
        asChild
        asContextMenu
        column={column}
        onToggleFilter={() => setShowFilterInput(!showFilterInput)}
        removeFilters={setAllFilters}
      >
        {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
        <div
          className={classnames(
            styles.headerCell,
            column.isIndex && styles.indexCell,
            styles[align],
            canDrag && styles.draggable,
            isDragging && styles.dragging,
            canDrop && isOver && styles.draggingOver,
            column.disableResizing && styles.fixedSize,
            className,
          )}
          data-column-hidden={!column.isVisible}
          data-column-highlighted={column.isHighlighted}
          data-column-id={column.id}
          data-column-index={column.index}
          data-cy="table-column-header"
          data-selected={isSelected}
          onClick={onClick}
          onDoubleClick={onDoubleClick}
          ref={drag}
          {...column.getHeaderProps()}
        >
          <div className={styles.alignment} data-cy="header-text" {...column.getAlignmentProps?.()}>
            {icon}
            <EllipsisText key={columnWidth} disableTooltip={disableTooltip}>
              {children}
            </EllipsisText>

            {column.isSorted && (
              <div className={styles.sortIcon}>
                <SortIcon color={isSelected ? "grey050" : "grey750"} />
              </div>
            )}
            {column.filterValue && (
              <div className={styles.filterIcon}>
                <OldTooltip
                  id="filter-icon-tooltip"
                  place="top"
                  tip={`Filtered by ${column.filterValue}`}
                  type="dark"
                  usePortal
                >
                  <FilterIcon
                    color={isSelected ? "grey050" : "grey750"}
                    onClick={(e) => {
                      e.stopPropagation()
                      setShowFilterInput(!showFilterInput)
                    }}
                    size="x-small"
                  />
                </OldTooltip>
              </div>
            )}
          </div>

          <ColumnSnapshot
            className={styles.columnSnapshot}
            column={column}
            ref={drop}
            visible={!!dragItem}
          />

          <HeaderContextMenu
            column={column}
            onToggleFilter={() => setShowFilterInput(!showFilterInput)}
            removeFilters={setAllFilters}
            triggerClassName={classnames(styles.contextIcon, {
              [styles.alwaysShowContextIcon]: alwaysShowContextIcon,
            })}
          >
            <CaretDownIcon color="grey400" size="small" />
          </HeaderContextMenu>

          {showFilterInput && (
            <ColumnFilterInput
              column={column}
              onClose={() => setShowFilterInput(false)}
              onFilterChange={setAllFilters}
            />
          )}
        </div>
      </HeaderContextMenu>

      {column.canHighlight && (
        <ColumnSnapshot
          column={column}
          portal="[data-portal='layer-1']"
          visible={column.isHighlighted}
          {...column.getHighlightedProps()}
        />
      )}

      {column.isVisible && (
        <ColumnSnapshot column={column} portal="[data-portal='layer-2']" visible>
          {column.canResize && column.getResizerProps && (
            <ColumnResizer isResizing={column.isResizing} {...column.getResizerProps()} />
          )}

          {setHiddenColumns && (
            <HiddenColumns
              allColumns={allColumns}
              allHiddenColumns={hiddenColumns}
              column={column}
              headerHeight={headerHeight}
              setHiddenColumns={setHiddenColumns}
            />
          )}
        </ColumnSnapshot>
      )}
    </>
  )
}

ColumnHeader.Editable = EditableColumnHeader
ColumnHeader.Input = ColumnHeaderInput
