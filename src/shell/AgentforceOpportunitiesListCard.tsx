import { useState } from 'react'
import opportunityIconUrl from '../assets/salesforce/opportunity.png'
import type { SalesforceOpportunityStage } from './chatTypes'
import type { SalesListOpportunity } from './salesforceSalesData'
import { CellTooltip } from './listviewCellTooltip'
import { RefreshIconButton } from './SalesforceLeadUnfurlCard'

/**
 * Agentforce "Open Opportunities" adaptive card — mirrors the
 * Leads list-card chrome (icon header, "Last Updated on …" subtitle,
 * filter funnel, table, pagination, Salesforce footer) but renders
 * Opportunities (Name • Account • Stage • Amount • Close Date) and
 * paginates 5 rows per page across a 25-row dataset.
 */

type FilterState = {
  name: string
  stage: SalesforceOpportunityStage | 'All'
  /**
   * Minimum opportunity amount in millions (whole-dollar or
   * millions accepted — parsed leniently, blank means no floor).
   * Retained in the filter model; the GA filter modal doesn't
   * surface an input for it, so it stays blank (no floor) unless
   * set programmatically.
   */
  minAmount: string
  /**
   * Maximum opportunity amount in millions (blank means no
   * ceiling).  Same rationale as {@link minAmount}.
   */
  maxAmount: string
}

/**
 * Per-column sort state.  Clicking a sortable column cycles
 * `none → desc → asc → none`.  `desc` is the first stop because the
 * canonical demo ask ("highest deals first", "newest closes first")
 * is always descending.  Only one column is sorted at a time —
 * picking a new column starts that one at `desc` and clears the
 * previous column's sort.
 */
type ColumnSort = 'none' | 'desc' | 'asc'
type SortableColumn = 'name' | 'account' | 'stage' | 'amount' | 'close'
type SortState = { column: SortableColumn; direction: 'desc' | 'asc' } | null

/**
 * Parses a display amount like `"$1,350,000.00"` into a Number for
 * sorting. Returns `-Infinity` for blanks so unset rows sink to the
 * bottom of a high-to-low sort (and float to the top of low-to-high,
 * which is fine — they're missing data).
 */
function parseAmount(raw: string | undefined): number {
  if (!raw) return Number.NEGATIVE_INFINITY
  const numeric = Number(raw.replace(/[^0-9.-]/g, ''))
  return Number.isFinite(numeric) ? numeric : Number.NEGATIVE_INFINITY
}

/**
 * Parses a display close date like `"Sep 22, 2026"` into a Unix ms
 * timestamp for sorting.  Returns `+Infinity` for unparseable values
 * so undated rows sink to the bottom of a soonest-first sort.
 */
function parseCloseDate(raw: string | undefined): number {
  if (!raw) return Number.POSITIVE_INFINITY
  const t = new Date(raw).getTime()
  return Number.isFinite(t) ? t : Number.POSITIVE_INFINITY
}

/**
 * Salesforce stage progression order — used for the Stage column's
 * `asc / desc` sort.  Pipeline order, not alphabetical, so sorting
 * by Stage reads as "earliest → latest in the sales motion".
 */
const STAGE_RANK: Record<SalesforceOpportunityStage, number> = {
  Prospecting: 1,
  Qualification: 2,
  'Needs Analysis': 3,
  'Value Proposition': 4,
  Proposal: 5,
  Negotiation: 6,
  'Closed Won': 7,
  'Closed Lost': 8,
}

function compareOpps(
  a: SalesListOpportunity,
  b: SalesListOpportunity,
  column: SortableColumn,
): number {
  switch (column) {
    case 'name':
      return a.name.localeCompare(b.name)
    case 'account':
      return a.accountName.localeCompare(b.accountName)
    case 'stage':
      return STAGE_RANK[a.stage] - STAGE_RANK[b.stage]
    case 'amount':
      return parseAmount(a.amount) - parseAmount(b.amount)
    case 'close':
      return parseCloseDate(a.closeDate) - parseCloseDate(b.closeDate)
  }
}

type Props = {
  opportunities: SalesListOpportunity[]
  title?: string
  onSelectOpportunity?: (opp: SalesListOpportunity) => void
  attributionUpdatedAt?: string
  /**
   * When `true`, switches the card chrome (border weight, corner
   * radius, shadow, header padding + title size, column-header
   * strip fill, row divider color, name-link weight, footer band)
   * to the Salesforce Agentic-Apps record-list Figma reference
   * (file `ZlLc6Q4B6mlgWO8ADylpxk`, node `4061:367`) used by the
   * MVP "Agentforce Chat • <surface>" flows.  Default keeps the
   * canonical SLDS chrome the GA Agentforce surfaces ship with.
   *
   * Note — column-header label *color + case* (brand-purple,
   * Title Case, sort glyph hidden until a column is actively
   * sorted) is now universal across both chrome paths, so this
   * flag no longer differentiates the label treatment.
   */
  compactHeader?: boolean
}

/** Rows-per-page for the listview pagination footer. */
const ROWS_PER_PAGE = 5

const STAGE_OPTIONS: (SalesforceOpportunityStage | 'All')[] = [
  'All',
  'Prospecting',
  'Qualification',
  'Needs Analysis',
  'Value Proposition',
  'Proposal',
  'Negotiation',
  'Closed Won',
  'Closed Lost',
]

export function AgentforceOpportunitiesListCard({
  opportunities,
  title,
  onSelectOpportunity,
  attributionUpdatedAt,
  compactHeader = false,
}: Props) {
  const [filterOpen, setFilterOpen] = useState(false)
  const [pendingFilter, setPendingFilter] = useState<FilterState>({
    name: '',
    stage: 'All',
    minAmount: '',
    maxAmount: '',
  })
  const [activeFilter, setActiveFilter] = useState<FilterState>({
    name: '',
    stage: 'All',
    minAmount: '',
    maxAmount: '',
  })
  /*
   * Multi-column sort — only one column may be sorted at a time.
   * Selecting a new column starts at `desc` (matches the demo
   * convention "biggest / latest first"); a third click on the
   * same column clears the sort entirely.
   */
  const [sort, setSort] = useState<SortState>(null)
  const [page, setPage] = useState(1)

  const resolvedTitle = title ?? `Opportunities (${opportunities.length})`

  const filtered = opportunities.filter((opp) => {
    if (
      activeFilter.name &&
      !opp.name.toLowerCase().includes(activeFilter.name.toLowerCase())
    )
      return false
    if (activeFilter.stage !== 'All' && opp.stage !== activeFilter.stage) return false
    /*
     * Min / Max amount filters — Pilot-only inputs, expressed in
     * millions ("2" means $2M, "0.5" means $500K).  Blank inputs
     * mean no floor / no ceiling.  `parseAmount` returns the raw
     * dollar value so we compare the input × 1e6 against it.
     * Non-numeric inputs (`""` after Number → NaN) short-circuit
     * to "no bound" so garbled input doesn't accidentally hide
     * every row.
     */
    const amount = parseAmount(opp.amount)
    const minFloor = Number(activeFilter.minAmount)
    if (activeFilter.minAmount !== '' && Number.isFinite(minFloor)) {
      if (amount < minFloor * 1_000_000) return false
    }
    const maxCeiling = Number(activeFilter.maxAmount)
    if (activeFilter.maxAmount !== '' && Number.isFinite(maxCeiling)) {
      if (amount > maxCeiling * 1_000_000) return false
    }
    return true
  })

  /*
   * Apply the active column sort.  Cloned before sorting so the
   * upstream `opportunities` prop array is never mutated (parent
   * owns the canonical order).  When `sort === null` we fall
   * back to the filtered list directly — preserves the natural /
   * authored order.
   */
  const sorted =
    sort === null
      ? filtered
      : [...filtered].sort((a, b) => {
          const cmp = compareOpps(a, b, sort.column)
          return sort.direction === 'desc' ? -cmp : cmp
        })

  const rowsPerPage = ROWS_PER_PAGE
  const totalPages = Math.max(1, Math.ceil(sorted.length / rowsPerPage))
  const paginated = sorted.slice((page - 1) * rowsPerPage, page * rowsPerPage)

  /**
   * Per-column sort cycle: none → desc → asc → none.  Clicking a
   * new column always starts at `desc`.  Resets pagination so the
   * new top-of-list is always visible on click.
   */
  function cycleSort(column: SortableColumn) {
    setSort((prev) => {
      if (!prev || prev.column !== column) return { column, direction: 'desc' }
      if (prev.direction === 'desc') return { column, direction: 'asc' }
      return null
    })
    setPage(1)
  }

  /** Resolve the per-column sort state for the `SortableColHeader`. */
  function sortFor(column: SortableColumn): ColumnSort {
    if (!sort || sort.column !== column) return 'none'
    return sort.direction
  }

  function applyFilter() {
    setActiveFilter(pendingFilter)
    setPage(1)
    setFilterOpen(false)
  }

  function clearFilter() {
    const reset: FilterState = { name: '', stage: 'All', minAmount: '', maxAmount: '' }
    setPendingFilter(reset)
    setActiveFilter(reset)
    setPage(1)
    setFilterOpen(false)
  }

  const hasActiveFilter =
    activeFilter.name !== '' ||
    activeFilter.stage !== 'All' ||
    activeFilter.minAmount !== '' ||
    activeFilter.maxAmount !== ''

  /*
   * Figma-aligned chrome variant — switched on by the
   * `compactHeader` prop (set by the MVP `Agentforce Chat • <surface>`
   * flows).  Pulls the card chrome, header sizing, icon treatment,
   * column-header strip, row dividers, pagination, and footer band
   * to the Salesforce Agentic-Apps "Account list" Figma spec
   * (file `ZlLc6Q4B6mlgWO8ADylpxk`, node `4061:367`).  GA surfaces
   * leave the flag off and stay on the canonical SLDS chrome so
   * the broader experience doesn't shift underneath them.
   */
  const cardChromeClass = compactHeader
    ? 'rounded-[8px] border-[#d1d1d1] shadow-[0_2px_4px_rgba(0,0,0,0.04),0_0_2px_rgba(0,0,0,0.06)]'
    : 'rounded-xl border-[#e0e0e0] shadow-[0_2px_8px_rgb(0_0_0/0.08)]'
  const headerPaddingClass = compactHeader ? 'px-4 pt-4 pb-3' : 'px-5 py-4'
  const titleClass = compactHeader
    ? 'truncate text-[16px] font-semibold leading-[22px] text-[#242424]'
    : 'truncate text-[15px] font-bold leading-5 text-teams-text-primary'
  const subtitleClass = compactHeader
    ? 'truncate text-[12px] leading-[16px] text-[#616161]'
    : 'truncate text-[12px] leading-4 text-teams-text-secondary'
  /*
    Figma chrome path keeps the column-header row transparent (no
    gray fill, no top border) so the header reads as part of the
    same scrollable surface as the rows beneath it — the bottom
    border alone separates labels from data, matching the Teams
    record-list reference in `Screenshot_2026-06-02_at_5.12.20_PM`
    (Account / Revenue / Growth ↑ / Status sitting flat on white).
    GA chrome keeps the canonical SLDS gray-fill header strip.
  */
  const colHeaderRowClass = compactHeader
    ? 'flex items-stretch border-b border-[#e0e0e0]'
    : 'flex items-stretch border-b border-[#e8e8e8] bg-[#f9f9f9]'
  const rowDividerClass = compactHeader
    ? 'border-t border-[#f0f0f0]'
    : 'border-t border-[#ececec]'
  /*
    Per-cell vertical padding governs the data row height.  The
    Figma chrome path bumps to 12px (44px-tall rows) so the table
    breathes the same way as the Salesforce Agentic-Apps
    record-list reference (`Screenshot_2026-06-02_at_5.15.26_PM`,
    Accounts (20) card) — generous row gutter, easier-to-scan
    rows.  GA chrome keeps the canonical 10px padding (40px
    rows).
  */
  const rowCellPaddingClass = compactHeader ? 'py-3' : 'py-2.5'
  /*
    Body wrapper reserves height for a full 5-row page so the
    card footprint stays constant when the active filter narrows
    results below ROWS_PER_PAGE.  Calc matches `rowCellPaddingClass`:
      MVP (44px rows): 5 × 44 + 4 × 1 = 224 → 228 (small buffer)
      GA  (40px rows): 5 × 40 + 4 × 1 = 204
  */
  const bodyMinHeightClass = compactHeader ? 'min-h-[228px]' : 'min-h-[204px]'
  const footerClass = compactHeader
    ? 'border-t border-[#e0e0e0] bg-[#fafafa] px-4 py-2.5'
    : 'border-t border-[#e8e8e8] px-5 py-2.5'
  const footerTextClass = compactHeader
    ? 'text-[12px] leading-[18px] text-[#616161]'
    : 'text-[12px] leading-4 text-teams-text-secondary'
  const footerEmphasisClass = compactHeader
    ? 'font-semibold text-[#424242]'
    : 'font-semibold text-teams-text-primary'

  return (
    <article
      className={`relative w-full max-w-[640px] overflow-hidden border bg-white text-teams-text-primary ${cardChromeClass}`}
      aria-label={`${resolvedTitle} adaptive card`}
    >
      {/* ── Header ── */}
      <header className={`flex items-center gap-3 ${headerPaddingClass}`}>
        {/*
         * Header icon stays on the canonical full-color Salesforce
         * Opportunity PNG.  Earlier iterations swapped the PNG for
         * a brand-tint chip with a generic 3-bar stacked-list
         * glyph, but the chip lost the "this is an Opportunity
         * list" affordance (it read as generic "list surface"
         * regardless of record type), so the PNG was restored.
         * Attempts to invert the PNG to white-on-brand-chip via
         * `brightness-0 invert` also lost the cloud-shape
         * silhouette that distinguishes Opportunity from Account /
         * Contact / Lead, so the source asset is rendered
         * full-color inline (no chip wrapper).
         */}
        <img
          src={opportunityIconUrl}
          alt=""
          aria-hidden
          draggable={false}
          className="size-9 shrink-0 select-none"
        />
        <div className="min-w-0 flex-1">
          {/*
            Default-title path renders "Opportunities" at the
            existing `titleClass` weight (font-semibold MVP / bold
            GA) with the trailing record count `(18)` dropped to
            `font-normal` so the noun reads as the headline and
            the count reads as a secondary metadata chip — pairs
            with the "Last Updated on …" subtitle below.  Custom
            titles passed via the `title` prop render as a single
            string (no auto-split) so callers retain full control
            over the heading weight.
          */}
          <h3 className={titleClass}>
            {title ? (
              title
            ) : (
              <>
                Opportunities{' '}
                <span className="font-normal">({opportunities.length})</span>
              </>
            )}
          </h3>
          {attributionUpdatedAt ? (
            /*
              Subtitle pairs the "Last Updated on <time>"
              freshness text with the canonical
              {@link RefreshIconButton} affordance — same
              icon-button shipped in the record-card +
              right-rail-panel footer so the two adjacent chrome
              variants on this surface read as one family.  The
              `subtitleClass` lives on the inner `<span>` so it
              still picks up the MVP vs GA color / size tokens.
            */
            <div className="flex min-w-0 items-center gap-0.5">
              <span className={subtitleClass}>
                Last Updated on {attributionUpdatedAt}
              </span>
              <RefreshIconButton recordTypeLabel="Opportunities" />
            </div>
          ) : null}
        </div>
        {/*
          Filter funnel — surfaced on the GA chrome only.  The
          MVP `compactHeader` surface keeps the button collapsed
          out of the header because the June '26 reference omits
          the control entirely — the scripted demo doesn't
          exercise filters and the reference stays visually
          minimal.
          `hasActiveFilter` drives the brand-tint highlighted
          state so the icon reads as "filter is currently
          narrowing the list".
        */}
        {compactHeader ? null : (
          <button
            type="button"
            aria-label="Filter opportunities"
            aria-pressed={filterOpen}
            onClick={() => {
              setPendingFilter(activeFilter)
              setFilterOpen((v) => !v)
            }}
            className={`grid size-8 shrink-0 place-items-center rounded-md transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand ${
              hasActiveFilter
                ? 'bg-teams-brand-tint text-teams-brand'
                : 'text-teams-text-secondary hover:bg-black/[0.05] hover:text-teams-text-primary'
            }`}
          >
            <FunnelIcon />
          </button>
        )}
      </header>

      {/* ── Table ──
        No top divider above the column-header strip on any chrome
        variant — the column-header row's own bottom border is the
        single horizontal rule we keep between the title chrome
        and the rows below.  Previously the legacy (non-compact)
        path rendered an extra `border-t #e0e0e0` separator here,
        but the Jun 13 design feedback unified the listview chrome
        family on the no-top-divider look.
      */}
      <div
        role="table"
        aria-label="Opportunities"
        className="text-[13px] leading-5 text-teams-text-primary"
      >
        <div role="row" className={colHeaderRowClass}>
          {/*
            Every column is sortable — Name / Account by locale-aware
            string compare, Stage by Salesforce pipeline rank (not
            alphabetical), Amount by parsed currency, Close by parsed
            date.  Stage column sits at 144px so the longest pill
            label ("Needs Analysis" — the canonical Salesforce pipeline
            stage with 14 chars at `text-[11px] font-semibold`) fits
            inside the cell's `px-4` padding without the pill
            `max-w-full` clamp clipping the trailing letters.  Earlier
            iterations sat at 120px when "Value Proposition" was the
            only multi-word stage shipped (and was already aliased to
            "Value Prop" via `STAGE_DISPLAY_LABEL`); once "Needs
            Analysis" was added to the stage set with no alias, 120px
            wasn't enough.
          */}
          <SortableColHeader
            label="Name"
            widthClass="flex-[2.2]"
            sort={sortFor('name')}
            onClick={() => cycleSort('name')}
          />
          <SortableColHeader
            label="Account"
            widthClass="flex-[1.4]"
            sort={sortFor('account')}
            onClick={() => cycleSort('account')}
          />
          <SortableColHeader
            label="Stage"
            widthClass="w-[144px] flex-none"
            sort={sortFor('stage')}
            onClick={() => cycleSort('stage')}
          />
          <SortableColHeader
            label="Amount"
            widthClass="w-[130px] flex-none"
            sort={sortFor('amount')}
            onClick={() => cycleSort('amount')}
          />
          <SortableColHeader
            label="Close"
            widthClass="w-[90px] flex-none"
            sort={sortFor('close')}
            onClick={() => cycleSort('close')}
          />
        </div>

        {/*
         * Body wrapper reserves the height of a full 5-row page
         * so the card footprint stays constant when the active
         * filter narrows results below ROWS_PER_PAGE.  This also
         * guarantees the filter modal — which is absolutely
         * positioned over the card — always has the same envelope
         * to dock against.  Height comes from `bodyMinHeightClass`
         * which tracks `rowCellPaddingClass` (MVP rows are taller,
         * so the wrapper grows with them).
         */}
        <div className={`flex flex-col ${bodyMinHeightClass}`}>
          {paginated.length === 0 ? (
            <p className="my-auto px-4 py-6 text-center text-[12px] text-teams-text-secondary">
              No opportunities match the current filters.
            </p>
          ) : (
            paginated.map((opp, idx) => {
              /*
                Row cells factored out so the two row-chrome
                branches below (GA/legacy monolithic `<button>`
                and June MVP `<div role="row">` with a nested
                primary click region + separate "Open in
                Salesforce" side button) can share the same cell
                markup without repetition.
              */
              const nameCell = (
                <div
                  role="cell"
                  className={`flex min-w-0 flex-[2.2] items-center px-4 ${rowCellPaddingClass}`}
                >
                  <CellTooltip text={opp.name} className="flex min-w-0">
                    {/*
                      NAME styling auto-scopes off `onSelectOpportunity`
                      and `compactHeader`:
                        - GA, with handler  → brand-color + underline
                          (existing SLDS-style affordance, matches
                          the canonical Salesforce list-card chrome).
                        - MVP (compactHeader), with handler → brand-
                          color + regular weight + brand-color
                          underline — reads as a traditional
                          hyperlink (matches the Salesforce
                          Agentic-Apps record-list reference where
                          Account names sit as `text-teams-brand`
                          underlined links rather than bolded
                          labels).
                        - No handler at all → plain text (cell does
                          nothing on click, so it shouldn't read as
                          interactive).
                    */}
                    {onSelectOpportunity ? (
                      compactHeader ? (
                        <span className="min-w-0 truncate leading-5 text-teams-brand underline decoration-teams-brand underline-offset-2">
                          {opp.name}
                        </span>
                      ) : (
                        <span className="min-w-0 truncate font-medium text-teams-brand underline decoration-teams-brand/40 underline-offset-2 group-hover/row:decoration-teams-brand/80">
                          {opp.name}
                        </span>
                      )
                    ) : (
                      <span className="min-w-0 truncate text-teams-text-primary">
                        {opp.name}
                      </span>
                    )}
                  </CellTooltip>
                </div>
              )
              const accountCell = (
                <ColCell
                  widthClass="flex-[1.4]"
                  tooltip={opp.accountName}
                  paddingClass={rowCellPaddingClass}
                >
                  {opp.accountName}
                </ColCell>
              )
              const stageCell = (
                <div
                  role="cell"
                  className={`flex w-[144px] flex-none items-center px-4 ${rowCellPaddingClass}`}
                >
                  <CellTooltip text={opp.stage} className="inline-flex min-w-0">
                    <StagePill stage={opp.stage} />
                  </CellTooltip>
                </div>
              )
              const amountCell = (
                /*
                  Amount cells right-align so the currency digits
                  visually stack at the decimal point.
                */
                <ColCell
                  widthClass="w-[130px] flex-none"
                  alignRight
                  tooltip={opp.amount}
                  paddingClass={rowCellPaddingClass}
                >
                  {opp.amount}
                </ColCell>
              )
              const closeCell = (
                <ColCell
                  widthClass="w-[90px] flex-none"
                  tooltip={opp.closeDate}
                  paddingClass={rowCellPaddingClass}
                >
                  {opp.closeDate}
                </ColCell>
              )

              /*
                Single-button row that fires `onSelectOpportunity`
                on any click.
              */
              return (
                <button
                  key={opp.id}
                  type="button"
                  role="row"
                  aria-rowindex={idx + 2}
                  onClick={() => onSelectOpportunity?.(opp)}
                  tabIndex={onSelectOpportunity ? 0 : -1}
                  className={`group/row flex w-full items-stretch text-left transition-colors ${
                    onSelectOpportunity
                      ? 'cursor-pointer hover:bg-[#f5f5ff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teams-brand'
                      : 'cursor-default'
                  } ${idx > 0 ? rowDividerClass : ''}`}
                  aria-label={
                    onSelectOpportunity ? `Open Opportunity details for ${opp.name}` : undefined
                  }
                >
                  {nameCell}
                  {accountCell}
                  {stageCell}
                  {amountCell}
                  {closeCell}
                </button>
              )
            })
          )}
        </div>
      </div>

      {/* ── Pagination — only shown when filtered rows exceed one page ── */}
      {/*
        No top border between the last row and the pagination band —
        the gray-fill Salesforce footer below is the only divider
        line; keeping the table edge open lets the page selector
        read as part of the same scrollable surface rather than a
        separate toolbar.
      */}
      {totalPages > 1 ? (
        <div className="flex items-center justify-center gap-4 py-3">
          {/*
            Pagination chevrons render as plain glyphs (no rounded
            button background) so the band reads as a single line
            of "<  Page X/Y  >" — matches the Salesforce
            Agentic-Apps record-list reference (`Screenshot_2026-
            06-02_at_5.15.26_PM`).  Disabled state dims the glyph;
            hover bumps it to the primary text color without any
            chip-like surface.
          */}
          <button
            type="button"
            aria-label="Previous page"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="grid size-5 place-items-center text-teams-text-secondary transition-colors hover:text-teams-text-primary disabled:cursor-default disabled:opacity-30 disabled:hover:text-teams-text-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
          >
            <ChevronLeftIcon />
          </button>
          <span className="text-[13px] leading-5 text-teams-text-secondary tabular-nums">
            Page {page}/{totalPages}
          </span>
          <button
            type="button"
            aria-label="Next page"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="grid size-5 place-items-center text-teams-text-secondary transition-colors hover:text-teams-text-primary disabled:cursor-default disabled:opacity-30 disabled:hover:text-teams-text-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
          >
            <ChevronRightIcon />
          </button>
        </div>
      ) : null}

      {/* ── Footer ── */}
      <div className={footerClass}>
        <p className={footerTextClass}>
          Data provided by <span className={footerEmphasisClass}>Salesforce</span>
        </p>
      </div>

      {/*
       * ── Filter modal ──
       * Overlay fills the article (which is `overflow-hidden`) and
       * positions the dialog top-center with `pt-12 pb-3 px-3` so
       * the dialog never touches the card edges. The dialog uses
       *   `flex max-h-full flex-col`
       * so its max height is the overlay's available area — header
       * and footer (`shrink-0`) stay pinned and the form body
       * (`flex-1 overflow-y-auto`) scrolls when the card isn't
       * tall enough to render the full modal. This guarantees the
       * "Apply Filters" footer can never be clipped by the card.
       */}
      {filterOpen ? (
        <div
          className="absolute inset-0 z-20 flex items-start justify-center px-3 pb-3 pt-12"
          role="dialog"
          aria-modal="true"
          aria-label="Filter opportunities"
        >
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setFilterOpen(false)}
            className="absolute inset-0 cursor-default bg-black/10"
          />

          <div className="relative z-10 flex max-h-full w-[88%] max-w-[420px] flex-col overflow-hidden rounded-lg border border-[#e0e0e0] bg-white shadow-[0_8px_24px_rgb(0_0_0/0.18)]">
            <header className="flex shrink-0 items-center justify-between border-b border-[#e8e8e8] px-5 py-3.5">
              <span className="text-[15px] font-bold text-teams-text-primary">Filters</span>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setFilterOpen(false)}
                className="grid size-7 place-items-center rounded text-teams-text-secondary hover:bg-black/[0.05]"
              >
                <CloseIcon />
              </button>
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto">
              <div className="flex flex-col gap-4 px-5 py-5">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[13px] font-semibold text-teams-text-primary">Opportunity Name</span>
                  <input
                    type="text"
                    placeholder="Search opportunities…"
                    value={pendingFilter.name}
                    onChange={(e) =>
                      setPendingFilter((prev) => ({ ...prev, name: e.target.value }))
                    }
                    className="h-9 w-full rounded-md border border-[#d1d1d1] px-3 text-[13px] text-teams-text-primary placeholder:text-teams-text-secondary focus:border-teams-brand focus:outline-none focus:ring-2 focus:ring-teams-brand/20"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[13px] font-semibold text-teams-text-primary">Stage</span>
                  <div className="relative">
                    <select
                      value={pendingFilter.stage}
                      onChange={(e) =>
                        setPendingFilter((prev) => ({
                          ...prev,
                          stage: e.target.value as FilterState['stage'],
                        }))
                      }
                      className="h-9 w-full appearance-none rounded-md border border-[#d1d1d1] bg-white pl-3 pr-8 text-[13px] text-teams-text-primary focus:border-teams-brand focus:outline-none focus:ring-2 focus:ring-teams-brand/20"
                    >
                      {STAGE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt === 'All' ? 'All Stages' : opt}
                        </option>
                      ))}
                    </select>
                    <span className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-teams-text-secondary">
                      <ChevronDownIcon />
                    </span>
                  </div>
                </label>
              </div>
            </div>

            <footer className="flex shrink-0 justify-end gap-2 border-t border-[#e8e8e8] bg-[#fafafa] px-5 py-3">
              <button
                type="button"
                onClick={clearFilter}
                className="h-8 rounded-md border border-[#d1d1d1] bg-white px-4 text-[13px] font-medium text-teams-text-primary hover:bg-black/[0.04] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
              >
                Clear Filters
              </button>
              <button
                type="button"
                onClick={applyFilter}
                className="h-8 rounded-md bg-teams-brand px-4 text-[13px] font-semibold text-white hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
              >
                Apply Filters
              </button>
            </footer>
          </div>
        </div>
      ) : null}
    </article>
  )
}

/* -------------------------------------------------------------------------- */
/* Sub-components                                                              */
/* -------------------------------------------------------------------------- */

function SortableColHeader({
  label,
  widthClass,
  sort,
  onClick,
}: {
  label: string
  widthClass: string
  sort: ColumnSort
  onClick: () => void
}) {
  /*
   * Same convention as {@link ColHeader} — the sortable variant
   * also stays left-aligned even on numeric columns.  The Amount
   * column's *cells* still right-align via `<ColCell alignRight>`
   * so digits stack, but the "AMOUNT" label sits at the left edge
   * of its column so the header row scans uniformly.
   */
  const ariaSort: 'descending' | 'ascending' | 'none' =
    sort === 'desc' ? 'descending' : sort === 'asc' ? 'ascending' : 'none'
  /*
   * Column labels are rendered brand-purple Inter Semi-Bold 12px
   * Title Case across every chrome variant — matches the
   * reference screenshots the team prefers (sort glyph stays
   * hidden until a column is actively sorted so the row reads
   * cleanly until the user opts into sorting).  The `compactHeader`
   * prop no longer differentiates the label color or case; both
   * paths share this treatment.
   */
  return (
    <div
      role="columnheader"
      aria-sort={ariaSort}
      className={`flex min-w-0 items-center px-1 py-1 ${widthClass}`}
    >
      <button
        type="button"
        onClick={onClick}
        aria-label={
          sort === 'desc'
            ? `${label} — sorted high to low. Click to sort low to high.`
            : sort === 'asc'
              ? `${label} — sorted low to high. Click to clear sort.`
              : `${label} — click to sort high to low.`
        }
        className="group/sort flex w-full items-center gap-1.5 rounded px-3 py-2 text-[13px] font-semibold leading-5 text-teams-brand transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
      >
        <span className="truncate">{label}</span>
        {sort === 'none' ? null : <SortIcon sort={sort} />}
      </button>
    </div>
  )
}

/**
 * Sort-direction glyph rendered next to a column label when the
 * user has explicitly cycled into a sort.  The caller
 * (`SortableColHeader`) only mounts this when `sort !== 'none'`,
 * so the idle state shows no glyph at all — keeps the header row
 * clean until the user opts into sorting.
 *
 * Rendered in Salesforce link-blue (`#1b96ff`) at 16px so the
 * sort indicator reads as a distinct accent against the
 * brand-purple column label (matches the Salesforce
 * Agentic-Apps record-list reference where the active-sort
 * arrow sits in cyan/blue rather than inheriting the label
 * color).
 */
function SortIcon({ sort }: { sort: Exclude<ColumnSort, 'none'> }) {
  /*
   * Canonical Salesforce line-plus-arrowhead sort glyph in
   * `#1b96ff` cyan-blue.
   */
  if (sort === 'desc') {
    return (
      <svg viewBox="0 0 16 16" className="size-4 text-[#1b96ff]" fill="none" aria-hidden>
        <path d="M8 3.5v9M5 10l3 3 3-3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 16 16" className="size-4 text-[#1b96ff]" fill="none" aria-hidden>
      <path d="M8 12.5v-9M5 6l3-3 3 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ColCell({
  children,
  widthClass,
  alignRight,
  tooltip,
  paddingClass = 'py-2.5',
}: {
  children: React.ReactNode
  widthClass: string
  alignRight?: boolean
  /**
   * Hover tooltip text — when provided, the cell renders its
   * content inside a {@link CellTooltip} so the full value
   * surfaces on hover (with a 200ms delay) whenever the inner
   * span gets ellipsized.  Pass the canonical source string
   * (e.g. `opp.accountName`) rather than the rendered React
   * `children` so the tooltip stays in sync regardless of any
   * future cell-level formatting.
   */
  tooltip?: string
  /**
   * Per-cell vertical padding class.  Defaults to `py-2.5` (40px
   * rows, GA canonical SLDS chrome); the MVP chrome path passes
   * `py-3` to bump row height for the Salesforce Agentic-Apps
   * record-list proportions.
   */
  paddingClass?: string
}) {
  /*
   * Numeric cells: combine `justify-end` (flex container pushes
   * the span to the right edge) with `text-right` (text-align
   * cascades through to the span's content) AND `flex-1` on the
   * span itself so the span fills the full cell width — without
   * `flex-1` the span shrinks to its content width, and the
   * parent button's inherited `text-align: left` floats the
   * visible characters to the LEFT inside that shrunken span,
   * defeating `justify-end`.  `tabular-nums` keeps digit widths
   * consistent so dollar amounts visually stack at the decimal.
   */
  const inner = (
    <span
      className={`min-w-0 truncate ${alignRight ? 'flex-1 text-right' : ''}`}
    >
      {children}
    </span>
  )
  return (
    <div
      role="cell"
      className={`flex min-w-0 items-center px-4 ${paddingClass} font-normal text-teams-text-primary ${
        alignRight ? 'justify-end text-right tabular-nums' : ''
      } ${widthClass}`}
    >
      {tooltip ? (
        <CellTooltip
          text={tooltip}
          className={`flex min-w-0 ${alignRight ? 'flex-1 justify-end' : ''}`}
        >
          {inner}
        </CellTooltip>
      ) : (
        inner
      )}
    </div>
  )
}

/*
 * Salesforce stage labels are kept canonical in the data
 * (matches what the platform stores) but a few render with a
 * short alias in chrome where the pill needs to fit a narrow
 * column.  Add new entries here when the listview chrome shrinks
 * past a stage's natural width.
 */
const STAGE_DISPLAY_LABEL: Partial<Record<SalesforceOpportunityStage, string>> = {
  'Value Proposition': 'Value Prop',
}

function StagePill({ stage }: { stage: SalesforceOpportunityStage }) {
  const cls = stageClasses(stage)
  const label = STAGE_DISPLAY_LABEL[stage] ?? stage
  return (
    <span
      className={`inline-flex max-w-full items-center whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-semibold leading-[16px] ${cls}`}
    >
      {label}
    </span>
  )
}

function stageClasses(stage: SalesforceOpportunityStage): string {
  switch (stage) {
    case 'Closed Won':
      return 'bg-[#dff6dd] text-[#0e6027]'
    case 'Closed Lost':
      return 'bg-[#fde7e9] text-[#a4262c]'
    case 'Negotiation':
      return 'bg-[#fff4ce] text-[#7a4f00]'
    case 'Prospecting':
    case 'Qualification':
    case 'Needs Analysis':
    case 'Value Proposition':
    case 'Proposal':
      return 'bg-teams-brand-tint text-teams-brand'
  }
}

/* -------------------------------------------------------------------------- */
/* Inline SVG icons                                                            */
/* -------------------------------------------------------------------------- */

function FunnelIcon() {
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

function CloseIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5" fill="none" aria-hidden>
      <path
        d="m2 2 12 12M14 2 2 14"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

function ChevronDownIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5" fill="none" aria-hidden>
      <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ChevronLeftIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5" fill="none" aria-hidden>
      <path d="m10 4-4 4 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ChevronRightIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5" fill="none" aria-hidden>
      <path d="m6 4 4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}


