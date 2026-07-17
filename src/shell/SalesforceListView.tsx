import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react'
import {
  Add16Regular,
  ChevronDown16Regular,
  ChevronLeft20Regular,
  Copy16Regular,
  Dismiss16Regular,
  Link16Regular,
  Open16Regular,
  Search16Regular,
  Share16Regular,
} from '@fluentui/react-icons'
import { Button, Tooltip } from '@fluentui/react-components'
import { CellTooltip } from './listviewCellTooltip'
import {
  RecordPreviewPopover,
  type RecordPreviewData,
} from './listviewRecordPreview'
import { RefreshIconButton } from './SalesforceLeadUnfurlCard'

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Editor kind for inline cell editing. `text` swaps the cell for an
 * `<input type="text">`; `select` opens a small native `<select>`
 * dropdown driven by `editOptions`. The cell stays read-only when
 * `editable` is falsy, regardless of `editKind`.
 */
export type ListViewEditKind = 'text' | 'select'

export type ListViewColumn<TRow> = {
  /** Unique column key — used as the React key, sort target, and edit-state cell key. */
  id: string
  /** Header label displayed in the column header row. */
  label: string
  /**
   * Renderer for a row's value in this column. Must return a node that
   * fits inside the cell's padding/typography. The cell does not add a
   * wrapper besides the inline-edit affordance and the column padding.
   */
  render: (row: TRow) => ReactNode
  /**
   * Primary column flag — kicks in two visual treatments:
   *   1. The cell renders as a brand-color hyperlink (matches the
   *      Agentic Apps record list reference, Figma 59553:137006).
   *   2. The column header keeps its sort indicator on the left of
   *      the label instead of trailing it (most-emphasis column).
   */
  primary?: boolean
  /**
   * Optional explicit width — passed through as inline `style.width`.
   * Use sparingly; most columns rely on `flex` weights.
   */
  width?: number | string
  /**
   * Relative flex weight for the column. Distributes leftover row
   * space proportionally so columns with longer expected content can
   * claim more room without forcing a fixed pixel `width`. Defaults
   * to `1` for every column — including `primary` — so tables share
   * row space evenly out of the box. Pass `2` / `3` explicitly when
   * a column carries genuinely longer content (long deal names,
   * multi-line account addresses) and you'd rather double its share
   * of the leftover space than trim somewhere else.
   */
  weight?: number
  /** Right-align numeric / currency columns (Amount, Score, Annual Revenue). */
  alignRight?: boolean
  /**
   * Extra Tailwind classes appended to both the column header and
   * every body cell in this column. Use for column-scoped padding
   * tweaks (e.g. `pr-12` to push the rightmost column's content
   * away from the table edge) without touching the shared cell
   * chrome. Applies on top of the default `px-4 py-2.5` — Tailwind
   * later-wins ordering means class names like `pr-12` override
   * the default `px-4` right padding.
   */
  extraClassName?: string
  /**
   * When true, the cell exposes a hover pencil affordance ⇒ click
   * to enter inline-edit mode. The cell remains read-only otherwise.
   */
  editable?: boolean
  /**
   * Editor variant when `editable` is true. Defaults to `text` (free-form
   * `<input>`); `select` renders a native dropdown driven by `editOptions`.
   */
  editKind?: ListViewEditKind
  /** Required when `editKind === 'select'`. */
  editOptions?: readonly string[]
  /**
   * Maps a row to its initial editor string. Required for editable
   * columns whose `render` returns a non-text node (pill chip, icon
   * cell, etc.) — the editor needs a plain string to seed the input.
   */
  editValue?: (row: TRow) => string
  /**
   * Renders the cell when the user has committed an edit. The
   * `editedValue` argument carries the user's pending text. When
   * omitted, the cell falls back to plain text rendering the edited
   * string verbatim.
   */
  renderEdited?: (editedValue: string, row: TRow) => ReactNode
  /**
   * Optional plain-text representation surfaced as the cell's native
   * `title` attribute on hover — used as the "see full content"
   * affordance when long values get clipped by the row's `truncate`.
   * Auto-falls-back to `editValue(row)` when omitted, so editable
   * cells get a free hover tooltip without extra wiring.
   */
  tooltip?: (row: TRow) => string | undefined
  /**
   * Opt-out flag for column-header sortability.  Every column is
   * sortable by default — defining a `ListViewColumn` automatically
   * makes its header a click-to-sort button cycling
   * `none → desc → asc → none` (matches the Salesforce Lightning
   * tri-state sort widget).  Set `sortable: false` for columns that
   * carry only visual chrome (icon pills with no comparable value)
   * so the header stays a static label.
   */
  sortable?: boolean
  /**
   * Optional explicit sort accessor used when this column is the
   * active sort target.  Return a `number` for numeric columns (so
   * `$1,234` sorts after `$987` instead of lexically before it), a
   * `Date` for date columns (gets converted to `getTime()`
   * internally), or a `string` for everything else.  When omitted,
   * the sort falls back to `tooltip(row)` then `editValue(row)`
   * then the empty string — string fallbacks use locale-aware
   * compare with the `numeric: true` collator option so embedded
   * digits inside strings still sort intuitively.
   */
  sortValue?: (row: TRow) => string | number | Date
  /**
   * Optional rich record-preview popover.  When set, hovering the
   * cell surfaces a {@link RecordPreviewPopover} card with the
   * record's name, type, and a small two-column field grid
   * (matching the Salesforce hover-card pattern).  Click on the
   * cell still opens the canonical side-panel via the row's
   * onRowClick — the popover is informational only.  Return
   * `null` / `undefined` for rows that shouldn't render a preview
   * (e.g. synthetic placeholder rows without a backing record).
   *
   * NOTE: the popover replaces the plain-text `tooltip` on the
   * cell when both are set, since the rich preview already
   * communicates the record's identity.
   */
  recordPreview?: (row: TRow) => RecordPreviewData | null | undefined
  /**
   * Optional cell-level open handler — when set on a
   * record-reference cell (`recordPreview` also set), clicking
   * the cell invokes `onCellOpen(row)` INSTEAD of the listview's
   * default `onRowClick(row)`.  Used for cross-record cells like
   * the Account Name cell on a Contact row, which should open the
   * Account side panel rather than the Contact one.  Returning
   * silently / no-op'ing in `onCellOpen` falls back to the row's
   * default open behaviour (`onRowClick`) is NOT triggered — only
   * this column's handler runs.
   */
  onCellOpen?: (row: TRow) => void
}

/**
 * Filter field definition for the in-card filter modal. Each entry
 * renders as a labelled control in the modal body. The {@link matches}
 * predicate is evaluated against every row when the user clicks
 * "Apply Filters" — empty string ⇒ "no filter applied". Pulled into a
 * generic so each listview wires its own row shape without leaking
 * row knowledge into the shared `SalesforceListView`.
 */
export type ListViewFilterField<TRow> = {
  /** Unique key — used as React key, filter-state map key, and label `for`. */
  id: string
  /** Display label, e.g. "Name" or "Lead Status". */
  label: string
  /** Editor kind — `text` for a free-form input, `select` for a dropdown. */
  kind: 'text' | 'select'
  /** Placeholder used when `kind === 'text'`. */
  placeholder?: string
  /**
   * Required when `kind === 'select'`. The first option is treated as
   * the "no filter" sentinel (typically `"All"`); the modal seeds
   * `pendingFilter[id]` to that value on first mount.
   */
  options?: readonly string[]
  /**
   * Predicate evaluating whether a row satisfies the active filter
   * value. Empty string ("") means "no filter" — return `true` for
   * every row in that case.
   */
  matches: (row: TRow, value: string) => boolean
}

type Props<TRow> = {
  columns: ListViewColumn<TRow>[]
  rows: TRow[]
  /** Required key extractor — also used in the inline-edit state key. */
  rowKey: (row: TRow) => string
  /** Activated when the user clicks a row (not the inline-edit pencil). */
  onRowClick: (row: TRow) => void
  /** Accessible label for the surrounding region + table. */
  ariaLabel: string
  /**
   * Drives the "Last Updated on …" stamp in the card header. Same
   * cadence as the Agentforce listview cards so the Sales tab reads
   * with one consistent timestamp vocabulary. Defaults to `"Today"`
   * when omitted.
   */
  lastUpdatedAt?: string
  /**
   * Optional summary strip rendered above the column header — used
   * by the Opportunities listview to surface the `Total Amount
   * $X USD` rollup. With the header card gone, this is the only
   * remaining slot for table-wide context.
   */
  summary?: ReactNode
  /**
   * Optional reactive KPI reducer — invoked with the listview's
   * currently-visible rows (post scope + filter + sort) and asked
   * to return one or more small `{ label, value }` tiles that get
   * rendered inline in the card header to the right of the title.
   * Used by Opportunities to surface a `Forecasted Sales` rollup
   * that re-totals as the user scopes or filters the table.  Kept
   * as a reducer (not a static node) so the count + value always
   * track whatever rows are actually visible in the body.
   */
  kpiReducer?: (rows: TRow[]) => ReadonlyArray<{ label: string; value: string }>
  /**
   * Fallback / floor for the responsive page size — used only
   * during the first paint (before `useLayoutEffect` measures the
   * scroll container) and as the minimum cap once measurement is
   * in.  Defaults to `15`.  On every paint after mount the page
   * size is recomputed from the **scroll container's** inner
   * height so the card body always fills the available vertical
   * room without overflowing the `pb-6` gutter.  Pass an explicit
   * value when a caller needs a higher floor for fast-flash
   * sequences (long-tail catalog rows, etc.); the responsive
   * sizing still kicks in once the container is measured.
   */
  pageSize?: number
  /**
   * Card header icon — Salesforce object PNG (Lead/Account/Contact/
   * Opportunity). When omitted, the header is suppressed and the
   * card collapses to just the column header + body (legacy layout).
   */
  iconUrl?: string
  /**
   * Card header title noun — e.g. `"Leads"` or `"Opportunities"`.
   * Rendered as `${scope} ${titleLabel} (${count})` with the count
   * dropped to `font-normal` so the noun + scope read as the headline
   * and the count reads as a secondary metadata chip.  When
   * `scopeOptions` is provided the scope prefix flips between
   * `"All"` / `"My Team's"` / `"My"` via a header dropdown caret;
   * without it the title renders bare as `${titleLabel} (${count})`.
   */
  titleLabel?: string
  /**
   * Optional fully-resolved title override.  When set the
   * header noun renders as `${titleOverride} (${count})`,
   * skipping the default `${scope} ${preset} ${titleLabel}`
   * construction entirely.  Used by the Sales tab so a
   * listview opened from a landing card echoes the card's
   * own title (e.g. "All Contacts", "My Open Cases",
   * "Active Contacts") instead of the scope+title pair the
   * scope dropdown would otherwise emit.  The scope dropdown
   * still functions for row filtering — only the rendered
   * title is held fixed.
   */
  titleOverride?: string
  /**
   * Optional list-view scope dropdown — when provided, the title
   * gets a chevron-down caret next to the count and clicking opens
   * a menu of scope options.  Each scope carries an optional
   * `filter` predicate; the active scope filters `rows` BEFORE the
   * filter modal + sort + pagination so the visible count in the
   * title always matches the rows on screen.  Mirrors the
   * Salesforce Lightning list-view picker pattern.
   *
   * Scope counts shown in the menu are computed live from `rows`
   * filtered by each scope's predicate so they always stay accurate
   * even if the source data changes.  The first option is treated
   * as the default selection on first mount.
   */
  scopeOptions?: ListViewScope<TRow>[]
  /**
   * Optional starting scope id — overrides the default "first
   * scope wins" behaviour so callers can default to a specific
   * scope on mount (e.g. `"my"` so the user lands on "My Leads"
   * before deciding to widen to "All").  Must match one of the
   * `scopeOptions` ids; ignored silently when no match.
   */
  defaultScopeId?: string
  /**
   * Optional preset chips rendered next to the "Last Updated …"
   * subtitle — each preset is a one-click toggle that transforms
   * the filtered row set (sort + slice + filter all valid since
   * `transform` is a full row-list mapper rather than a single-
   * row predicate).  Use cases: "Top 5" leads sorted by score,
   * "Closing this month" opportunities, etc.  Scope-gate a
   * preset by setting `scopeId` so it only renders when that
   * scope is active.  Only one preset can be active at a time.
   */
  presets?: ReadonlyArray<ListViewPreset<TRow>>
  /**
   * Optional filter fields — opting in renders the filter funnel and
   * the filter modal. Filters apply BEFORE pagination so the Page
   * 1/M counter stays in sync with the filtered subset.
   */
  filterFields?: ListViewFilterField<TRow>[]
  /**
   * When set, surfaces an inline `+ <addLabel>` primary CTA button
   * in the header (to the LEFT of the filter funnel) and wires its
   * click to `onAdd`.  Callers pass the full button label including
   * the verb — e.g. `addLabel="Add Lead"` renders `+ Add Lead`,
   * `addLabel="New Account"` renders `+ New Account`.  The overflow
   * `…` menu no longer carries an "Add X" item; the CTA is the
   * single entry point so the affordance stays prominent +
   * discoverable.
   */
  addLabel?: string
  /** Invoked when the user clicks the `+ Add X` primary CTA. */
  onAdd?: () => void
  /**
   * Salesforce list URL used by the menu's Copy link / Share items.
   * Defaults to "#" when omitted so the menu still functions.
   */
  recordUrl?: string
  /**
   * Per-row URL extractor — when provided, every row gets a
   * trailing kebab cell whose menu carries Copy link / Share /
   * Clone record / Open in Salesforce.  Each entry resolves the
   * row-specific URL via this callback so Copy link writes the
   * record's URL (not the listview's), and Open in Salesforce
   * navigates straight to the row's Salesforce record page.
   */
  rowUrl?: (row: TRow) => string | undefined
  /**
   * Optional callback fired when a user picks "Clone record"
   * from a row's kebab menu.  Stub'd in the prototype unless
   * a caller wires real behaviour; the menu item still renders
   * (with a no-op handler) when omitted so the menu chrome
   * matches across listviews.
   */
  onCloneRow?: (row: TRow) => void
  /**
   * Optional id of the row currently shown in the right-rail
   * detail panel — when present the matching row receives an
   * active visual state (brand-tint background + 2px brand-purple
   * left rail) so the surfaces feel linked.  Compared against
   * `rowKey(row)`; pass `undefined` (or omit) when no panel is
   * open.
   */
  activeRowKey?: string
  /**
   * Optional back-navigation handler — when set renders a `←`
   * chevron button as the leading element of the header so the
   * listview can serve as a chromeless page (back arrow inline
   * with the page-level title + CTAs instead of a separate
   * picker row above).  Used by the Sales tab so the listview
   * is the only chrome between the page background and the
   * data table.
   */
  onBack?: () => void
}

/**
 * Preset chip rendered in the listview header subtitle row.
 * Toggled on/off by the user; only one preset can be active at a
 * time.  When active the listview pipes its scope-filtered rows
 * through `transform` before the modal filter + sort + pagination,
 * so the same hook supports "Top N", "This week", "Closing soon"
 * style quick-filter presets.
 */
export type ListViewPreset<TRow> = {
  /** Stable id (used for state + memoisation). */
  id: string
  /** Pill label, e.g. `"Top 5"`. */
  label: string
  /**
   * Optional scope id — when set the preset only renders while
   * that scope is the active list-view scope.  Mirrors the
   * Salesforce "this list view only" preset behaviour where some
   * shortcuts only make sense on "My X" or "Recent X".
   */
  scopeId?: string
  /**
   * Transform applied to the scoped row list before downstream
   * filtering + sorting.  Allowed to sort, slice, dedupe, etc. —
   * the result is what the rest of the pipeline sees.
   */
  transform: (rows: TRow[]) => TRow[]
}

/**
 * One scope option in the list-view header dropdown — e.g.
 * `{ id: 'all', label: 'All', filter: undefined }` for "All Leads"
 * or `{ id: 'mine', label: 'My', filter: (lead) => lead.owner === currentUser }`
 * for "My Leads".  Counts are computed live from `rows.filter(filter)`
 * so the dropdown labels always read `${prefix} ${noun} (${count})`
 * with accurate per-scope counts.
 */
export type ListViewScope<TRow> = {
  /** Stable key — used by React + the active-scope state. */
  id: string
  /**
   * Scope prefix prepended to the title noun ("All", "My Team's",
   * "My", "Recently Viewed", …).  Concatenated with the
   * `titleLabel` prop at render time as `${label} ${titleLabel}
   * (${count})`.
   */
  label: string
  /**
   * Row-level predicate used to compute the scope's count + filter
   * the visible rows when this scope is active.  Omit (or return
   * `true` for every row) for the "All" scope so it surfaces the
   * full dataset count.
   */
  filter?: (row: TRow) => boolean
}

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Sort direction state for a single column.  `'none'` means the
 * column is not the active sort target; `'desc'` / `'asc'` carry
 * the visible sort arrow + drive {@link sortRows} ordering.
 */
type ColumnSortDirection = 'asc' | 'desc'
type ColumnSort = ColumnSortDirection | 'none'

/**
 * Active-sort state — `null` means no column is currently sorting.
 * Held as a single `{columnId, direction}` because only one column
 * can be the active sort target at a time (multi-column sorting
 * isn't a Salesforce Lightning listview behaviour).
 */
type ListViewSortState = { columnId: string; direction: ColumnSortDirection } | null

/**
 * Sort-direction caret rendered next to the active column's label
 * in {@link SortableColHeader}.  Matches the Salesforce link-blue
 * (`#1b96ff`) accent used by the Agentforce Opportunities listview
 * card's sort glyph so the two chrome variants read as one family.
 * Idle columns render no glyph at all — keeps the header row clean
 * until the user opts into a sort.
 */
function SortIcon({ direction }: { direction: ColumnSortDirection }) {
  if (direction === 'desc') {
    return (
      <svg viewBox="0 0 16 16" className="size-4 shrink-0 text-[#1b96ff]" fill="none" aria-hidden>
        <path
          d="M8 3.5v9M5 10l3 3 3-3"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 16 16" className="size-4 shrink-0 text-[#1b96ff]" fill="none" aria-hidden>
      <path
        d="M8 12.5v-9M5 6l3-3 3 3"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function cellKey(rowId: string, columnId: string) {
  return `${rowId}__${columnId}`
}

/**
 * Resolve a row's sort key for a given column.  Prefers the
 * explicit `column.sortValue` accessor when the caller has one
 * (used by currency / date / score columns to coerce strings into
 * comparable numbers + dates), then falls back to `tooltip(row)`
 * (string), then `editValue(row)` (string), then `''`.  `Date`
 * values get unwrapped to epoch milliseconds so they slot into the
 * numeric branch of {@link compareSortValues} below.
 */
function getSortKey<TRow>(column: ListViewColumn<TRow>, row: TRow): string | number {
  if (column.sortValue) {
    const value = column.sortValue(row)
    if (value instanceof Date) return value.getTime()
    return value
  }
  if (column.tooltip) return column.tooltip(row) ?? ''
  if (column.editValue) return column.editValue(row)
  return ''
}

/**
 * Generic two-value compare used by the in-component sort.  Numbers
 * compare numerically (so `$1,234,567` sorts after `$999,000`
 * rather than lexically before it), strings compare with the
 * locale-aware `numeric: true, sensitivity: 'base'` collator so
 * "Lead 2" sorts before "Lead 10" and case differences don't
 * matter.  Cross-type compares coerce to string — a paranoia path
 * that shouldn't fire in practice because every column resolves a
 * single key shape via {@link getSortKey}.
 */
function compareSortValues(a: string | number, b: string | number): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return String(a).localeCompare(String(b), undefined, {
    numeric: true,
    sensitivity: 'base',
  })
}

/* -------------------------------------------------------------------------- */
/* Inline-edit cell                                                           */
/* -------------------------------------------------------------------------- */

/**
 * Cell wrapper that renders either the column's read-only render
 * output (with a hover pencil affordance when `editable`) or the
 * inline editor (text input / select dropdown) when the user has
 * clicked the pencil. The editor commits on Enter / blur / select
 * change and reverts on Escape.
 */
function InlineEditCell<TRow>({
  column,
  row,
  editedValue,
  editing,
  onStartEdit,
  onCommitEdit,
  onCancelEdit,
  onOpenRecord,
}: {
  column: ListViewColumn<TRow>
  row: TRow
  editedValue: string | undefined
  editing: boolean
  onStartEdit: () => void
  onCommitEdit: (value: string) => void
  onCancelEdit: () => void
  /**
   * Fires when the user clicks a record-reference cell
   * (`column.recordPreview` set).  Hosts wire this through to
   * the listview's `onRowClick(row)` so the side panel opens
   * with the current row's record context.  Cell-level click
   * replaces the legacy whole-row click target — non-record
   * cells stay inert (or click-to-edit when `editable`) so the
   * row doesn't double-activate as the user works the cells.
   */
  onOpenRecord?: () => void
}) {
  function handlePencilClick(event: MouseEvent<HTMLButtonElement>) {
    /*
     * Stop the click from bubbling to the row button — otherwise
     * activating the pencil would also open the detail panel.
     */
    event.preventDefault()
    event.stopPropagation()
    onStartEdit()
  }

  if (editing) {
    /*
     * The editor mounts fresh each time the user enters edit mode.
     * That lets `InlineEditEditor` seed its `draft` state via
     * `useState(() => …)` without ever calling setState inside an
     * effect — avoids the `react-hooks/set-state-in-effect` rule and
     * the cascading-render performance cost it flags.
     */
    return (
      <InlineEditEditor
        column={column}
        row={row}
        initialValue={
          editedValue !== undefined
            ? editedValue
            : column.editValue
              ? column.editValue(row)
              : ''
        }
        onCommit={onCommitEdit}
        onCancel={onCancelEdit}
      />
    )
  }

  /*
   * Read-only state — show either the persisted edited value (if any)
   * via `renderEdited`, otherwise the column's regular renderer.
   * Append a pencil affordance keyed to row hover so the user knows
   * the cell is editable without crowding the row at rest.
   */
  const displayed: ReactNode =
    editedValue !== undefined
      ? column.renderEdited
        ? column.renderEdited(editedValue, row)
        : editedValue
      : column.render(row)

  /*
   * Hover tooltip text — prefers an explicit `column.tooltip` so
   * authors can override pill / icon-cell tooltips, falls back to
   * `editValue` so every editable text/number cell gets a free
   * hover preview of its full content when the row's `truncate`
   * clips it, AND finally auto-derives from `column.render(row)`
   * when that returns a primitive string / number.  Net effect:
   * any cell whose value is plain text gets a "what is the full
   * value here?" hover affordance for free even without the
   * column author remembering an explicit `tooltip:`.  Surfaced
   * via {@link CellTooltip} (dark MS-style popup, 200ms hover
   * delay, portal-rendered so the article's `overflow-hidden
   * rounded-xl` clip doesn't crop it).
   */
  const tooltipText = (() => {
    if (column.tooltip) return column.tooltip(row)
    if (column.editValue) return column.editValue(row)
    if (typeof displayed === 'string' || typeof displayed === 'number') {
      const str = String(displayed)
      return str.length > 0 ? str : undefined
    }
    return undefined
  })()

  /*
   * For `alignRight` columns we put the value chunk to the right.
   * Record-reference cells (`column.recordPreview` set) skip the
   * brand-purple underline treatment entirely — the cell already
   * renders as a pill via {@link ListViewIconCell} so the
   * underline would draw under the chip and read as visual noise.
   *
   * Non-record primary columns keep the legacy underline link
   * treatment (used by surfaces that don't render a pill).
   */
  const previewData = column.recordPreview ? column.recordPreview(row) ?? null : null
  const isRecordCell = previewData !== null
  const valueSpan = (
    <span
      className={`min-w-0 flex-1 truncate ${column.alignRight ? 'text-right' : ''} ${
        column.primary && !isRecordCell
          ? 'underline decoration-teams-brand/40 underline-offset-2 group-hover/row:decoration-teams-brand/80'
          : ''
      }`}
    >
      {displayed}
    </span>
  )
  /*
    Record-preview takes precedence over the plain-text
    `CellTooltip` — when a cell represents a record reference
    (e.g. Contact Name, Account Name) the popover renders the
    full hover-card with icon + name + type + key fields.  Plain
    truncation tooltip is reserved for non-record text cells
    (Phone, Industry, etc.) where the row's identity is already
    obvious from the rest of the row.
  */
  const wrapWithHover = (node: ReactNode) => {
    if (previewData) {
      return (
        <RecordPreviewPopover data={previewData} className="flex min-w-0 flex-1">
          {node}
        </RecordPreviewPopover>
      )
    }
    if (tooltipText) {
      return (
        <CellTooltip text={tooltipText} className="flex min-w-0 flex-1">
          {node}
        </CellTooltip>
      )
    }
    return node
  }
  /*
    Cell-level click handling — replaces the legacy whole-row
    click target.  Three modes:
      • record cells (`column.recordPreview` set) → click opens
        the side panel for the row's record.  Stops propagation
        so it doesn't double-fire the row hover state.  Wrapped
        in a `<span role="button">` (not a real `<button>`) so
        the inner record-pill chip's own visuals stay intact
        and the rich preview popover still works on hover.
      • editable cells → click enters inline edit mode (existing
        behaviour); no change.
      • everything else → cell is inert; click does nothing,
        cursor stays default.
  */
  if (column.editable) {
    return (
      <span
        role="button"
        tabIndex={0}
        aria-label={`Edit ${column.label}`}
        onClick={handlePencilClick}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            event.stopPropagation()
            onStartEdit()
          }
        }}
        className={`-mx-1 -my-0.5 flex min-w-0 flex-1 cursor-text items-center rounded px-1 py-0.5 transition-colors hover:bg-[#f5f5ff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-1px] focus-visible:outline-teams-brand ${
          column.alignRight ? 'flex-row-reverse' : ''
        }`}
      >
        {wrapWithHover(valueSpan)}
      </span>
    )
  }
  if (isRecordCell) {
    return (
      <span
        role="button"
        tabIndex={0}
        aria-label={`Open ${column.label}`}
        onClick={(event) => {
          event.preventDefault()
          event.stopPropagation()
          onOpenRecord?.()
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            event.stopPropagation()
            onOpenRecord?.()
          }
        }}
        className={`group/recordCell -mx-1 -my-0.5 flex min-w-0 flex-1 cursor-pointer items-center rounded px-1 py-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-1px] focus-visible:outline-teams-brand ${
          column.alignRight ? 'flex-row-reverse' : ''
        }`}
      >
        {wrapWithHover(valueSpan)}
      </span>
    )
  }
  return (
    <span
      className={`flex min-w-0 flex-1 items-center ${
        column.alignRight ? 'flex-row-reverse' : ''
      }`}
    >
      {wrapWithHover(valueSpan)}
    </span>
  )
}

/**
 * Editor mounted only while a cell is in edit mode. Seeds `draft`
 * once from `initialValue` and auto-focuses the input (or select)
 * in a layout effect — the focus is a side-effect on the DOM, not a
 * state update, so the `react-hooks/set-state-in-effect` rule
 * doesn't fire.
 */
function InlineEditEditor<TRow>({
  column,
  row: _row,
  initialValue,
  onCommit,
  onCancel,
}: {
  column: ListViewColumn<TRow>
  row: TRow
  initialValue: string
  onCommit: (value: string) => void
  onCancel: () => void
}) {
  void _row /* row is part of the API in case future editors need it */
  const inputRef = useRef<HTMLInputElement | null>(null)
  const selectRef = useRef<HTMLSelectElement | null>(null)
  const [draft, setDraft] = useState<string>(() => initialValue)

  useLayoutEffect(() => {
    if (column.editKind === 'select') {
      selectRef.current?.focus()
      return
    }
    const el = inputRef.current
    if (!el) return
    el.focus()
    el.select()
  }, [column.editKind])

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement | HTMLSelectElement>) {
    if (event.key === 'Enter') {
      event.preventDefault()
      onCommit(draft)
    } else if (event.key === 'Escape') {
      event.preventDefault()
      onCancel()
    }
  }

  /*
    Editing UX matches a "Lightning quick edit" rhythm:
      • click-out (blur) commits the current draft — no
        explicit Confirm button needed,
      • Enter also commits (keyboard parity),
      • Escape rolls the draft back.
    The Confirm / Cancel chips that used to ride alongside
    the input were removed because they competed with the
    blur-to-commit affordance and added visual noise on every
    edit.  Outer span stops both `click` and `keydown` from
    bubbling up to the row button so editing never accidentally
    opens the side panel.
  */
  return (
    <span
      className="flex min-w-0 flex-1 items-center"
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => event.stopPropagation()}
    >
      {column.editKind === 'select' ? (
        <select
          ref={selectRef}
          value={draft}
          onChange={(event) => {
            const next = event.target.value
            setDraft(next)
            onCommit(next)
          }}
          onBlur={() => onCommit(draft)}
          onKeyDown={handleKeyDown}
          aria-label={`Edit ${column.label}`}
          className="h-7 min-w-0 flex-1 rounded border border-teams-brand bg-white px-2 text-[13px] leading-5 text-teams-text-primary outline-none focus:ring-2 focus:ring-teams-brand/30"
        >
          {(column.editOptions ?? []).map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      ) : (
        <input
          ref={inputRef}
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={() => onCommit(draft)}
          onKeyDown={handleKeyDown}
          aria-label={`Edit ${column.label}`}
          className="h-7 min-w-0 flex-1 rounded border border-teams-brand bg-white px-2 text-[13px] leading-5 text-teams-text-primary outline-none focus:ring-2 focus:ring-teams-brand/30"
        />
      )}
    </span>
  )
}

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Agentic Apps Record List — Microsoft Teams Fluent 2 port. Used by
 * the Salesforce → Sales tab to host the Accounts / Contacts / Leads /
 * Opportunities listviews.
 *
 * Visual spec:
 *   - No header card. The surrounding `SalesforceSalesStage` already
 *     owns the page-level title (rendered via `HeaderMoreMenu`), so
 *     the list view starts directly with an optional summary strip
 *     (e.g. Opportunities' `IN · Total Amount …`) and then the
 *     column headers.
 *   - Column header strip with stacked up/down sort indicators on
 *     every column (visual only — not wired to a real sort yet).
 *   - Body rows: primary column rendered as a brand-color hyperlink,
 *     all other cells expose a hover-pencil that flips the cell into
 *     an inline editor (text input or select). Hover state on rows
 *     uses the same `#f0f0f7` tint as the chat-side hover row.
 *   - Pagination footer (centered `‹ Page N/M ›`) when the row count
 *     exceeds `pageSize`.
 *   - Attribution footer rendered via the shared
 *     `RecordCardSalesforceFooter` so it visually matches the
 *     adaptive-card chrome elsewhere in the prototype:
 *     `Data provided by **Salesforce**` left, `Last refresh Today,
 *     <time>` + refresh icon button right.
 */
/**
 * Compute the initial pending/active filter state — every text field
 * seeds to "", and every select field seeds to its first option
 * (treated as "All / no filter"). Pulled out so we can re-seed on
 * `Clear Filter` without recomputing inside the click handler.
 */
function seedFilterState<TRow>(
  fields: ListViewFilterField<TRow>[],
): Record<string, string> {
  const seed: Record<string, string> = {}
  for (const field of fields) {
    if (field.kind === 'select') {
      seed[field.id] = field.options?.[0] ?? ''
    } else {
      seed[field.id] = ''
    }
  }
  return seed
}

/**
 * Returns true when the active filter has at least one value that is
 * not at its "all / unset" baseline — used to tint the filter funnel
 * with the brand color so the user can tell at a glance the listview
 * is currently filtered.
 */
function hasNonDefaultFilter<TRow>(
  fields: ListViewFilterField<TRow>[],
  state: Record<string, string>,
): boolean {
  return fields.some((field) => {
    const value = state[field.id] ?? ''
    if (field.kind === 'select') {
      const defaultValue = field.options?.[0] ?? ''
      return value !== '' && value !== defaultValue
    }
    return value.trim() !== ''
  })
}

/* -------------------------------------------------------------------------- */
/* Responsive page-size hook                                                  */
/*                                                                            */
/* Computes how many body rows fit inside the scroll container hosting the    */
/* `<article>` listview — so a tall viewport renders ~25 rows, a laptop       */
/* renders ~12, and a narrow split-screen renders 5 (the floor).  The         */
/* container is identified as the `<article>`'s direct DOM parent (the        */
/* `min-h-0 flex-1 overflow-y-auto px-6 pt-6 pb-6` wrapper in the Sales       */
/* tab) and its inner height — `clientHeight - paddingTop - paddingBottom` —  */
/* drives the math so the `pb-6` gutter at the bottom of the container is    */
/* honored automatically (the card never extends past it).                    */
/*                                                                            */
/* Pagination follows naturally: when all `rowCount` rows fit at the          */
/* no-pager candidate, `pageSize` swallows them and `pageCount === 1`, which  */
/* hides the pager and lets the body claim the extra 41px.  When they don't   */
/* fit, the candidate is recomputed with the pager reserved so the body +     */
/* pager + chrome still equal the container's inner height.                   */
/* -------------------------------------------------------------------------- */

/* Per-row + chrome heights, in pixels — calibrated against the current
   `SalesforceListView` chrome.  Re-measure these if header padding /
   column header height / attribution footer height ever drift.  Keeping
   them as named constants in one place makes recalibration a single
   touch instead of a hunt through the JSX. */
const ROW_HEIGHT_PX = 41 /* px-4 py-2.5 + 13/20 line-height + 1px row divider */
const HEADER_HEIGHT_PX = 68 /* px-5 py-4 with size-9 icon + title + subtitle (+ optional preset chip row) */
const COL_HEADER_HEIGHT_PX = 36 /* px-1 py-1 outer + px-3 py-2 inner button */
const ATTRIBUTION_HEIGHT_PX = 37 /* px-4 py-2.5 with 12/18 line-height */
const SUMMARY_HEIGHT_PX = 37 /* matches the attribution band; Opportunities-only */
const KPI_STRIP_HEIGHT_PX = 97 /* py-3 strip + 72px bordered KPI card + 1px bottom border */
const PAGINATION_HEIGHT_PX = 41 /* py-2.5 + 24px button + 1px top border */

/** Floor — keeps the table readable on tiny viewports (no 1-row pages). */
const MIN_RESPONSIVE_PAGE_SIZE = 5
/** Ceiling — prevents a 30" display from rendering 70 rows per page. */
const MAX_RESPONSIVE_PAGE_SIZE = 40

function useResponsivePageSize({
  fallback,
  hasSummary,
  hasKpiStrip,
  rowCount,
}: {
  /**
   * Starting page size used on the first paint (before measurement)
   * and as the floor when the measured candidate would otherwise
   * drop below it.  Comes from the host caller's `pageSize` prop.
   */
  fallback: number
  /**
   * Whether the card renders the summary band above the column
   * header (Opportunities' `IN · Total Amount $X USD` rollup).
   * Adds {@link SUMMARY_HEIGHT_PX} to the fixed chrome budget.
   */
  hasSummary: boolean
  /**
   * Whether the card renders the reactive KPI strip between the
   * header divider and the column header row (Opportunities'
   * `Forecasted Sales $X` rollup).  Adds {@link KPI_STRIP_HEIGHT_PX}
   * to the fixed chrome budget.
   */
  hasKpiStrip: boolean
  /**
   * Total row count entering pagination (post-scope, post-modal-
   * filter, post-sort).  Used by the two-pass pagination math so
   * the pager is only reserved when the rows actually overflow.
   */
  rowCount: number
}): { articleRef: React.RefObject<HTMLElement | null>; pageSize: number } {
  const articleRef = useRef<HTMLElement | null>(null)
  /*
   * `null` until the first `useLayoutEffect` measurement lands.
   * On `null` we fall back to the caller's `pageSize` so the body
   * doesn't render empty on the very first paint.
   */
  const [containerInnerHeight, setContainerInnerHeight] = useState<number | null>(null)

  useLayoutEffect(() => {
    const article = articleRef.current
    if (!article) return
    const container = article.parentElement
    if (!container) return

    function measure() {
      const cs = window.getComputedStyle(container!)
      const padTop = parseFloat(cs.paddingTop) || 0
      const padBottom = parseFloat(cs.paddingBottom) || 0
      /*
       * Sibling deduction — the parent can carry siblings ABOVE or
       * BELOW the article (e.g. the Opportunities tab's KPI rail).
       * Each sibling steals vertical room from the listview, so
       * subtract their measured heights before deriving page size.
       * Margins between siblings ride inside each element's
       * `getBoundingClientRect()`, so collapsing margins on the
       * article itself are the only edge case we don't catch (no
       * such margins ship today).
       */
      let siblingHeight = 0
      for (const child of container!.children) {
        if (child !== article && child instanceof HTMLElement) {
          siblingHeight += child.getBoundingClientRect().height
        }
      }
      const inner = container!.clientHeight - padTop - padBottom - siblingHeight
      /*
       * Guard against momentary 0-height parents (e.g. while a
       * tab transition is mid-animation) — keep the previous
       * measurement and wait for the next ResizeObserver tick.
       */
      if (inner > 0) setContainerInnerHeight(inner)
    }

    measure()

    /*
     * Single ResizeObserver covers viewport resizes, devtools
     * toggles, right-rail detail panel open/close, browser zoom,
     * etc.  Also observe every sibling so KPI rails / banners
     * whose heights vary with content re-trigger measurement
     * mid-session.  Disconnect on unmount so we don't leak when
     * the user navigates between Sales-tab objects.
     */
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(measure)
    ro.observe(container)
    for (const child of container.children) {
      if (child !== article && child instanceof HTMLElement) ro.observe(child)
    }
    return () => ro.disconnect()
  }, [])

  const pageSize = useMemo(() => {
    if (containerInnerHeight === null) return fallback
    const chrome =
      HEADER_HEIGHT_PX +
      COL_HEADER_HEIGHT_PX +
      ATTRIBUTION_HEIGHT_PX +
      (hasSummary ? SUMMARY_HEIGHT_PX : 0) +
      (hasKpiStrip ? KPI_STRIP_HEIGHT_PX : 0)

    /*
     * First pass — assume NO pager.  If all rows fit, we're
     * done; the pager stays hidden and the body absorbs the
     * 41px it would have taken.
     */
    const noPagerCandidate = Math.floor((containerInnerHeight - chrome) / ROW_HEIGHT_PX)
    const noPager = Math.max(
      MIN_RESPONSIVE_PAGE_SIZE,
      Math.min(MAX_RESPONSIVE_PAGE_SIZE, noPagerCandidate),
    )
    if (rowCount <= noPager) return noPager

    /*
     * Second pass — pager IS shown.  Subtract its 41px from the
     * body budget so the card's total height still equals the
     * container's inner height (no overflow, no dead space).
     */
    const withPagerCandidate = Math.floor(
      (containerInnerHeight - chrome - PAGINATION_HEIGHT_PX) / ROW_HEIGHT_PX,
    )
    return Math.max(
      MIN_RESPONSIVE_PAGE_SIZE,
      Math.min(MAX_RESPONSIVE_PAGE_SIZE, withPagerCandidate),
    )
  }, [containerInnerHeight, hasSummary, hasKpiStrip, rowCount, fallback])

  return { articleRef, pageSize }
}

export function SalesforceListView<TRow>({
  columns,
  rows,
  rowKey,
  onRowClick,
  ariaLabel,
  lastUpdatedAt,
  summary,
  kpiReducer,
  pageSize: pageSizeProp = 15,
  iconUrl,
  titleLabel,
  titleOverride,
  onBack,
  scopeOptions,
  defaultScopeId,
  presets,
  filterFields,
  addLabel,
  onAdd,
  recordUrl,
  rowUrl,
  onCloneRow,
  activeRowKey,
}: Props<TRow>) {
  const [page, setPage] = useState(1)

  /*
   * Active list-view scope — defaults to `defaultScopeId` when it
   * matches a known scope, otherwise falls back to the first scope
   * option (typically "All").  Tracked by id so the option list
   * can grow without breaking the default selection.  Switching
   * scopes resets pagination AND clears any active preset (a
   * preset gated to the previous scope wouldn't survive the jump).
   */
  const scopes = scopeOptions ?? []
  const initialScopeId =
    (defaultScopeId && scopes.some((s) => s.id === defaultScopeId)
      ? defaultScopeId
      : scopes[0]?.id) ?? ''
  const [scopeId, setScopeId] = useState<string>(initialScopeId)
  const [scopeMenuOpen, setScopeMenuOpen] = useState(false)
  /*
    Tracks whether the user manually picked a new scope from
    the in-listview dropdown.  When true, the `titleOverride`
    prop (set by the landing card — e.g. "My Team's
    Opportunities") is dropped so the title recomputes from
    the new scope + record-type noun ("All Opportunities (9)"
    when the user swaps from My Team's → All).  Without this
    the dropdown's "currently showing" checkmark and the
    title would visually diverge after every scope change.
  */
  const [scopeOverriddenByUser, setScopeOverriddenByUser] = useState(false)
  const activeScope = scopes.find((s) => s.id === scopeId) ?? scopes[0] ?? null

  /*
   * Active preset id — at most one at a time.  Cleared whenever
   * scope changes so a preset gated to the previous scope doesn't
   * silently keep transforming rows under the new scope.
   */
  const [activePresetId, setActivePresetId] = useState<string | null>(null)
  /*
   * Visible presets — only those that have no scope gate OR whose
   * gate matches the current scope.
   */
  const visiblePresets = useMemo(
    () => (presets ?? []).filter((p) => !p.scopeId || p.scopeId === scopeId),
    [presets, scopeId],
  )
  const activePreset =
    activePresetId ? visiblePresets.find((p) => p.id === activePresetId) ?? null : null

  function selectScope(id: string) {
    setScopeId(id)
    setScopeMenuOpen(false)
    setActivePresetId(null)
    setPage(1)
    /*
      Manual scope change wins over any landing-card title
      override so the title updates to match the picked
      scope (see `scopeOverriddenByUser` above).
    */
    setScopeOverriddenByUser(true)
  }

  function togglePreset(id: string) {
    setActivePresetId((prev) => (prev === id ? null : id))
    setPage(1)
  }

  /*
   * Apply the active scope FIRST so every downstream step (preset
   * → modal filter → sort → pagination) operates on the in-scope
   * subset.  No scope → hand back the raw `rows` array as-is to
   * keep the hot render path free of unnecessary allocations.
   */
  const scopedRows = useMemo(() => {
    if (!activeScope || !activeScope.filter) return rows
    return rows.filter(activeScope.filter)
  }, [rows, activeScope])

  /*
   * Apply the active preset (if any) over the scoped rows.  Lives
   * between scope and modal-filter so a preset like "Top 5" can
   * sort-and-slice the scoped set, and the user's modal filter
   * still further narrows the preset result.
   */
  const presetRows = useMemo(() => {
    if (!activePreset) return scopedRows
    return activePreset.transform(scopedRows)
  }, [scopedRows, activePreset])

  /*
   * Active sort state — `null` until the user clicks a column
   * header.  Tracked as a single `{columnId, direction}` because
   * only one column can be the active sort at a time (Salesforce
   * Lightning convention).  Clicking the active column cycles
   * `desc → asc → none`; clicking a different column always starts
   * fresh at `desc`.  Pagination snaps to page 1 on every cycle
   * so the top of the newly-sorted list is always visible.
   */
  const [sort, setSort] = useState<ListViewSortState>(null)

  function cycleSort(columnId: string) {
    setSort((prev) => {
      if (!prev || prev.columnId !== columnId) return { columnId, direction: 'desc' }
      if (prev.direction === 'desc') return { columnId, direction: 'asc' }
      return null
    })
    setPage(1)
  }

  function sortFor(columnId: string): ColumnSort {
    if (!sort || sort.columnId !== columnId) return 'none'
    return sort.direction
  }

  /*
    Sub-bar Sort popover was removed because every column
    header already exposes its sort cycle (none → desc → asc
    → none) on click — duplicating the affordance in a
    popover added noise without adding a capability.  The
    `cycleSort` reducer above is still used by the column-
    header click handler below.
  */

  /* Filter / overflow menu state. */
  const fields = filterFields ?? []
  const [pendingFilter, setPendingFilter] = useState<Record<string, string>>(() =>
    seedFilterState(fields),
  )
  const [activeFilter, setActiveFilter] = useState<Record<string, string>>(() =>
    seedFilterState(fields),
  )
  const [filterOpen, setFilterOpen] = useState(false)
  const [moreMenuOpen, setMoreMenuOpen] = useState(false)
  /*
   * Sub-bar state — search input expands inline when the
   * Search icon is toggled.  The Sort affordance was removed
   * once column headers proved sufficient for cycling sort
   * direction on click, so only the Search affordance carries
   * the inline-expand pattern.
   */
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const searchInputRef = useRef<HTMLInputElement | null>(null)

  /*
   * Apply the active filter to the raw rows BEFORE pagination so the
   * Page 1/M counter stays in sync with the filtered subset. A row
   * passes when every field's predicate accepts it; empty / default
   * filter values are treated as "no filter" by each predicate.
   * The inline sub-bar search (when non-empty) AND-stacks on top:
   * a row must match every column's `tooltip` / primary `render` text
   * for the search to keep it visible.  Falls back to a stringified
   * `JSON` of the row only when no tooltip is available — keeps the
   * predicate safe for rows that don't provide a text accessor.
   */
  const trimmedSearch = searchQuery.trim().toLowerCase()
  const filteredRows = useMemo(() => {
    let result = presetRows
    if (fields.length > 0) {
      result = result.filter((row) =>
        fields.every((field) => {
          const value = activeFilter[field.id] ?? ''
          const defaultValue =
            field.kind === 'select' ? (field.options?.[0] ?? '') : ''
          if (value === '' || value === defaultValue) return true
          return field.matches(row, value)
        }),
      )
    }
    if (trimmedSearch.length > 0) {
      result = result.filter((row) =>
        columns.some((col) => {
          const value = col.tooltip?.(row)
          if (typeof value === 'string') {
            return value.toLowerCase().includes(trimmedSearch)
          }
          return false
        }),
      )
    }
    return result
  }, [presetRows, activeFilter, fields, trimmedSearch, columns])

  /*
   * Apply the active sort AFTER filtering but BEFORE pagination so
   * the Page 1/M counter stays in sync with the sorted+filtered
   * subset.  When no column is sorting, we hand back the
   * filteredRows array as-is (no copy) to keep this path free of
   * unnecessary allocations on the hot render path.
   */
  const sortedRows = useMemo(() => {
    if (!sort) return filteredRows
    const column = columns.find((c) => c.id === sort.columnId)
    if (!column || column.sortable === false) return filteredRows
    const direction = sort.direction
    const copy = filteredRows.slice()
    copy.sort((a, b) => {
      const cmp = compareSortValues(getSortKey(column, a), getSortKey(column, b))
      return direction === 'asc' ? cmp : -cmp
    })
    return copy
  }, [filteredRows, sort, columns])

  /*
   * Responsive page size — measures the scroll container that
   * hosts this `<article>` and packs as many rows as will fit
   * inside the remaining vertical space (after the host's
   * `pt-6 pb-6` gutters + the card's fixed chrome).  Falls back
   * to the explicit `pageSize` prop until measurement lands on
   * first paint, then snaps to the computed value.  The two-pass
   * pagination math lets the body absorb the 41px the pager
   * would otherwise reserve when every filtered row already
   * fits.  See {@link useResponsivePageSize} for the chrome
   * constants + the floor/ceiling clamps.
   */
  const { articleRef, pageSize } = useResponsivePageSize({
    fallback: pageSizeProp,
    hasSummary: !!summary,
    hasKpiStrip: !!kpiReducer,
    rowCount: sortedRows.length,
  })

  const pageCount = Math.max(1, Math.ceil(sortedRows.length / pageSize))

  /*
   * Adjust state on row count change (React's "Adjusting some state
   * when a prop changes" pattern). If the user is parked on page 2
   * and the row filter shrinks the dataset so only page 1 exists,
   * snap the cursor back to a valid page.
   */
  const [prevRowsLength, setPrevRowsLength] = useState(sortedRows.length)
  if (prevRowsLength !== sortedRows.length) {
    setPrevRowsLength(sortedRows.length)
    if (page > pageCount) setPage(1)
  }

  /* Inline-edit state. */
  const [edits, setEdits] = useState<Record<string, string>>({})
  const [editing, setEditing] = useState<{ rowId: string; columnId: string } | null>(null)

  function startEdit(rowId: string, columnId: string) {
    setEditing({ rowId, columnId })
  }
  function commitEdit(rowId: string, columnId: string, value: string) {
    setEdits((prev) => ({ ...prev, [cellKey(rowId, columnId)]: value }))
    setEditing(null)
  }
  function cancelEdit() {
    setEditing(null)
  }

  function applyFilter() {
    setActiveFilter(pendingFilter)
    setPage(1)
    setFilterOpen(false)
  }
  function clearFilter() {
    const reset = seedFilterState(fields)
    setPendingFilter(reset)
    setActiveFilter(reset)
    setPage(1)
    setFilterOpen(false)
  }

  /*
   * Note: legacy `handleAdd` removed — the "+ Add X" affordance is
   * now surfaced exclusively as a top-level primary CTA in the
   * header (see `showAddCta` branch in the JSX) rather than
   * lurking inside the overflow `…` menu, so we no longer need a
   * dedicated menu-close handler for it.
   */
  function handleCopyLink() {
    setMoreMenuOpen(false)
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(recordUrl ?? '#')
    }
  }
  function handleShare() {
    setMoreMenuOpen(false)
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      void navigator
        .share({ title: titleLabel ?? ariaLabel, url: recordUrl ?? '#' })
        .catch(() => {})
    }
  }

  const visibleRows = useMemo(() => {
    const start = (page - 1) * pageSize
    return sortedRows.slice(start, start + pageSize)
  }, [sortedRows, page, pageSize])

  /*
    The Jun 18 layout refactor moved the listview body into a
    `flex-1 overflow-y-auto` slot inside a bordered card with a
    sticky pagination footer.  The reserved-body-height trick
    that used to stabilise the card footprint when filters
    narrowed the dataset (so a 3-row filtered view didn't make
    the card collapse to 3 rows tall) is now provided by the
    flex slot itself — the body always claims its full
    leftover-height share regardless of how many rows are
    visible.  See `<div className="flex min-h-0 flex-1 flex-col
    overflow-y-auto">` below.
  */

  const showHeader = !!iconUrl || !!titleLabel
  /*
   * Title fragments — the noun (`titleLabel`) renders bold and the
   * count (`(N)`) renders `font-normal` so the headline reads as
   * "Leads" with a secondary metadata chip "(18)".  When
   * `scopeOptions` is provided we prepend the active scope label
   * ("All", "My Team's", "My") so the title becomes
   * "All Leads (18)" with a dropdown caret to switch.  Mirrors the
   * Agentforce listview cards' split-bold treatment.
   */
  const visibleCount = sortedRows.length
  /*
   * KPI tiles — reduced from the currently-visible rows so the
   * rollup retotals when the user changes scope or applies a
   * filter.  Memoised against `sortedRows` so the reducer fires
   * once per data-shape change rather than every render.
   */
  const kpiTiles = useMemo(
    () => (kpiReducer ? kpiReducer(sortedRows) : []),
    [kpiReducer, sortedRows],
  )
  const scopeLabel = activeScope?.label ?? ''
  /*
   * When a preset is active its label is woven into the title
   * between the scope label and the record-type noun so the
   * header reads `${scope} ${preset} ${titleLabel}` — e.g.
   * "My Top 5 Leads (5)" while the Top 5 toggle is engaged.
   * Inactive presets fall through to the plain
   * `${scope} ${titleLabel}` shape ("My Leads (18)").
   */
  const presetSegment = activePreset ? `${activePreset.label} ` : ''
  /*
    `titleOverride` wins over the constructed `${scope} ${preset}
    ${titleLabel}` shape — used by the Sales tab so a listview
    opened from a landing card echoes the card's exact name
    (e.g. "All Contacts" / "My Open Cases").  Preset chip, when
    active, is still woven in front so the override + Top-5
    style toggles compose cleanly.
  */
  const effectiveTitleOverride = scopeOverriddenByUser ? undefined : titleOverride
  const resolvedNoun = effectiveTitleOverride
    ? `${presetSegment}${effectiveTitleOverride}`
    : titleLabel
      ? scopeLabel
        ? `${scopeLabel} ${presetSegment}${titleLabel}`
        : `${presetSegment}${titleLabel}`
      : undefined
  const filterActive = hasNonDefaultFilter(fields, activeFilter)
  const searchActive = trimmedSearch.length > 0
  const presetActive = activePresetId != null
  /*
   * Active-criteria description for the sub-bar's
   * "Results (N) • {criteria}" disclosure.  Joins each
   * active dimension (search / filter fields / preset)
   * with " • " so the user can scan the chip stack
   * without expanding any popovers.  Empty string when
   * nothing's active — the entire disclosure collapses
   * (just the title's "{noun} (N)" carries the count).
   */
  const criteriaSegments: string[] = []
  if (searchActive) {
    criteriaSegments.push(`Search: "${searchQuery.trim()}"`)
  }
  if (filterActive) {
    const filterDescriptors = fields
      .map((field) => {
        const value = activeFilter[field.id] ?? ''
        const defaultValue =
          field.kind === 'select' ? (field.options?.[0] ?? '') : ''
        if (value === '' || value === defaultValue) return null
        return `${field.label}: ${value}`
      })
      .filter((entry): entry is string => entry != null)
    if (filterDescriptors.length > 0) {
      criteriaSegments.push(filterDescriptors.join(', '))
    }
  }
  if (presetActive) {
    const preset = presets?.find((p) => p.id === activePresetId)
    if (preset) criteriaSegments.push(preset.label)
  }
  const criteriaDescription = criteriaSegments.join(' • ')
  const anyCriteriaActive = criteriaSegments.length > 0
  /*
   * Overflow menu now carries only Copy link / Share — the
   * "+ Add X" affordance was promoted into a top-level primary
   * CTA (see header chrome below) so it's the single, discoverable
   * entry point.  The overflow chrome still renders when
   * `recordUrl` is set; without either Copy link or Share targets
   * the menu collapses entirely.
   */
  const showMoreMenu = !!recordUrl
  const showAddCta = !!addLabel && !!onAdd

  return (
    <article
      ref={articleRef}
      /*
        Outer wrapper — the bordered/rounded chrome lives on
        an inner `<div>` (see the "Bordered list container"
        block below) so the header chrome (back arrow + icon
        + title + scope dropdown + presets + Add/Filter/
        Refresh/Kebab CTAs) sits ABOVE the card.  This outer
        article keeps `relative` so the kebab dropdown and
        any other header-anchored overlays can still position
        against it.

        Jun 18 redesign — `flex flex-col min-h-0 flex-1`
        lets the article stretch to fill its parent (Sales
        stage's listview container is `flex flex-col
        overflow-hidden`) so the inner bordered card can
        flex-grow + clip a scrollable body region above the
        sticky pagination footer.
      */
      className="relative flex w-full min-h-0 flex-1 flex-col text-teams-text-primary"
      role="region"
      aria-label={ariaLabel}
    >
      {/* ── Header ── */}
      {showHeader ? (
        <header className="flex items-center gap-2 px-2 py-1.5">
          {onBack ? (
            /*
              Leading back chevron — uses the canonical Fluent
              `<Button appearance="subtle">` with the same
              `ChevronLeft20Regular` glyph the global TitleBar
              renders so the back affordance reads as the
              standard Teams chrome back button (not a
              one-off custom button).  Wrapped in `Tooltip`
              so the aria-label also surfaces visually on
              hover, matching the global chrome's pattern.
            */
            <Tooltip content="Back to Lists" relationship="label" withArrow>
              <Button
                appearance="subtle"
                size="small"
                icon={<ChevronLeft20Regular />}
                aria-label="Back to Lists"
                onClick={onBack}
              />
            </Tooltip>
          ) : null}
          {iconUrl ? (
            <img
              src={iconUrl}
              alt=""
              aria-hidden
              draggable={false}
              /*
                `object-contain` preserves the source aspect
                ratio inside the 36×36 box so wide icons (the
                generic listview's Salesforce cloud) don't get
                squished vertically.  Square object icons
                (lead.png, account.png, etc.) are unaffected —
                `object-contain` is a no-op when the source
                already fills the box.
              */
              className="size-9 shrink-0 select-none object-contain"
            />
          ) : null}
          <div className="min-w-0 flex-1">
            {resolvedNoun ? (
              /*
                Title chrome — bold noun + `font-normal` count chip,
                with an optional scope-picker chevron caret to the
                right of the count.  The whole row is a single flex
                container so the dropdown chevron lines up vertically
                with the heading text and the caret button sits
                flush right after the count.  Scope menu is
                portal-free + absolutely positioned beneath the
                caret with a transparent full-card backdrop catching
                outside clicks to dismiss.
              */
              <div className="flex min-w-0 items-center gap-1">
                <h3 className="truncate text-[15px] font-bold leading-5 text-teams-text-primary">
                  {resolvedNoun}{' '}
                  <span className="font-normal">({visibleCount})</span>
                </h3>
                {scopes.length > 1 ? (
                  <div className="relative shrink-0">
                    <button
                      type="button"
                      aria-label={`Select ${titleLabel ?? ariaLabel} list view scope. Currently showing ${scopeLabel}.`}
                      aria-haspopup="menu"
                      aria-expanded={scopeMenuOpen}
                      onClick={() => setScopeMenuOpen((v) => !v)}
                      className={`grid size-6 place-items-center rounded text-teams-text-secondary transition-colors hover:bg-black/[0.05] hover:text-teams-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand ${
                        scopeMenuOpen ? 'bg-black/[0.05] text-teams-text-primary' : ''
                      }`}
                    >
                      <ChevronDown16Regular className="size-4" aria-hidden />
                    </button>
                    {scopeMenuOpen ? (
                      <>
                        <button
                          type="button"
                          aria-label="Dismiss scope menu"
                          onClick={() => setScopeMenuOpen(false)}
                          className="fixed inset-0 z-30 cursor-default bg-transparent"
                        />
                        <div
                          role="menu"
                          aria-label={`${titleLabel ?? ariaLabel} list view scopes`}
                          className="absolute left-0 top-7 z-40 min-w-[200px] overflow-hidden rounded-md border border-[#e0e0e0] bg-white py-1 shadow-[0_8px_24px_rgb(0_0_0/0.18)]"
                        >
                          {scopes.map((scope) => {
                            /*
                              Each scope's count is computed live
                              from the source `rows` so the menu
                              labels always read with accurate
                              counts.  Cheap (single `.filter` per
                              scope, only while menu is open).
                            */
                            const scopeCount = scope.filter
                              ? rows.filter(scope.filter).length
                              : rows.length
                            const isActive = scope.id === scopeId
                            return (
                              <button
                                key={scope.id}
                                type="button"
                                role="menuitemradio"
                                aria-checked={isActive}
                                onClick={() => selectScope(scope.id)}
                                className={`flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-[13px] leading-5 hover:bg-[#f5f5ff] focus-visible:bg-[#f5f5ff] focus-visible:outline-none ${
                                  isActive
                                    ? 'font-semibold text-teams-brand'
                                    : 'text-teams-text-primary'
                                }`}
                              >
                                <span className="min-w-0 truncate">
                                  {scope.label} {titleLabel}
                                </span>
                                <span
                                  className={
                                    isActive
                                      ? 'shrink-0 font-normal text-teams-brand'
                                      : 'shrink-0 font-normal text-teams-text-secondary'
                                  }
                                >
                                  ({scopeCount})
                                </span>
                              </button>
                            )
                          })}
                        </div>
                      </>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ) : null}
            {/*
              Subtitle row was removed — the record-type label
              underneath the bold title (e.g. "Contacts") was
              redundant with the title's "{Noun} (N)" and ate
              header vertical space.  Preset chips ("Top 5"
              etc.) that previously lived here moved DOWN to
              the sub-bar below the header, where they sit
              alongside Filter / Sort / Search so the entire
              "narrow the listview" affordance row reads as
              one cluster.
            */}
          </div>
          {showAddCta ? (
            /*
              Primary `+ New X` CTA — promoted out of the legacy
              overflow `…` menu into a top-level header button so
              the "create a new record" affordance stays prominent
              + discoverable.  Sits to the LEFT of the refresh +
              overflow menu so users scan the action chain
              left-to-right: create → refresh → more.  Shrunk
              from `h-8 text-[13px] px-3` → `h-7 text-[12px]
              px-2.5` to match the more compact header height.
            */
            <button
              type="button"
              onClick={onAdd}
              className="inline-flex h-7 shrink-0 items-center gap-1 rounded-md bg-teams-brand px-2.5 text-[12px] font-semibold leading-4 text-white shadow-[0_1px_2px_rgb(0_0_0/0.08)] outline-none transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
            >
              <Add16Regular className="size-4 shrink-0" aria-hidden />
              <span>{addLabel}</span>
            </button>
          ) : null}
          {/*
            In-header Filter funnel was MOVED to the sub-bar
            below the header (paired with Sort + Search) so
            the narrow-the-listview affordances cluster as
            one consistent row.  Keeping it here too would
            have produced two Filter entry points.
          */}
          {/*
            Refresh affordance — sits to the LEFT of the
            overflow kebab so the action chain reads
            create → filter → refresh → more.  The freshness
            stamp ("Last updated on {time}") moved off the
            subtitle and is surfaced via this control's hover
            tooltip — fewer pixels under the bold title while
            the disclosure stays one interaction away.  Reuses
            the canonical `RefreshIconButton` (with the new
            `lastUpdatedAt` prop) so the spin animation and
            Fluent Tooltip chrome stay consistent with the
            other refresh buttons across the app.
          */}
          {lastUpdatedAt ? (
            <div className="shrink-0">
              <RefreshIconButton
                recordTypeLabel={titleLabel ?? ariaLabel}
                lastUpdatedAt={lastUpdatedAt}
              />
            </div>
          ) : null}
          {showMoreMenu ? (
            <div className="relative shrink-0">
              <button
                type="button"
                aria-label={`More actions on ${titleLabel ?? ariaLabel}`}
                aria-haspopup="menu"
                aria-expanded={moreMenuOpen}
                onClick={() => setMoreMenuOpen((v) => !v)}
                className={`grid size-8 place-items-center rounded-md transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand ${
                  moreMenuOpen
                    ? 'bg-teams-brand-tint text-teams-brand'
                    : 'text-teams-text-secondary hover:bg-black/[0.05] hover:text-teams-text-primary'
                }`}
              >
                <MoreHorizontalIcon />
              </button>
              {/*
                Overflow menu dropdown — anchored to the kebab
                button itself (parent `.relative` wrapper) so
                the popup positioning is independent of the
                listview container's chrome.  Was previously
                positioned with hard-coded `right-3 top-[52px]`
                of the bordered article; the post-restructure
                header sits outside that bordered container, so
                a button-relative anchor is simpler + more
                resilient to header padding changes.
              */}
              {moreMenuOpen ? (
                <>
                  <button
                    type="button"
                    aria-label="Dismiss menu"
                    onClick={() => setMoreMenuOpen(false)}
                    className="fixed inset-0 z-30 cursor-default bg-transparent"
                  />
                  <div
                    role="menu"
                    aria-label={`${titleLabel ?? ariaLabel} more actions`}
                    className="absolute right-0 top-9 z-40 w-[220px] overflow-hidden rounded-md border border-[#e0e0e0] bg-white py-1 shadow-[0_8px_24px_rgb(0_0_0/0.18)]"
                  >
                    {/*
                      Menu items follow the per-row kebab's
                      vocabulary: Copy link → Share → Open in
                      Salesforce.  Same three actions, same
                      icon set so the listview-level overflow
                      and the row-level kebab read with a
                      consistent rhythm.
                    */}
                    <MoreMenuItem
                      icon={<Link16Regular />}
                      label="Copy link"
                      onClick={handleCopyLink}
                    />
                    <MoreMenuItem
                      icon={<Share16Regular />}
                      label="Share"
                      onClick={handleShare}
                    />
                    <MoreMenuItem
                      icon={<Open16Regular />}
                      label="Open in Salesforce"
                      onClick={() => {
                        if (typeof window !== 'undefined' && recordUrl) {
                          window.open(recordUrl, '_blank', 'noopener,noreferrer')
                        }
                        setMoreMenuOpen(false)
                      }}
                    />
                  </div>
                </>
              ) : null}
            </div>
          ) : null}
        </header>
      ) : null}

      {/*
        Bordered list container — wraps the optional summary
        strip, KPI band, column-headers + body table, and the
        pager so the data table reads as a single chamfered
        card on the page canvas.  The header chrome (back
        arrow + record icon + title + scope dropdown + presets
        + Add/Filter/Refresh/Kebab CTAs) sits ABOVE this
        container as a sibling so the column-header row
        becomes the first visible boundary inside the card.
        `relative` anchors the filter modal (and only the
        filter modal — the more menu anchors to the kebab
        button now) so the dialog overlays the data instead
        of the header.
      */}
      <div className="relative flex min-h-0 w-full flex-1 flex-col overflow-hidden rounded-xl border border-[#e0e0e0] bg-white">

      {/*
        Sub-bar — `[Results (N) • criteria] [Clear?] [presets?]
        ... [Search] [Filter]`.  Sits at the TOP of the
        bordered list container so the narrow-the-listview
        affordances cluster as a single row, separate from
        the title/CTA chrome above.

        Layout per Jun 17 PM brief:
          • LEFT — Results disclosure (always-visible live
            count + active-criteria summary) + the Clear-
            filters escape hatch + scope-gated preset chips.
          • RIGHT — Search and Filter buttons, with Search
            sitting to the LEFT of Filter inside the cluster.
            When the user opens search the icon swaps for an
            inline input that grows leftward (anchored via
            `ml-auto flex-1 max-w-[280px]`) without
            displacing Filter from its anchor at the far
            right.
      */}
      {(fields.length > 0 || (presets ?? []).length > 0) ? (
        <div className="flex shrink-0 items-center gap-2 border-b border-[#e8e8e8] bg-white px-3 py-2 text-[12px] leading-4">
          {/*
            LEFT — Results disclosure.  Always shows live row
            count; the criteria suffix (" • {description}")
            only renders when at least one of search / filter
            / preset is active so an unfiltered listview reads
            as "Results (N)" and doesn't echo metadata that's
            already in the title.
          */}
          <span className="min-w-0 truncate text-[12px] leading-4 text-teams-text-secondary">
            <span className="font-semibold text-teams-text-primary">Results</span>{' '}
            <span className="font-normal">({sortedRows.length})</span>
            {anyCriteriaActive ? (
              <span className="text-teams-text-secondary"> • {criteriaDescription}</span>
            ) : null}
          </span>
          {/*
            Clear-filters affordance — only renders when at
            least one criteria dimension (search / filter /
            preset) is active.  Sits next to Results so the
            "(N) + criteria → undo" reading flow stays
            obvious on the left side.
          */}
          {anyCriteriaActive ? (
            <button
              type="button"
              onClick={() => {
                if (searchActive) {
                  setSearchQuery('')
                  setSearchOpen(false)
                }
                if (filterActive) {
                  setActiveFilter(seedFilterState(fields))
                  setPendingFilter(seedFilterState(fields))
                }
                if (presetActive) {
                  togglePreset(activePresetId!)
                }
                setPage(1)
              }}
              className="shrink-0 rounded-md px-1.5 py-0.5 text-[12px] font-semibold leading-4 text-teams-brand transition-colors hover:bg-teams-brand-tint focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
            >
              Clear filters
            </button>
          ) : null}
          {/*
            Preset chips — scope-gated toggles that transform
            the filtered row set (e.g. "Top 5" on My Leads).
            Sit on the LEFT side of the sub-bar alongside the
            Results disclosure since they're a narrow-the-list
            criteria, not a discovery affordance.
          */}
          {visiblePresets.length > 0 ? (
            <span
              role="group"
              aria-label={`${titleLabel ?? ariaLabel} preset filters`}
              className="flex shrink-0 items-center gap-1.5"
            >
              {visiblePresets.map((preset) => {
                const isActive = preset.id === activePresetId
                return (
                  <button
                    key={preset.id}
                    type="button"
                    role="switch"
                    aria-checked={isActive}
                    onClick={() => togglePreset(preset.id)}
                    className={`inline-flex h-6 items-center rounded-full border px-2 text-[11px] font-semibold leading-4 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand ${
                      isActive
                        ? 'border-teams-brand bg-teams-brand text-white'
                        : 'border-[#e0e0e0] bg-white text-teams-text-primary hover:bg-[#f5f5f5]'
                    }`}
                  >
                    {preset.label}
                  </button>
                )
              })}
            </span>
          ) : null}
          {/*
            RIGHT cluster — Search + Filter, with Search to the
            LEFT of Filter per Jun 17 PM brief.  Search is the
            first thing the user sees on the right; Filter
            anchors the far-right edge.

            Search has two states:
              • CLOSED — 32px icon-only button.  `ml-auto`
                pushes it to the right end of the sub-bar
                (immediately before Filter).
              • OPEN — inline input.  `ml-auto flex-1
                max-w-[280px]` grows the input leftward from
                where the icon used to be so the user can
                type a wider query, but the input is capped
                at 280px so it never crowds the Filter chip
                or wraps the sub-bar.
          */}
          {searchOpen ? (
            <div className="relative ml-auto flex h-7 min-w-0 max-w-[280px] flex-1 items-center">
              <Search16Regular
                className="pointer-events-none absolute left-2 size-4 text-teams-text-secondary"
                aria-hidden
              />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search ${(titleLabel ?? ariaLabel).toLowerCase()}`}
                aria-label={`Search ${titleLabel ?? ariaLabel}`}
                className="h-7 w-full rounded-md border border-teams-border-subtle bg-white pl-7 pr-7 text-[12px] leading-4 text-teams-text-primary outline-none placeholder:text-teams-text-secondary focus:border-teams-brand focus:shadow-[0_0_0_2px_rgba(91,95,199,0.35)]"
              />
              <button
                type="button"
                aria-label="Close search"
                onClick={() => {
                  setSearchQuery('')
                  setSearchOpen(false)
                }}
                className="absolute right-1 grid size-5 place-items-center rounded text-teams-text-secondary transition-colors hover:bg-[#f0f0f0] hover:text-teams-text-primary"
              >
                <Dismiss16Regular className="size-3.5" aria-hidden />
              </button>
            </div>
          ) : (
            <button
              type="button"
              aria-label={`Search ${titleLabel ?? ariaLabel}`}
              onClick={() => {
                setSearchOpen(true)
                /* Defer focus until after the input mounts so it
                   actually receives the focus call. */
                window.setTimeout(() => searchInputRef.current?.focus(), 0)
              }}
              className="ml-auto grid size-8 shrink-0 place-items-center rounded-md text-teams-text-secondary transition-colors hover:bg-black/[0.05] hover:text-teams-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
            >
              <Search16Regular className="size-4" aria-hidden />
            </button>
          )}
          {fields.length > 0 ? (
            /*
              Filter affordance — uses the local
              {@link SubBarFunnelIcon} (matches the
              Agentforce Leads list card's stroke funnel)
              instead of Fluent's filled `Filter16Regular`
              so the listview's filter glyph reads with the
              same stroke-only vocabulary as the Agentforce
              card family.  Brand-tint fill when a filter
              is active.  Anchors the far-right edge of the
              sub-bar so the cluster always reads as
              `[search] [filter]` regardless of whether
              search is open or closed.
            */
            <button
              type="button"
              aria-label={`Filter ${titleLabel ?? ariaLabel}`}
              aria-pressed={filterOpen}
              onClick={() => {
                setPendingFilter(activeFilter)
                setFilterOpen((v) => !v)
              }}
              className={`grid size-8 shrink-0 place-items-center rounded-md transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand ${
                filterActive
                  ? 'bg-teams-brand-tint text-teams-brand'
                  : 'text-teams-text-secondary hover:bg-black/[0.05] hover:text-teams-text-primary'
              }`}
            >
              <SubBarFunnelIcon />
            </button>
          ) : null}
        </div>
      ) : null}

      {/*
       * Optional summary strip — Opportunities surfaces its
       * `IN · Total Amount $X USD` rollup here. Slim row, white
       * background, hairline separator below; the column header row
       * carries the tinted background.
       */}
      {summary ? (
        <div className="border-b border-[#e8e8e8] bg-white px-4 py-2.5">
          {summary}
        </div>
      ) : null}

      {/*
       * Reactive KPI strip — sits between the header divider and the
       * column header row.  Renders the tiles produced by
       * `kpiReducer` (post-scope + filter + sort) as small bordered
       * cards (light border, subtle shadow, white background)
       * matching the user's reference KPI mock — label on top
       * (`text-[12px]` secondary), bold value below
       * (`text-[20px] tabular-nums`).  The strip itself sits on a
       * faint canvas tint so the white cards "pop" off the band.
       */}
      {kpiTiles.length > 0 ? (
        <div
          role="group"
          aria-label={`${titleLabel ?? ariaLabel} insights`}
          className="flex shrink-0 flex-wrap items-stretch gap-3 border-b border-[#e8e8e8] bg-[#fafafa] px-5 py-3"
        >
          {kpiTiles.map((kpi) => (
            <div
              key={kpi.label}
              className="inline-flex min-w-[180px] flex-col rounded-md border border-[#e0e0e0] bg-white px-4 py-3 shadow-[0_1px_2px_rgb(0_0_0/0.04)]"
            >
              <span className="text-[12px] leading-4 text-teams-text-secondary">
                {kpi.label}
              </span>
              <span className="mt-1 text-[20px] font-bold leading-7 tabular-nums text-teams-text-primary">
                {kpi.value}
              </span>
            </div>
          ))}
        </div>
      ) : null}

      {/* Column header strip + body rows. */}
      <div
        role="table"
        aria-label={ariaLabel}
        /*
          Jun 18 redesign — `flex flex-col min-h-0 flex-1`
          lets this inner table wrapper claim every pixel of
          leftover vertical space inside the bordered card,
          then split it into a sticky column-header row
          (shrink-0) plus a scrollable body region (the
          `flex flex-col` div below).  Pagination sits
          OUTSIDE this wrapper as a sibling shrink-0 footer
          so it always pins at the bottom of the card.
        */
        className="flex min-h-0 w-full min-w-full flex-1 flex-col text-[13px] leading-5 text-teams-text-primary"
      >
        <div
          role="row"
          /*
            Header row mirrors the body row's layout-affecting
            classes so column headers align horizontally 1:1
            with their cell contents:
              • `w-full min-w-0` — body rows have
                `flex min-w-0 w-full`; without these flags on
                the header the row collapses to the children's
                intrinsic content widths, shifting flex-share
                columns inward and producing the ~11px
                misalignment Christy reported on the long-tail
                Created Date / Owner columns.
              • `border-l-2 border-l-transparent` — body rows
                carry `border-l-2` for the active-row brand
                left rail (transparent when inactive).  The 2
                px border eats layout space whether or not the
                row is active; mirroring it on the header keeps
                the header's first column cell pinned to the
                same x as the body's first column cell.
          */
          className="flex w-full min-w-0 shrink-0 items-stretch border-b border-b-[#e8e8e8] border-l-2 border-l-transparent bg-[#f9f9f9]"
        >
          {columns.map((col) => {
            /*
             * Each column claims leftover row space proportionally to
             * its `weight` (default `2` for primary, `1` otherwise).
             * Explicit `width` overrides the weight and pins the
             * column to a fixed pixel width — used for tight pill /
             * icon-only cells when needed. `flex: w 1 0%` matches
             * Tailwind's `flex-1` shape (basis 0) so columns
             * distribute leftover space, with `min-w-0` letting them
             * shrink past their content to `truncate`.
             */
            const weight = col.weight ?? 1
            const style: CSSProperties = col.width
              ? { width: col.width, flex: 'none' }
              : { flex: `${weight} 1 0%` }
            /*
             * Column headers always read left-aligned regardless of
             * whether the underlying cells are numeric.  Convention
             * adopted across every listview in the prototype:
             * numeric cells right-align (digits stack cleanly) but
             * the label always sits flush-left so the header row
             * scans uniformly.  Previously `col.alignRight` flowed
             * through to the header and pushed "AMOUNT" / "ANNUAL
             * REVENUE" / "SCORE" to the right edge, which read like
             * the label was itself a value.
             *
             * Sortable headers wrap the label in a `<button>` that
             * cycles `none → desc → asc → none` on click and surfaces
             * the active sort glyph in Salesforce link-blue.  Static
             * (non-sortable) columns fall through to a plain `<span>`
             * label with the same typography so the row scans
             * uniformly regardless of which columns are
             * click-to-sort.
             */
            const direction = sortFor(col.id)
            const ariaSort: 'descending' | 'ascending' | 'none' =
              direction === 'desc' ? 'descending' : direction === 'asc' ? 'ascending' : 'none'
            const sortable = col.sortable !== false
            return (
              <div
                key={col.id}
                role="columnheader"
                aria-sort={sortable ? ariaSort : undefined}
                className={`flex min-w-0 items-center px-1 py-1 ${col.extraClassName ?? ''}`}
                style={style}
              >
                {sortable ? (
                  <button
                    type="button"
                    onClick={() => cycleSort(col.id)}
                    aria-label={
                      direction === 'desc'
                        ? `${col.label} — sorted high to low. Click to sort low to high.`
                        : direction === 'asc'
                          ? `${col.label} — sorted low to high. Click to clear sort.`
                          : `${col.label} — click to sort high to low.`
                    }
                    className="group/sort flex w-full items-center gap-1.5 rounded px-3 py-2 text-[13px] font-semibold leading-5 text-teams-brand transition-colors hover:bg-black/[0.04] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
                  >
                    <span className="truncate">{col.label}</span>
                    {direction === 'none' ? null : <SortIcon direction={direction} />}
                  </button>
                ) : (
                  <span className="flex w-full items-center gap-1.5 rounded px-3 py-2 text-[13px] font-semibold leading-5 text-teams-brand">
                    <span className="truncate">{col.label}</span>
                  </span>
                )}
              </div>
            )
          })}
          {rowUrl ? (
            /*
              Trailing placeholder for the per-row kebab column —
              no label (screen-reader-only `aria-hidden` is fine
              here because the per-row buttons each carry their
              own `aria-label`), but the placeholder reserves the
              same fixed width as the row cell so column data
              stays aligned 1:1 with the headers.
            */
            <div
              role="columnheader"
              aria-hidden
              className="shrink-0"
              style={{ width: ROW_ACTIONS_CELL_WIDTH }}
            />
          ) : null}
        </div>

        {/*
         * Body wrapper — Jun 18 redesign claims every remaining
         * pixel inside the table wrapper (`min-h-0 flex-1`) and
         * owns the scrollable region (`overflow-y-auto`) so the
         * rows scroll while the column-header row above and the
         * pagination footer below stay pinned.  The previous
         * `minHeight: reservedBodyHeight` trick that maintained
         * a stable card footprint when filters narrowed the
         * result set is no longer needed — the flex slot
         * itself gives the body a stable height, and any
         * shortfall renders as empty scroll space inside the
         * card.
         */}
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          {visibleRows.length === 0 ? (
            <p className="my-auto px-4 py-6 text-center text-[12px] text-teams-text-secondary">
              No {(titleLabel ?? ariaLabel).toLowerCase()} match the current filters.
            </p>
          ) : (
            visibleRows.map((row, rowIdx) => {
              const rid = rowKey(row)
              const isActive = !!activeRowKey && rid === activeRowKey
              /*
                Row is a static `<div role="row">` — the whole-row
                click target was removed in the Jun 17 redesign so
                cells can decide their own action: record-reference
                cells open the side panel, editable cells flip into
                inline-edit mode, everything else stays inert.
                Active state: brand-tint background + 2px brand-
                purple left rail visually ties the row back to the
                open right-rail detail panel; transparent left
                border in the inactive state keeps cell contents
                aligned across the toggle.
              */
              return (
                <div
                  key={rid}
                  role="row"
                  aria-rowindex={rowIdx + 2 /* +1 for header, +1 for 1-based aria */}
                  className={`group/row flex min-w-0 w-full items-stretch border-l-2 text-left transition-colors ${
                    isActive
                      ? 'border-l-teams-brand bg-teams-brand-tint'
                      : 'border-l-transparent hover:bg-[#f5f5ff]'
                  } ${rowIdx > 0 ? 'border-t border-t-[#ececec]' : ''}`}
                >
                  {columns.map((col) => {
                    const cKey = cellKey(rid, col.id)
                    const editedValue = edits[cKey]
                    const isEditing =
                      editing?.rowId === rid && editing?.columnId === col.id
                    /*
                     * Mirror the header's flex/width math so rows align
                     * 1:1 with the column headers. See the matching
                     * header-row comment for the rationale on
                     * `${weight} 1 0%`.
                     */
                    const weight = col.weight ?? 1
                    const style: CSSProperties = col.width
                      ? { width: col.width, flex: 'none' }
                      : { flex: `${weight} 1 0%` }
                    return (
                      <div
                        key={col.id}
                        role="cell"
                        className={`flex min-w-0 items-center gap-2 px-4 py-2.5 ${
                          col.alignRight ? 'justify-end text-right' : ''
                        } font-normal text-teams-text-primary ${col.extraClassName ?? ''}`}
                        style={style}
                      >
                        <InlineEditCell
                          column={col}
                          row={row}
                          editedValue={editedValue}
                          editing={isEditing}
                          onStartEdit={() => startEdit(rid, col.id)}
                          onCommitEdit={(value) => commitEdit(rid, col.id, value)}
                          onCancelEdit={cancelEdit}
                          onOpenRecord={() => (col.onCellOpen ?? onRowClick)(row)}
                        />
                      </div>
                    )
                  })}
                  {rowUrl ? (
                    <RowActionsCell
                      row={row}
                      url={rowUrl(row)}
                      onClone={onCloneRow}
                    />
                  ) : null}
                </div>
              )
            })
          )}
        </div>
      </div>

      {/*
        ── Pagination — sticky footer at the base of the bordered
        list card.  Per the Jun 18 redesign, only the rows above
        scroll (the table body has `overflow-y-auto`) so this
        pager always reads as the bottom rail of the card,
        regardless of how many rows are loaded above.  `shrink-0`
        guarantees it never gets squeezed by the flex parent;
        `bg-white` keeps it visually distinct from the scroll
        region (no see-through when rows scroll behind it).
      */}
      {pageCount > 1 ? (
        <div className="flex shrink-0 items-center justify-center gap-3 border-t border-[#e8e8e8] bg-white py-2.5">
          <button
            type="button"
            aria-label="Previous page"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="grid size-6 place-items-center rounded text-teams-text-secondary transition-colors hover:bg-black/[0.05] disabled:opacity-30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-1px] focus-visible:outline-teams-brand"
          >
            <svg viewBox="0 0 16 16" className="size-3.5" fill="none" aria-hidden>
              <path d="m10 4-4 4 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <span className="text-[12px] text-teams-text-secondary">
            Page {page}/{pageCount}
          </span>
          <button
            type="button"
            aria-label="Next page"
            disabled={page >= pageCount}
            onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
            className="grid size-6 place-items-center rounded text-teams-text-secondary transition-colors hover:bg-black/[0.05] disabled:opacity-30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-1px] focus-visible:outline-teams-brand"
          >
            <svg viewBox="0 0 16 16" className="size-3.5" fill="none" aria-hidden>
              <path d="m6 4 4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      ) : null}

      {/*
        Attribution footer ("Data provided by Salesforce") was
        removed in the chromeless redesign — the Sales tab's
        page-level chrome (Salesforce icon + sub-app title)
        already telegraphs the data source, so an extra band
        beneath every listview was redundant.  Pagination row
        above is now the bottom rail of the listview.
      */}

      {/*
       * ── Filter modal ──
       * Overlay fills the bordered list container (not the
       * outer article) so the header chrome above stays
       * interactive while the dialog is open and the modal
       * visually overlays the table rows it filters.  Uses
       * the same `max-h-full` + `flex-1 overflow-y-auto` body
       * recipe as the Agentforce cards so footer ("Apply
       * Filters" / "Clear Filter") can never be clipped by
       * the card.
       */}
      {filterOpen ? (
        <div
          className="absolute inset-0 z-20 flex items-start justify-center px-3 pb-3 pt-12"
          role="dialog"
          aria-modal="true"
          aria-label={`Filter ${titleLabel ?? ariaLabel}`}
        >
          <button
            type="button"
            aria-label="Dismiss filter"
            onClick={() => setFilterOpen(false)}
            className="absolute inset-0 cursor-default bg-black/30"
          />
          <div className="relative z-10 flex max-h-full w-[88%] max-w-[420px] flex-col overflow-hidden rounded-lg border border-[#e0e0e0] bg-white shadow-[0_8px_24px_rgb(0_0_0/0.18)]">
            <header className="flex shrink-0 items-center justify-between border-b border-[#e8e8e8] px-5 py-3.5">
              <h4 className="text-[14px] font-semibold leading-5 text-teams-text-primary">
                Filter {titleLabel ?? ariaLabel}
              </h4>
              <button
                type="button"
                aria-label="Close filter"
                onClick={() => setFilterOpen(false)}
                className="grid size-7 place-items-center rounded text-teams-text-secondary transition-colors hover:bg-black/[0.05] hover:text-teams-text-primary"
              >
                <svg viewBox="0 0 16 16" className="size-3.5" fill="none" aria-hidden>
                  <path d="m2 2 12 12M14 2 2 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto">
              <div className="space-y-4 px-5 py-4">
                {fields.map((field) => (
                  <label key={field.id} className="flex flex-col gap-1.5">
                    <span className="text-[12px] font-semibold uppercase tracking-wide text-teams-text-secondary">
                      {field.label}
                    </span>
                    {field.kind === 'select' ? (
                      <select
                        value={pendingFilter[field.id] ?? ''}
                        onChange={(event) =>
                          setPendingFilter((prev) => ({
                            ...prev,
                            [field.id]: event.target.value,
                          }))
                        }
                        className="h-9 w-full rounded border border-teams-border bg-white px-2 text-[13px] leading-5 text-teams-text-primary focus:border-teams-brand focus:outline-none focus:ring-2 focus:ring-teams-brand/30"
                      >
                        {(field.options ?? []).map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="search"
                        value={pendingFilter[field.id] ?? ''}
                        onChange={(event) =>
                          setPendingFilter((prev) => ({
                            ...prev,
                            [field.id]: event.target.value,
                          }))
                        }
                        placeholder={field.placeholder ?? ''}
                        className="h-9 w-full rounded border border-teams-border bg-white px-3 text-[13px] leading-5 text-teams-text-primary placeholder:text-teams-text-secondary focus:border-teams-brand focus:outline-none focus:ring-2 focus:ring-teams-brand/30"
                      />
                    )}
                  </label>
                ))}
              </div>
            </div>
            <footer className="flex shrink-0 justify-end gap-2 border-t border-[#e8e8e8] bg-[#fafafa] px-5 py-3">
              <button
                type="button"
                onClick={clearFilter}
                className="rounded-md border border-teams-border bg-white px-3 py-1.5 text-[13px] font-medium leading-5 text-teams-text-primary hover:bg-black/[0.04]"
              >
                Clear Filter
              </button>
              <button
                type="button"
                onClick={applyFilter}
                className="rounded-md border border-teams-brand bg-teams-brand px-3 py-1.5 text-[13px] font-semibold leading-5 text-white hover:bg-teams-brand/90"
              >
                Apply Filters
              </button>
            </footer>
          </div>
        </div>
      ) : null}
      </div>
    </article>
  )
}

/* -------------------------------------------------------------------------- */
/* Header / menu icons + helper                                                */
/* -------------------------------------------------------------------------- */

/*
 * Stroked funnel glyph used by the sub-bar's Filter button.
 * Mirrors the funnel SVG used by the Agentforce Leads / Opps
 * list cards (same path, same 1.4 stroke, same 18px box) so
 * both card families read with one consistent filter glyph.
 * Kept local to the listview to avoid widening the icon
 * vocabulary across feature boundaries.
 */
function SubBarFunnelIcon() {
  return (
    <svg viewBox="0 0 20 20" className="size-[18px]" fill="none" aria-hidden>
      <path
        d="M3 5a1 1 0 0 1 1-1h12a1 1 0 0 1 .78 1.625L12 12.5V16a1 1 0 0 1-1.447.894l-2-1A1 1 0 0 1 8 15v-2.5L3.22 6.625A1 1 0 0 1 3 6V5Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/*
 * Width of the trailing per-row kebab cell.  Kept constant so the
 * column header row's placeholder cell can reserve the same room
 * and the body cells stay perfectly aligned with the header.
 */
const ROW_ACTIONS_CELL_WIDTH = 44

/**
 * Trailing kebab cell rendered at the end of every body row when
 * the host listview supplies a `rowUrl` extractor.  Carries the
 * standard four-item record-row menu: Copy link, Share, Clone
 * record, Open in Salesforce.  Stops click propagation so opening
 * the menu (or picking an item) never accidentally fires the
 * surrounding row's `onRowClick` (which would open the detail
 * panel mid-action).
 */
function RowActionsCell<TRow>({
  row,
  url,
  onClone,
}: {
  row: TRow
  url: string | undefined
  onClone?: (row: TRow) => void
}) {
  const [open, setOpen] = useState(false)
  const href = url ?? '#'

  function close() {
    setOpen(false)
  }

  function copyLink() {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(href)
    }
    close()
  }

  function share() {
    if (typeof navigator !== 'undefined' && 'share' in navigator) {
      void (navigator as Navigator & { share: (data: ShareData) => Promise<void> })
        .share({ url: href })
        .catch(() => {})
    }
    close()
  }

  function clone() {
    onClone?.(row)
    close()
  }

  function openInSalesforce() {
    if (typeof window !== 'undefined' && url) {
      window.open(url, '_blank', 'noopener,noreferrer')
    }
    close()
  }

  return (
    <div
      role="cell"
      className="relative flex shrink-0 items-center justify-center"
      style={{ width: ROW_ACTIONS_CELL_WIDTH }}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        aria-label="Row actions"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation()
          setOpen((v) => !v)
        }}
        className={`grid size-7 place-items-center rounded-md text-teams-text-secondary opacity-0 transition-all group-hover/row:opacity-100 focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand hover:bg-black/[0.05] hover:text-teams-text-primary ${
          open ? 'bg-teams-brand-tint text-teams-brand opacity-100' : ''
        }`}
      >
        <MoreHorizontalIcon />
      </button>
      {open ? (
        <>
          <button
            type="button"
            aria-label="Dismiss row actions menu"
            onClick={(e) => {
              e.stopPropagation()
              close()
            }}
            className="fixed inset-0 z-30 cursor-default bg-transparent"
          />
          <div
            role="menu"
            aria-label="Row actions"
            className="absolute right-2 top-full z-40 mt-1 w-[180px] overflow-hidden rounded-md border border-[#e0e0e0] bg-white py-1 shadow-[0_8px_24px_rgb(0_0_0/0.18)]"
          >
            <MoreMenuItem icon={<Link16Regular />} label="Copy link" onClick={copyLink} />
            <MoreMenuItem icon={<Share16Regular />} label="Share" onClick={share} />
            <MoreMenuItem icon={<Copy16Regular />} label="Clone record" onClick={clone} />
            <MoreMenuItem
              icon={<Open16Regular />}
              label="Open in Salesforce"
              onClick={openInSalesforce}
            />
          </div>
        </>
      ) : null}
    </div>
  )
}

function MoreHorizontalIcon() {
  return (
    <svg viewBox="0 0 20 20" className="size-[18px]" fill="currentColor" aria-hidden>
      <circle cx="4" cy="10" r="1.6" />
      <circle cx="10" cy="10" r="1.6" />
      <circle cx="16" cy="10" r="1.6" />
    </svg>
  )
}

/**
 * Single row inside the overflow `…` menu — left-aligned 16px icon
 * column + label. Layout mirrors the Fluent UI `MenuItem` used by
 * `HeaderMoreMenu` so both flavors of overflow menu in the app read
 * with the same visual rhythm.
 */
function MoreMenuItem({
  icon,
  label,
  onClick,
}: {
  icon: ReactNode
  label: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-[13px] leading-5 text-teams-text-primary hover:bg-[#f5f5ff] focus-visible:bg-[#f5f5ff] focus-visible:outline-none"
    >
      <span aria-hidden className="flex size-4 shrink-0 items-center justify-center text-teams-text-secondary">
        {icon}
      </span>
      <span className="min-w-0 truncate">{label}</span>
    </button>
  )
}

/* -------------------------------------------------------------------------- */
/* Reusable cell primitives                                                   */
/* -------------------------------------------------------------------------- */

/**
 * Salesforce object-icon + name cell. Used as the primary cell in the
 * Accounts / Contacts / Leads / Opportunities listviews. The icon
 * leans the row into a clear visual rhythm and matches the row icons
 * shown in Figma 59451:73786.
 */
export function ListViewIconCell({
  iconUrl,
  label,
  emphasized,
  emphasizedTooltip,
  asPill,
}: {
  iconUrl?: string
  label: string
  /**
   * Highlight treatment for the icon — when `true` the object
   * glyph is re-colored with a purple→blue gradient (via CSS
   * `mask-image` on the source PNG) so a curated subset (e.g.
   * the "Top 5" leads) pops with brand-aligned vibrance instead
   * of the default flat Salesforce object color.  No background
   * chip, no ring — just the glyph itself filled with a
   * teams-brand → teams-accent gradient.  Falls back to the
   * standard 20px flat icon when `false` / omitted.
   */
  emphasized?: boolean
  /**
   * Optional `title` shown on hover for the emphasis treatment
   * so keyboard / cursor users can discover why a given icon
   * is highlighted.
   */
  emphasizedTooltip?: string
  /**
   * Render as a compact record-reference pill — small chip with
   * a tinted background, the object icon on the left, and the
   * record name on the right.  Used for record-name cells
   * (Account / Contact / Lead / Opportunity name) so the seller
   * can scan rows by the chip silhouette and immediately know
   * "this cell represents a record I can open".  Falls back to
   * the flat icon + text layout when `false` / omitted.
   */
  asPill?: boolean
}) {
  if (asPill) {
    /*
      Record-reference pill.  Light grey-purple fill matches the
      Teams chip family + sits comfortably against both the
      default row background and the active-row brand-tint
      background.  Borderless per Jun 17 design feedback — the
      fill alone signals the chip and avoids competing with the
      brand-tint left rail on the active row.  Icon stays 16px
      (smaller than the flat variant) so the chip footprint
      hugs the text neatly.
    */
    return (
      <span
        className="inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-md bg-[#f4f3fb] px-1.5 py-0.5 transition-colors group-hover/recordCell:bg-[#e9e6f6]"
      >
        {iconUrl ? (
          <img
            src={iconUrl}
            alt=""
            aria-hidden
            className="size-4 shrink-0 select-none"
            draggable={false}
          />
        ) : null}
        <span className="min-w-0 truncate font-medium text-teams-text-primary">
          {label}
        </span>
      </span>
    )
  }
  return (
    <span className="flex min-w-0 items-center gap-2">
      {iconUrl ? (
        emphasized ? (
          /*
            Brand-purple-tinted copy of the traditional Salesforce
            object icon — same source PNG, same shading +
            silhouette, hue-rotated from the canonical Salesforce
            blue (~210°) to Teams-brand purple (~238°, the
            colour of the active "Top 5" chip and the
            `bg-teams-brand` button family).  Small saturate
            drop keeps the rotated hue from over-saturating, and
            the slight brightness drop deepens the colour to
            match the chip's saturation level so the curated
            subset reads as "tied to the engaged Top 5 toggle".
          */
          <img
            src={iconUrl}
            alt=""
            aria-hidden
            title={emphasizedTooltip}
            draggable={false}
            className="size-5 shrink-0 select-none [filter:hue-rotate(30deg)_saturate(0.85)_brightness(0.95)]"
          />
        ) : (
          <img
            src={iconUrl}
            alt=""
            aria-hidden
            className="size-5 shrink-0 select-none"
            draggable={false}
          />
        )
      ) : null}
      <span className="min-w-0 truncate">{label}</span>
    </span>
  )
}

/** Email cell — renders the address as a stylized link without navigating. */
export function ListViewEmailCell({ email }: { email: string }) {
  return (
    <a
      href={`mailto:${email}`}
      onClick={(event) => {
        event.preventDefault()
        event.stopPropagation()
      }}
      className="block max-w-full truncate text-teams-accent underline decoration-teams-accent/40 underline-offset-2 hover:opacity-90"
    >
      {email}
    </a>
  )
}

/** Outline checkbox-style indicator (used for "Unread by Owner"). */
export function ListViewCheckCell({ checked }: { checked: boolean }) {
  if (!checked) {
    return (
      <span
        aria-label="Read"
        className="inline-block size-[18px] rounded border border-[#bdbdbd] bg-white align-middle"
      />
    )
  }
  return (
    <span
      aria-label="Unread"
      className="inline-flex size-[18px] items-center justify-center rounded bg-teams-brand text-white align-middle"
    >
      <svg viewBox="0 0 12 12" className="size-3" fill="none">
        <path
          d="m2.5 6.2 2.4 2.4 4.6-4.6"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}
