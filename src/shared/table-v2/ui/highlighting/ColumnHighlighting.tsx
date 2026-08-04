import React, { CSSProperties } from "react"
import { flexRender, HeaderGroup, RowData } from "@tanstack/react-table"
import { range } from "lodash"
import layers from "../layers.module.scss"
import colors from "styles/sass_abstracts/colors.module.scss"

type ColumnHighlightingProps<TData extends RowData> = {
  endIndex: number
  headerGroups: HeaderGroup<TData>[]
  startIndex: number
}

export const ColumnHighlighting = <TData extends RowData>({
  endIndex,
  headerGroups,
  startIndex,
}: ColumnHighlightingProps<TData>) => {
  return (
    <>
      {range(startIndex, endIndex).map((index) => {
        return headerGroups.map((headerGroup) => {
          const header = headerGroup.headers[index]
          const context = header.getContext()
          const column = header.column

          if (!column.getCanHighlight()) return null

          const style: CSSProperties = {
            // apply default background when column is selected
            backgroundColor: column.getIsSelected() ? colors.scuba025 : undefined,
            height: "calc(var(--header-height) + var(--body-height))",
            pointerEvents: "none",
            position: "absolute",
            mixBlendMode: "multiply",
            top: 0,
            // get start relative to the container (left, center or right)
            left: context.table.getLeafHeaders()[index].getStart(),
            width: column.getSize() - 1,
            zIndex: +layers.highlightingZIndex,
          }

          return flexRender(column.columnDef.columnHighlight, { ...context, key: header.id, style })
        })
      })}
    </>
  )
}
