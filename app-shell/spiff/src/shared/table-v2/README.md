# Table v2

The Spiff Table v2 component is built on top of [TanStack Table](https://tanstack.com/table/v8/docs/framework/react/react-table), a "headless" UI library.

Official documentation: https://tanstack.com/table/v8/docs

## Code Organization

The table code is for the most part organized into two groups:

- `table/core`: headless table code, no markup or styles, includes all the core API that provides state and logic necessary to render a table.
- `table/ui`: recommended way of consuming the table, these opinionated components consume the `table/core` API to render the table UI and provide out-of-the-box features.

```
src/shared/table-v2
├── core
│   ├── selection
│   │   ├── index.ts
│   │   ├── selectionStore.ts
│   │   └── useSelection.ts
│   ├── virtualization
│   │   └── ...
│   ├── ...
│   ├── index.ts
│   └── useSpiffTable.ts
├── test
│   ├── index.ts
│   ├── mocks.ts
│   ├── ...
│   └── tableEvent.ts
├── ui
│   ├── body
│   ├── footer
│   ├── header
│   ├── ...
│   ├── table
│   │   ├── index.ts
│   │   ├── Table.tsx
│   │   └── ...
│   └── index.ts
├── index.ts
└── types.ts
```

## Table Component

The `<Table />` component provides an opinionated and consistent UI with built-in support for the following features:

- `[Stable]` Row & Column Virtualization
- `[Stable]` Index Column
- `[In Dev]` Row Checkbox Selection Column
- `[Stable]` Header, Footer and Cell Rendering
- `[Stable]` Empty & Loading State
- `[Stable]` Column Freezing & Pinning
- `[Stable]` Column Ordering
- `[Stable]` Column Resizing
- `[Stable]` Column Visibility
- `[Stable]` Column Filtering
- `[Stable]` Column Sorting
- `[Stable]` Column Highlighting
- `[Stable]` Row Density
- `[Stable]` Row Selection
- `[Stable]` Cell Range Selection
- `[Stable]` Cell Editing
- `[In Dev]` Clipboard
- `[Stable]` Context Menu
- `[Stable]` State Persistence
- `[In Dev]` Built-in Cell Components

The `Table` component requires only two options: `columns` and `data`.
Features can be enabled for the entire table, or per column, if applicable. For example:

```js
<Table columns={memoizedColumns} data={memoizedData} enableFooter enableIndexColumn />
```

**Important**: The `columns` and `data` options should be properly memoized to avoid performance issues.

## Persisting Table State

The `getPersistedModel` option enables you to store your table state in a storage of your choice. It will serve as a middleware for the following table methods:

- `loadState`
- `onColumnFiltersChange`
- `onColumnOrderChange`
- `onColumnPinningChange`
- `onColumnSizingChange`
- `onColumnVisibilityChange`
- `onGlobalFilterChange`
- `onSortingChange`

In order to give users a more fluid experience, a state change will still be reflected in the internal React state but "synced" with the storage behind the scenes.

A default implementation is provided via the `{ getPersistedModel }` export using the `TableObjectViews` model as the storage through GraphQL.

Note: alternatively, the `loadState` option can be provided directly when you don't need to persist state changes.

## Debugging

Currently, the following debug levels are supported:

- [`debugAll`](https://tanstack.com/table/v8/docs/api/core/table#debugall)
- [`debugColumns`](https://tanstack.com/table/v8/docs/api/core/table#debugcolumns)
- [`debugHeaders`](https://tanstack.com/table/v8/docs/api/core/table#debugheaders)
- [`debugRows`](https://tanstack.com/table/v8/docs/api/core/table#debugrows)
- [`debugTable`](https://tanstack.com/table/v8/docs/api/core/table#debugtable)

To enable debug for all tables, set the desired debug level to the env: `PUBLIC_TABLE_DEBUG_LEVEL="debugAll"`.\
To enable debug for a specific table, provide it as an option: `<Table debugAll />`.

**⚠️ Debugging is only available in development mode.**
