import { RowData, Table, TableFeature, TableOptions, TableState } from "@tanstack/react-table"
import { PersistenceTableState } from "./types"

export const Persistence: TableFeature<any> = {
  getInitialState: (state): PersistenceTableState => {
    return {
      isStateLoaded: false,
      ...state,
    }
  },

  createTable: <TData extends RowData>(table: Table<TData>) => {
    const debugTable = logger(table.options)

    if (table.options.enablePersistence) {
      const { loadState, ...save } = table.options.getPersistenceModel?.(table) || {}

      // rewrite callbacks to call persistence handlers
      table.setOptions((opts) => ({
        ...opts,
        loadState: loadState || opts.loadState,
        onColumnFiltersChange: mergeFn("onColumnFiltersChange", save, opts, debugTable),
        onColumnOrderChange: mergeFn("onColumnOrderChange", save, opts, debugTable),
        onColumnPinningChange: mergeFn("onColumnPinningChange", save, opts, debugTable),
        onColumnSizingChange: mergeFn("onColumnSizingChange", save, opts, debugTable),
        onColumnVisibilityChange: mergeFn("onColumnVisibilityChange", save, opts, debugTable),
        onGlobalFilterChange: mergeFn("onGlobalFilterChange", save, opts, debugTable),
        onSortingChange: mergeFn("onSortingChange", save, opts, debugTable),
      }))
    }

    const onLoad = (state?: Partial<TableState>) => {
      debugTable("Loading State...")
      table.setState((prev) => ({ ...prev, ...state, isStateLoaded: true }))
    }

    const onError = (err: any) => {
      debugTable("Error Loading State...", err)
      table.setState((prev) => ({ ...prev, isStateLoaded: true }))
    }

    table.loadState = () => {
      if (!table.options.loadState) {
        return table.setState((prev) => ({ ...prev, isStateLoaded: true }))
      }

      return table.options.loadState({ onError, onLoad })
    }

    table.getIsStateLoaded = () => table.getState().isStateLoaded
  },
}

/** Call each function in order with the same arguments. */
const mergeFn = <Fn extends (...args: any[]) => void, T extends Record<string, Fn>>(
  key: keyof T,
  fn1: T,
  fn2: T,
  debug: (...msg: any[]) => void,
) => {
  return (...args: Parameters<Fn>) => {
    debug(key)
    fn1[key]?.(...args)
    fn2[key]?.(...args)
  }
}

const logger =
  <TData extends RowData>(opts: TableOptions<TData>) =>
  (...msg: any[]) => {
    if (opts.debugTable || opts.debugAll) {
      // eslint-disable-next-line no-console
      console.info(
        "%cPersistence",
        "background-color: #dddddd; color: black; font-weight:bold; border-radius:3px; padding:0 3px",
        ...msg,
      )
    }
  }
