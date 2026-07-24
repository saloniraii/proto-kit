import { ReactNode, useEffect, useMemo, useRef } from "react"
import { compact } from "lodash"
import { Cell, ColumnInstance, Hooks, Meta, Row, TableInstance } from "react-table"
import { StateCreator } from "zustand"
import { shallow } from "zustand/shallow"
import { DropdownItemProps } from "shared/dropdown_menu/DropdownItem"
import { useTableRef } from "../components/Table"
import { TableSlices } from "../store/store"
import { isFocusOutsideTable } from "./selectionHelpers"

export type ContextMenuProps = DropdownItemProps & { subItems?: ReactNode }

export type ContextMenuOption = Maybe<ContextMenuProps | "separator" | false | "">

type ContextMenuItem = (DropdownItemProps & { subItems?: ReactNode }) | "separator"

type CellContextMenuOptions<D extends object> =
  | ContextMenuOption[]
  | ((
      instance: TableInstance<D>,
      cell: Cell<D>,
      defaultOptions: ContextMenuOption[],
    ) => ContextMenuOption[])

type ContextMenuOptions<D extends object> =
  | ContextMenuOption[]
  | ((
      instance: TableInstance<D>,
      column: ColumnInstance<D>,
      defaultOptions: ContextMenuOption[],
    ) => ContextMenuOption[])

export type UseContextMenuColumnOptions<D extends object> = Partial<{
  cellContextMenuOptions: CellContextMenuOptions<D>
  contextMenuOptions: ContextMenuOptions<D>
  disableCellContextMenu: boolean
  disableContextMenu: boolean
}>

export interface UseContextMenuColumnProps {
  getContextMenuOptions: (defaultOptions?: ContextMenuOption[]) => ContextMenuItem[]
  hasContextMenu: boolean
}

export interface UseContextMenuCellProps {
  getContextMenuOptions: (defaultOptions?: ContextMenuOption[]) => ContextMenuItem[]
  hasContextMenu: boolean
}

export type UseContextMenuSlice = {
  contextMenuClose: () => void
  contextMenuLeft: number
  contextMenuOpen: (
    payload: Pick<
      UseContextMenuSlice,
      "contextMenuTop" | "contextMenuLeft" | "getContextMenuOptions"
    >,
  ) => void
  contextMenuTop: number
  getContextMenuOptions: UseContextMenuCellProps["getContextMenuOptions"]
  isContextMenuOpen: boolean
}

export const contextMenuSlice: StateCreator<TableSlices, [], [], UseContextMenuSlice> = (set) => ({
  isContextMenuOpen: false,
  contextMenuTop: 0,
  contextMenuLeft: 0,
  contextMenuClose: () => set({ isContextMenuOpen: false, getContextMenuOptions: () => [] }),
  contextMenuOpen: ({
    getContextMenuOptions,
    contextMenuTop,
    contextMenuLeft,
  }: Pick<UseContextMenuSlice, "contextMenuTop" | "contextMenuLeft" | "getContextMenuOptions">) =>
    set({ isContextMenuOpen: true, getContextMenuOptions, contextMenuTop, contextMenuLeft }),
  getContextMenuOptions: () => [],
})

export const useContextMenu = <D extends object>(hooks: Hooks<D>) => {
  hooks.getCellProps.push(getCellProps)
  hooks.prepareRow.push(prepareRow)
  hooks.useInstance.push(useInstance)
}

useContextMenu.pluginName = "useContextMenu"

/**
 * Get props for the menu's Trigger
 */
export const useContextMenuTriggerProps = <D extends object>(
  useTableSelector: TableInstance<D>["useTableSelector"],
) => {
  const { top, left } = useTableSelector(
    (state) => ({ top: state.contextMenuTop, left: state.contextMenuLeft }),
    shallow,
  )
  return useMemo(() => {
    return {
      "aria-hidden": true,
      disabled: true,
      style: {
        transform: `translate(${left}px, ${top}px)`,
        position: "fixed",
        pointerEvents: "none",
        top: 0,
        left: 0,
      },
    } as const
  }, [left, top])
}

/**
 * Get props for the menu's Content
 */
export const useContextMenuRootProps = <D extends object>(
  useTableSelector: TableInstance<D>["useTableSelector"],
) => {
  const anchorRef = useRef<Element | null>(null)
  const tableRef = useTableRef()
  const { close, isOpen } = useTableSelector(
    (state) => ({ close: state.contextMenuClose, isOpen: state.isContextMenuOpen }),
    shallow,
  )

  useEffect(() => {
    if (isOpen) {
      anchorRef.current = document.activeElement
    }
  }, [isOpen])

  return useMemo(
    () => ({
      open: isOpen,
      onOpenChange: (open: boolean) => {
        if (!open) {
          close()
          requestAnimationFrame(() => {
            // send focus back unless the focus was moved to an element outside the table
            if (!isFocusOutsideTable(tableRef)) {
              anchorRef.current instanceof HTMLElement && anchorRef.current.focus()
            }
            anchorRef.current = null
          })
        }
      },
    }),
    [close, isOpen, tableRef],
  )
}

/**
 * Get the current options
 */
export const useContextMenuOptions = <D extends object>(
  useTableSelector: TableInstance<D>["useTableSelector"],
  defaultOptions: ContextMenuOption[] = [],
) => {
  const options = useTableSelector((state) => state.getContextMenuOptions(defaultOptions))
  return options
}

const getCellProps = <D extends object, V>(
  props: Record<string, unknown>,
  { cell, instance }: Meta<D, { cell: Cell<D, V> }>,
) => {
  return [
    props,
    {
      onContextMenu: (e: React.MouseEvent) => {
        if (!cell.getContextMenuOptions) return

        e.preventDefault()

        // make sure cell is focused
        e.currentTarget instanceof HTMLElement && e.currentTarget.focus()

        instance._useTableStore.getState().contextMenuOpen({
          contextMenuLeft: e.clientX,
          contextMenuTop: e.clientY,
          getContextMenuOptions: cell.getContextMenuOptions,
        })
      },
    },
  ]
}

function useInstance<D extends object>(instance: TableInstance<D>) {
  const { allColumns } = instance
  instance.isUsingContextMenu = true

  allColumns.forEach((column) => {
    column.hasContextMenu = column.disableContextMenu !== true

    if (column.hasContextMenu) {
      column.getContextMenuOptions = (defaultOptions: ContextMenuOption[] = []) => {
        const options =
          typeof column.contextMenuOptions === "function"
            ? column.contextMenuOptions(instance, column, defaultOptions)
            : column.contextMenuOptions ?? defaultOptions
        return compact(options)
      }
    }
  })
}

function prepareRow<D extends object>(row: Row<D>, { instance }: Meta<D>) {
  row.cells.forEach((cell) => {
    cell.hasContextMenu = cell.column.disableCellContextMenu !== true

    if (cell.hasContextMenu) {
      cell.getContextMenuOptions = (defaultOptions: ContextMenuOption[] = []) => {
        const options =
          typeof cell.column.cellContextMenuOptions === "function"
            ? cell.column.cellContextMenuOptions(instance, cell, defaultOptions)
            : cell.column.cellContextMenuOptions ?? defaultOptions
        return compact(options)
      }
    }
  })
}
