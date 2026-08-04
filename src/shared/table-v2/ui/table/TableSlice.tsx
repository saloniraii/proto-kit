import React from "react"
import { ColumnPinningPosition, RowData } from "@tanstack/react-table"
import { Body, BodyProps } from "../body"
import { Editing } from "../editing"
import { Footer, FooterProps } from "../footer"
import { Header, HeaderProps } from "../header"
import { ColumnHighlighting } from "../highlighting"
import { Selection } from "../selection"
import styles from "./TableSlice.module.scss"

type TableSliceProps<TData extends RowData> = HeaderProps<TData> &
  BodyProps<TData> &
  FooterProps<TData> & {
    enableColumnEditing?: boolean
    enableColumnHighlighting?: boolean
    enableFooter?: boolean
    getRectForIndex: (rowIndex: number, columnIndex: number) => DOMRect
    isPinned?: ColumnPinningPosition
    paddingLeft?: number
    paddingRight?: number
  }

export const TableSlice = <TData extends RowData>({
  enableColumnEditing,
  enableColumnHighlighting,
  enableContextMenu,
  enableFooter,
  enableSelection,
  endIndex,
  footerGroups,
  getRectForIndex,
  headerGroups,
  height,
  isPinned,
  isResizingColumn,
  measureColumn,
  measureRow,
  onRowPressed,
  paddingLeft,
  paddingRight,
  rows,
  setColumnVisibility,
  startIndex,
  virtualRows,
}: TableSliceProps<TData>) => {
  if (startIndex === endIndex) return null

  const range = { endIndex, startIndex }

  return (
    <div
      className={isPinned ? styles[isPinned] : styles.center}
      style={{ height: "fit-content", paddingLeft, paddingRight }}
    >
      <Header
        {...range}
        enableContextMenu={enableContextMenu}
        headerGroups={headerGroups}
        measureColumn={measureColumn}
        setColumnVisibility={setColumnVisibility}
      />
      <Body
        {...range}
        enableSelection={enableSelection}
        height={height}
        isResizingColumn={isResizingColumn}
        measureRow={measureRow}
        onRowPressed={onRowPressed}
        rows={rows}
        virtualRows={virtualRows}
      />

      {enableColumnHighlighting && <ColumnHighlighting {...range} headerGroups={headerGroups} />}

      {enableColumnEditing && <Editing getRectForIndex={getRectForIndex} isPinned={isPinned} />}

      {enableFooter && <Footer {...range} footerGroups={footerGroups} />}

      {enableSelection && <Selection {...range} getRectForIndex={getRectForIndex} />}
    </div>
  )
}
