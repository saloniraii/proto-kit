import { useState } from "react"
import { create } from "zustand"
import { subscribeWithSelector } from "zustand/middleware"
import { contextMenuSlice, UseContextMenuSlice } from "../plugins/useContextMenu"
import { selectionSlice, SelectionSlice } from "../plugins/useSelection"

export type TableStore = ReturnType<typeof createTableStore>

/**
 * Combined state for all slices. Must be manually adjusted
 */
export type TableSlices = SelectionSlice & UseContextMenuSlice

/**
 * Sets up shared table store, mixing in various slices
 */
const createTableStore = () =>
  create(
    subscribeWithSelector<TableSlices>((...createArgs) => ({
      ...selectionSlice(...createArgs),
      ...contextMenuSlice(...createArgs),
    })),
  )

/**
 * Gets or creates and returns this table's zustand store
 */
export const useCurrentTableStore = () => {
  const [tableStore] = useState(() => createTableStore())
  return tableStore
}
