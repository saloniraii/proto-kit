import { useCallback, useEffect, useMemo } from "react"
import { isEqual } from "lodash"
import {
  Cell,
  ColumnInstance,
  Hooks,
  Meta,
  Row,
  TableCellProps,
  TableInstance,
  ensurePluginOrder,
  makePropGetter,
  useGetLatest,
} from "react-table"
import { StateCreator } from "zustand"
import { shallow } from "zustand/shallow"
import {
  Index,
  autoFillSelection,
  eraseSelection,
  expandRowSelection,
  findNearestCellIndex,
  findScrollElement,
  focusCell,
  getAutoFillCells,
  getIsHandleCorner,
  getNavigationIndex,
  getSelectedCells,
  getSelectionPosition,
  isCellSelected,
  isEraseKey,
  isFocusOutsideTable,
  isNavigationKey,
  isRowSelected,
  isSelectionRightClick,
  removeIndexFromSelection,
  tryFocusCell,
} from "shared/table/plugins/selectionHelpers"
import { TableSlices } from "shared/table/store/store"
import { getIsMac } from "utilities/keyboard"
import {
  getIsCheckboxCellElement,
  getIsToggleKeyPress,
} from "../components/cell/CheckBoxCell.helpers"
import { copyToClipboard, pasteFromClipboard } from "./copyAndPasteHelpers"
import { getCutSelection } from "./cutAndPasteHelpers"

export type UseSelectionOptions<D extends object> = Partial<{
  /**
   * Prevents selection state from being reset when data or columns update. Useful for controlled
   * tables where the user is editing and the data beneath the table is constantly changing.
   */
  autoResetSelection: boolean
  disableAutoFill: boolean
  disableSelection: boolean
  onCellFocus: (event: React.FocusEvent<HTMLElement>, index: Index) => void
  /** An optional callback fired whenever the user selects some rows. Must be *memoized*. */
  onRowSelectChange: (selectedRows: Row<D>[]) => void
}>

export interface UseSelectionInstanceProps<D extends object> {
  copySelection: VoidFunction
  cutSelection: VoidFunction
  disableSelection?: boolean
  getSelectedFlatRows: () => Row<D>[]
  isSelectionEnabled?: boolean
  /** An optional callback fired whenever the user selects some rows */
  onRowSelectChange?: (selectedRows: Row<D>[]) => void
  resetSelection: (options?: { keepFocus?: boolean }) => void
  /** @deprecated Use `getSelectedFlatRows` or `onRowSelectChange` instead */
  selectedFlatRows: Row<D>[]
}

interface UseSelectionState {
  anchorIndex: Index | null
  /* A separate selection, just for autofilling */
  autoFillCells: Index[]
  /* Copied cells, for copy and paste */
  copiedCells: Index[]
  isAutoFilling: boolean
  isCutting: boolean
  isSelecting: boolean
  navigationIndex: Index | null
  navigationScrollTop: Maybe<number>
  /** TODO: Remove this in favor of instance.scrollElement */
  scrollElement: HTMLElement | null
  selectedCells: Index[]
}

export type UseSelectionColumnOptions<D extends object> = Partial<{
  enableRowSelection: boolean
  /** Convert a cell value to a blank value. Clear it out! By default the value will become `null` */
  eraseValue?: (value: unknown, cell: Cell<D>) => unknown | null
  fromClipboard: (value: string, cell: Cell<D>) => unknown
  toClipboard: <C extends ColumnInstance<D>, R extends Row<D>>(
    value: R["values"][C["id"]],
    column: C,
    row: R,
  ) => string | { data: object; value: string }
}>

export interface UseSelectionGetCellProps<D extends object> {
  instance: TableInstance<D>
}

export interface UseSelectionCellProps {
  canAutoFill: boolean
  canSelect: boolean
  focus: () => void
  getAutoFillProps: (props?: Partial<{}>) => {}
  index: Index
  isAutoFillSelected: boolean
  isFocused: boolean
  isSelected: boolean
}

type SelectionActions = {
  /** Begin an autofill-drag event */
  enableAutoFill: (action: { element: HTMLElement; index: Index }) => void
  /** Expand selected cells to include autofill cells */
  mergeAutoFillSelection: () => void
  /** Add a single cell to the current selection */
  selectionAppend: (action: {
    index: Index
    instance: TableInstance<any>
    selected: boolean
  }) => void
  selectionCopy: (action: { copiedCells: Index[] }) => void
  selectionCut: (action: { copiedCells: Index[] }) => void
  /** End a selection-drag event */
  selectionEnd: () => void
  /** Reset back to initial state */
  selectionReset: (action: { instance: TableInstance<any>; keepFocus?: boolean }) => void
  /** Select a cell. Can optionally begin a selection-drag event */
  selectionSelect: (action: {
    element: HTMLElement
    index: Index
    instance: TableInstance<any>
    isSelecting?: boolean
  }) => void
  /** Indicates an index being hovered during an ongoing selection-drag event */
  selectionSelecting: (action: { index: Index; instance: TableInstance<any> }) => void
  /** Set selection to a new rectangular set of cells */
  selectionSet: (action: { anchorIndex: Index; navigationIndex: Index | null }) => void
}

export type SelectionSlice = UseSelectionState & SelectionActions

export const useSelection = <D extends object>(hooks: Hooks<D>) => {
  hooks.getAutoFillProps = [defaultGetAutoFillProps]
  hooks.prepareRow.push(prepareRow)
  hooks.useInstance.push(useInstance)
}

useSelection.pluginName = "useSelection"

const defaultGetAutoFillProps = <D extends object>(
  props: Partial<TableCellProps<D>>,
  { instance }: Meta<D, { cell: Cell<D> }>,
) => {
  const onMouseDown = (e: React.MouseEvent) => {
    e.preventDefault() // Prevent cell actions
    e.stopPropagation() // Prevent cell actions
    const index = e.currentTarget
      .closest("[data-index]")
      ?.getAttribute("data-index")
      ?.split("-")
      .map(Number) as Index
    instance.getState().enableAutoFill({
      element: e.currentTarget as HTMLElement,
      index,
    })
  }

  return [props, { "data-autofill-handle": true, onMouseDown }]
}

function useInstance<D extends object>(instance: TableInstance<D>) {
  ensurePluginOrder(instance.plugins, ["useCommon", "useCellValidation"], "useSelection")
  const getInstance = useGetLatest(instance)

  instance.isSelectionEnabled = !instance.disableSelection

  const copySelection = useCallback(() => {
    const instance = getInstance()
    const { selectionCopy, selectedCells } = instance.getState()
    const copiedCells = removeIndexFromSelection(selectedCells, instance)
    selectionCopy({ copiedCells })
    copyToClipboard(instance)
  }, [getInstance])

  const cutSelection = useCallback(() => {
    const instance = getInstance()
    const { selectionCut, selectedCells } = instance.getState()
    const copiedCells = getCutSelection(instance, selectedCells)
    copyToClipboard(instance, true)
    selectionCut({ copiedCells })
  }, [getInstance])

  const resetSelection = useCallback(
    ({ keepFocus }: { keepFocus?: boolean } = {}) => {
      const instance = getInstance()
      instance.getState().selectionReset({ instance, keepFocus })
    },
    [getInstance],
  )

  useAutoResetSelection(instance, resetSelection)

  useSelectionDocumentHandlers(instance)

  const getSelectedFlatRows: TableInstance<D>["getSelectedFlatRows"] = useCallback(
    function getSelectedFlatRows() {
      const { getState, rows, visibleColumns } = getInstance()
      const { selectedCells } = getState()
      return rows.filter((row) => {
        row.isSelected = isRowSelected(row.currentIndex, selectedCells, visibleColumns)
        return row.isSelected
      })
    },
    [getInstance],
  )

  useOnRowSelectChange(instance)

  const selectedFlatRows = getSelectedFlatRows()

  Object.assign(instance, {
    copySelection,
    cutSelection,
    getSelectedFlatRows,
    resetSelection,
    selectedFlatRows,
  })
}

function prepareRow<D extends object>(row: Row<D>, { instance }: Meta<D>) {
  const { scrollToIndex, disableSelection, getHooks, getState } = instance
  const { scrollElement } = getState()

  if (disableSelection === true) return

  row.cells.forEach((cell) => {
    cell.canSelect = true
    cell.focus = () => focusCell(cell.index, scrollElement, scrollToIndex)
    cell.getAutoFillProps = makePropGetter(getHooks().getAutoFillProps, { instance, cell })
  })
}

const initialState: UseSelectionState = {
  anchorIndex: null,
  autoFillCells: [],
  copiedCells: [],
  isAutoFilling: false,
  isCutting: false,
  isSelecting: false,
  navigationIndex: null,
  navigationScrollTop: null,
  scrollElement: null,
  selectedCells: [],
}

/**
 * Creates a store to hold a single table's selection state
 */
export const selectionSlice: StateCreator<TableSlices, [], [], SelectionSlice> = (set) => ({
  ...initialState,
  selectionReset: (action) =>
    set((state) => ({
      anchorIndex: action.keepFocus ? state.anchorIndex : null,
      autoFillCells: [],
      copiedCells: [],
      navigationIndex: action.keepFocus ? state.anchorIndex : null,
      isAutoFilling: false,
      isCutting: false,
      isSelecting: false,
      selectedCells:
        action.keepFocus && state.anchorIndex
          ? expandRowSelection([state.anchorIndex], action.instance)
          : [],
    })),
  selectionSelect: (action) =>
    set((state) => {
      const scrollElement = state.scrollElement ?? findScrollElement(action.element)
      return {
        anchorIndex: action.index,
        navigationScrollTop: scrollElement?.scrollTop,
        navigationIndex: action.index,
        isSelecting: action.isSelecting || false,
        scrollElement,
        selectedCells: expandRowSelection([action.index], action.instance),
      }
    }),
  selectionAppend: (action) =>
    set((state) => {
      const newSelectedCells = action.selected
        ? state.selectedCells.filter((index) => !isEqual(index, action.index))
        : [...state.selectedCells, action.index]
      return {
        navigationIndex: action.index,
        selectedCells: expandRowSelection(newSelectedCells, action.instance),
      }
    }),
  selectionSelecting: (action) =>
    set((state) => {
      const anchorIndex = state.anchorIndex || action.index

      const selectedCells = state.isAutoFilling
        ? state.selectedCells
        : expandRowSelection(getSelectedCells(anchorIndex, action.index, "xy"), action.instance)

      const autoFillCells = state.isAutoFilling
        ? getAutoFillCells(state.selectedCells, action.index)
        : state.autoFillCells

      return {
        anchorIndex,
        autoFillCells,
        navigationIndex: action.index,
        selectedCells,
      }
    }),
  selectionCopy: (action) => set({ copiedCells: action.copiedCells, isCutting: false }),
  selectionCut: (action) =>
    set(() => {
      const copiedCells = action.copiedCells
      const isCutting = copiedCells.length > 0
      return { copiedCells, isCutting, selectedCells: [] }
    }),
  selectionEnd: () =>
    set({
      autoFillCells: [],
      isAutoFilling: false,
      isSelecting: false,
    }),
  selectionSet: (action) =>
    set(() => ({
      autoFillCells: [],
      anchorIndex: action.anchorIndex,
      copiedCells: [],
      navigationIndex: action.navigationIndex,
      selectedCells: getSelectedCells(
        action.anchorIndex,
        action.navigationIndex ?? action.anchorIndex,
      ),
      isAutoFilling: false,
      isCutting: false,
      isSelecting: false,
    })),
  enableAutoFill: (action) =>
    set((state) => {
      const scrollElement = state.scrollElement ?? findScrollElement(action.element)
      return {
        autoFillCells: getAutoFillCells(state.selectedCells, action.index),
        navigationScrollTop: scrollElement?.scrollTop,
        isAutoFilling: true,
        isSelecting: true,
        scrollElement,
      }
    }),
  mergeAutoFillSelection: () =>
    set((state) => {
      const selectedCells = Array.from(new Set([...state.autoFillCells, ...state.selectedCells]))
      return {
        autoFillCells: [],
        selectedCells,
        isAutoFilling: false,
        isSelecting: false,
      }
    }),
})

/** Fires the `onRowSelectChange` callback if one is provided by the consumer */
const useOnRowSelectChange = <D extends object>(instance: TableInstance<D>) => {
  const getInstance = useGetLatest(instance)
  const { _useTableStore: useTableStore, onRowSelectChange, state } = instance

  useEffect(() => {
    if (!onRowSelectChange) return

    // Be sure to fire the callback here at subscription time, not only when state changes
    const selectedRows = getInstance().getSelectedFlatRows()
    if (selectedRows.length) onRowSelectChange(selectedRows)

    return useTableStore.subscribe(
      () => getInstance().getSelectedFlatRows(),
      (selectedRows) => onRowSelectChange(selectedRows),
      { equalityFn: shallow },
    )
  }, [getInstance, onRowSelectChange, useTableStore, state.sortBy])
}

/**
 * Automatically reset table selection state on certain changes, unless specifically opted out.
 */
const useAutoResetSelection = <D extends object>(instance: TableInstance<D>, reset: () => void) => {
  const { autoResetSelection = true } = instance
  const getAutoResetSelection = useGetLatest(autoResetSelection)

  useEffect(() => {
    if (getAutoResetSelection()) {
      reset()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    instance.data,
    instance.columns,
    instance.state.columnOrder,
    instance.state.globalFilter,
    instance.state.sortBy,
  ])
}

/**
 * Apply some mouse and key handlers directly to the document, so they can operate even when the cell
 * they are targeting is currently unmounted due to virtualization.
 */
const useSelectionDocumentHandlers = <D extends object>(instance: TableInstance<D>) => {
  const { getState } = instance
  const { selectionCut, selectionEnd, mergeAutoFillSelection, selectionReset, selectionSelecting } =
    getState()

  const { disableSelection } = instance

  const getInstance = useGetLatest(instance)

  useEffect(() => {
    if (disableSelection === true) return

    let selectingTimerId: NodeJS.Timeout
    const dragSelecting = (e: MouseEvent) => {
      const { scrollElement } = getState()
      if (!scrollElement) return
      const index = findNearestCellIndex(scrollElement, e)
      index && selectionSelecting({ index, instance: getInstance() })

      // keep scrolling and selecting even if mouse stops
      selectingTimerId = setTimeout(() => dragSelecting(e), 100)
    }

    const handlers = {
      onKeyDown: (e: KeyboardEvent) => {
        const instance = getInstance()
        const { scrollToIndex } = instance
        const { editMode, isCutting, navigationIndex, scrollElement } = getState()

        const isNormalEditModeKeyPress = editMode === "normal" && e.key !== "Enter"
        const isEditModeKeyPress = editMode && !isNavigationKey(e.key) && e.key !== "Enter"
        const isCheckBoxToggleKeyPress =
          getIsCheckboxCellElement(e.target) && getIsToggleKeyPress(e.key)

        if (
          !navigationIndex ||
          isFocusOutsideTable(instance.tableRef, "rowgroup") ||
          isNormalEditModeKeyPress ||
          isEditModeKeyPress ||
          isCheckBoxToggleKeyPress
        )
          return

        if (e.key === "Enter" && !e.defaultPrevented) {
          const index = getNavigationIndex(navigationIndex, "ArrowDown", instance)
          return focusCell(index, scrollElement, scrollToIndex)
        }

        if (isNavigationKey(e.key)) {
          e.preventDefault()

          const index = getNavigationIndex(navigationIndex, e.key, instance)

          // If navigating with shiftKey, don't move focus to the next cell, just the navigationIndex
          if (e.shiftKey) {
            scrollToIndex(index)
            return selectionSelecting({ index, instance })
          }

          // Cell's focus handler will update selection state
          focusCell(index, scrollElement, scrollToIndex)
        }

        const modifier = getIsMac() ? e.metaKey : e.ctrlKey

        if (modifier && e.key === "c") {
          instance.copySelection()
        }
        if (modifier && e.key === "x") {
          instance.cutSelection()
        }
        if (modifier && e.key === "v") {
          pasteFromClipboard(instance)
        }
        if (e.key === "Escape" && isCutting) {
          selectionReset({ instance, keepFocus: true })
        }
        if (isEraseKey(e.key)) {
          eraseSelection(instance)
        }
      },
      onMouseMove: (e: MouseEvent) => {
        const state = getState()

        if (state.isSelecting) {
          clearTimeout(selectingTimerId)
          dragSelecting(e)
        }
      },
      onMouseUp: () => {
        const instance = getInstance()
        const state = getState()

        if (state.isSelecting) {
          clearTimeout(selectingTimerId)

          if (state.isAutoFilling) {
            autoFillSelection(instance, mergeAutoFillSelection)
            return
          }

          selectionEnd()
        }
      },
      onScroll: () => {
        const { anchorIndex, scrollElement } = getState()
        if (!scrollElement) return

        if (anchorIndex && document.activeElement === document.body) {
          // try to focus in case virtualized cell was mounted again
          tryFocusCell(anchorIndex, scrollElement)
        }
      },
    }

    const { scrollElement } = getState()

    document.addEventListener("keydown", handlers.onKeyDown)
    document.addEventListener("mousemove", handlers.onMouseMove, { passive: true })
    document.addEventListener("mouseup", handlers.onMouseUp, { passive: true })
    scrollElement?.addEventListener("scroll", handlers.onScroll, { passive: true })

    return () => {
      document.removeEventListener("keydown", handlers.onKeyDown)
      document.removeEventListener("mousemove", handlers.onMouseMove)
      document.removeEventListener("mouseup", handlers.onMouseUp)
      scrollElement?.removeEventListener("scroll", handlers.onScroll)
    }
  }, [
    selectionCut,
    disableSelection,
    selectionEnd,
    mergeAutoFillSelection,
    getInstance,
    getState,
    selectionReset,
    selectionSelecting,
  ])
}

/** Memoize a cell's index array */
const useStableIndex = (index: Index) => {
  const indexStr = index.join("-")
  return useMemo(() => indexStr.split("-").map(Number) as unknown as Index, [indexStr])
}

/**
 * Returns props to be applied to a cell element. These props include handlers
 * and data attributes used to indicate selection state.
 *
 * A cell is subscribed to changes on the zustand store to ensure they only
 * update when absolutely necessary.
 */
export const useSelectionCellProps = <D extends object, V>(
  cell: Cell<D, V>,
  instance: TableInstance<D>,
) => {
  const getInstance = useGetLatest(instance)
  const { _useTableStore, useTableSelector } = instance
  const index = useStableIndex(cell.index)

  const {
    isAutoFilling,
    isCellEditing,
    isSelecting,
    isSelected,
    selectionX,
    selectionY,
    isAutoFillSelected,
    autoFillingX,
    autoFillingY,
    isCopying,
    copyingX,
    copyingY,
  } = useTableSelector((state) => {
    const isAutoFillSelected = isCellSelected(index, state.autoFillCells)
    const isCopying = isCellSelected(index, state.copiedCells)
    const isSelected = isCellSelected(index, state.selectedCells)
    const isCellEditing = state.cellEditingId === cell.id

    return {
      isAutoFilling: state.isAutoFilling,
      isCellEditing,
      isSelecting: state.isSelecting && !state.isAutoFilling && isSelected,
      isSelected,
      selectionX: isSelected && getSelectionPosition(index, state.selectedCells, "x"),
      selectionY: isSelected && getSelectionPosition(index, state.selectedCells, "y"),
      isAutoFillSelected,
      autoFillingX:
        isAutoFillSelected &&
        getSelectionPosition(index, state.autoFillCells.concat(state.selectedCells), "x"),
      autoFillingY:
        isAutoFillSelected &&
        getSelectionPosition(index, state.autoFillCells.concat(state.selectedCells), "y"),
      isCopying,
      copyingX: isCopying && getSelectionPosition(index, state.copiedCells, "x"),
      copyingY: isCopying && getSelectionPosition(index, state.copiedCells, "y"),
    }
  }, shallow)

  const onMouseDown = useCallback(
    (e: React.MouseEvent) => {
      const instance = getInstance()
      if (instance.isUsingContextMenu && isSelectionRightClick(e)) {
        // prevent focus when right-clicking inside the selection
        return e.preventDefault()
      }

      if (e.detail === 2) return // double-click

      const { anchorIndex, selectionAppend, selectionSelect, selectionSelecting } =
        _useTableStore.getState()
      const modifier = getIsMac() ? e.metaKey : e.ctrlKey

      if (modifier) {
        selectionAppend({ index, instance, selected: isSelected })
        return
      }
      if (e.shiftKey && anchorIndex) {
        e.preventDefault() // prevent focus while selecting a range
        selectionSelecting({ index, instance })
        return
      }

      selectionSelect({
        index,
        element: e.currentTarget as HTMLElement,
        isSelecting: true,
        instance,
      })
    },
    [getInstance, index, isSelected, _useTableStore],
  )

  const onFocus = useCallback(
    (e: React.FocusEvent) => {
      e.currentTarget.scrollIntoView({ block: "nearest" })

      const instance = getInstance()

      instance.onCellFocus?.(e, index)

      const { selectionSelect } = _useTableStore.getState()

      const prevCellIndex = [index[0], index[1] - 1]
      const isPrevColumnRowSelector =
        instance.visibleColumns[prevCellIndex[1]]?.enableRowSelection === true
      const wasPrevCellFocused =
        e.relatedTarget instanceof HTMLElement &&
        e.relatedTarget?.dataset?.index === prevCellIndex.join("-")

      // If row selection column had focus then the entire row was selected. When focus moves to
      // *this* cell, dispatch select action to shrink focus.
      const wasRowSelectionColumnFocused = isPrevColumnRowSelector && wasPrevCellFocused

      if (!isSelected || wasRowSelectionColumnFocused) {
        selectionSelect({ index, element: e.currentTarget as HTMLElement, instance })
      }
    },
    [getInstance, index, isSelected, _useTableStore],
  )

  return {
    onMouseDown,
    onFocus,
    tabIndex: isCellEditing ? -1 : 0,
    "data-index": index.join("-"),
    "data-selected": isSelected,
    "data-selecting": isSelecting,
    "data-selection-x": selectionX,
    "data-selection-y": selectionY,
    "data-autofilling": isAutoFilling && isAutoFillSelected && !isSelected,
    "data-autofilling-x": autoFillingX,
    "data-autofilling-y": autoFillingY,
    "data-copying": isCopying,
    "data-copying-x": copyingX,
    "data-copying-y": copyingY,
  }
}

/** Should this cell draw an autofill handle */
export const useCanCellAutoFill = <D extends object, V>(
  cell: Cell<D, V>,
  instance: TableInstance<D>,
  isSelected: boolean,
) => {
  const isCorner = instance._useTableStore((state) =>
    getIsHandleCorner(cell.index, state.selectedCells),
  )
  const isAutoFillEnabled = instance.disableAutoFill !== true
  const hasValidationMessages = !!cell.validationMessages?.length
  return (
    isAutoFillEnabled &&
    isSelected &&
    isCorner &&
    !hasValidationMessages &&
    cell.column.getCanEdit?.(cell) === true
  )
}
