import { Column } from "@tanstack/react-table"

export enum DragItemType {
  Column = "column",
}

type ColumnDragItem = Column<any> & { type: DragItemType.Column }

export type DragItem = ColumnDragItem

export type DropTarget = Column<any>
