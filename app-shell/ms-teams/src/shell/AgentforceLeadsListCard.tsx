import { useState } from 'react'
import { Add16Regular, Link16Regular, Share16Regular } from '@fluentui/react-icons'
import leadIconUrl from '../assets/salesforce/lead.png'
import type { SalesListLead, SalesListLeadStatus } from './salesforceSalesData'
import { CellTooltip } from './listviewCellTooltip'
import { RefreshIconButton } from './SalesforceLeadUnfurlCard'

/**
 * Agentforce "Top N Leads" adaptive card — redesigned to match the
 * Accounts-list card chrome: blue circle icon, "Last Updated on …"
 * subtitle, filter funnel, blue-link name cells, pagination, and a
 * "Data provided by Salesforce" footer.
 */

type FilterState = {
  name: string
  status: SalesListLeadStatus | 'All'
}

type Props = {
  leads: SalesListLead[]
  title?: string
  subtitle?: string
  onSelectLead?: (lead: SalesListLead) => void
  attributionUpdatedAt?: string
  /**
   * Optional handler for the overflow menu's `Add Lead` item. When
   * provided, the menu calls back to the parent so the shared
   * New Record modal can open with `Lead` pre-selected. Falls back
   * to a console-log no-op when omitted.
   */
  onAddLead?: () => void
}

const ROWS_PER_PAGE = 5

/** Salesforce Leads list URL — used by Copy link / Share in the overflow menu. */
const LEADS_LIST_URL = 'https://my.salesforce.com/lightning/o/Lead/list'

export function AgentforceLeadsListCard({
  leads,
  title,
  onSelectLead,
  attributionUpdatedAt,
  onAddLead,
}: Props) {
  const [filterOpen, setFilterOpen] = useState(false)
  const [moreMenuOpen, setMoreMenuOpen] = useState(false)
  const [pendingFilter, setPendingFilter] = useState<FilterState>({ name: '', status: 'All' })
  const [activeFilter, setActiveFilter] = useState<FilterState>({ name: '', status: 'All' })
  const [page, setPage] = useState(1)

  const resolvedTitle = title ?? `Leads (${leads.length})`

  const filtered = leads.filter((lead) => {
    if (
      activeFilter.name &&
      !lead.name.toLowerCase().includes(activeFilter.name.toLowerCase())
    )
      return false
    if (activeFilter.status !== 'All' && lead.status !== activeFilter.status) return false
    return true
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / ROWS_PER_PAGE))
  const paginated = filtered.slice((page - 1) * ROWS_PER_PAGE, page * ROWS_PER_PAGE)

  function applyFilter() {
    setActiveFilter(pendingFilter)
    setPage(1)
    setFilterOpen(false)
  }

  function clearFilter() {
    const reset: FilterState = { name: '', status: 'All' }
    setPendingFilter(reset)
    setActiveFilter(reset)
    setPage(1)
    setFilterOpen(false)
  }

  const hasActiveFilter =
    activeFilter.name !== '' || activeFilter.status !== 'All'

  /*
   * Overflow-menu actions — prototype-level no-ops with a brief
   * console log so demo audiences can confirm wiring without us
   * shipping real navigation / native share APIs that would feel
   * out-of-place inside the prototype shell.
   */
  function handleAddLead() {
    setMoreMenuOpen(false)
    if (onAddLead) {
      onAddLead()
      return
    }
    // eslint-disable-next-line no-console
    console.log('Agentforce: Add Lead clicked')
  }
  function handleCopyLink() {
    setMoreMenuOpen(false)
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(LEADS_LIST_URL)
    }
  }
  function handleShare() {
    setMoreMenuOpen(false)
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      void navigator.share({ title: 'Leads list', url: LEADS_LIST_URL }).catch(() => {})
    }
  }

  return (
    <article
      className="relative w-full max-w-[640px] overflow-hidden rounded-xl border border-[#e0e0e0] bg-white text-teams-text-primary shadow-[0_2px_8px_rgb(0_0_0/0.08)]"
      aria-label={`${resolvedTitle} adaptive card`}
    >
      {/* ── Header ── */}
      <header className="flex items-center gap-3 px-5 py-4">
        <img
          src={leadIconUrl}
          alt=""
          aria-hidden
          draggable={false}
          className="size-9 shrink-0 select-none"
        />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[15px] font-bold leading-5 text-teams-text-primary">
            {resolvedTitle}
          </h3>
          {attributionUpdatedAt ? (
            /*
              Subtitle pairs the existing "Last Updated on <time>"
              freshness text with the canonical
              {@link RefreshIconButton} trailing affordance — same
              icon-button that lives in the record-card +
              right-rail-panel footer so the two surfaces feel
              like one chrome family.  The button sits flush to
              the timestamp with a 2px gap; truncation is
              suppressed (`whitespace-nowrap` on the timestamp
              span) because the subtitle is a single short line
              and clipping the time half mid-glyph would read
              worse than a bit of overflow.
            */
            <div className="flex min-w-0 items-center gap-0.5 text-[12px] leading-4 text-teams-text-secondary">
              <span className="min-w-0 truncate">
                Last Updated on {attributionUpdatedAt}
              </span>
              <RefreshIconButton recordTypeLabel="Leads" />
            </div>
          ) : null}
        </div>
        {/* Filter icon button */}
        <button
          type="button"
          aria-label="Filter leads"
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
        {/*
         * Overflow `…` menu — Add Lead / Copy link / Share. The
         * trigger lives in the same header row as the filter funnel
         * and uses an absolute backdrop+dropdown (same vocabulary
         * as the filter modal) so dismiss-on-click-outside doesn't
         * need an extra useEffect listener.
         */}
        <div className="relative shrink-0">
          <button
            type="button"
            aria-label="More actions on leads list"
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
        </div>
      </header>

      {/* ── Table ──
        Header strip lives directly under the card header with no
        divider line in between — the column-header row's own
        `border-b border-[#e0e0e0]` is the only horizontal rule
        we need between the title chrome and the rows below.
        (Earlier iterations sandwiched the column-header row
        between two `#e0e0e0` lines; trimming the top divider
        gives the same single hairline the Opportunities listview
        already lands on.)
      */}
      <div
        role="table"
        aria-label="Leads"
        className="text-[13px] leading-5 text-teams-text-primary"
      >
        {/*
          Column-header row — chrome aligned with the
          {@link AgentforceOpportunitiesListCard} compact-header
          variant (Jun 13 design feedback that the two adaptive
          list-view cards should read as one chrome family). No
          gray fill, single bottom border at `#e0e0e0`, so the
          header reads as part of the same scrollable surface as
          the rows beneath it.  Inner `ColHeader` cells now wear
          the brand-purple Inter-Semi-Bold 13px Title-Case
          treatment (sortable-look without the sort interaction)
          rather than the legacy uppercase 11px gray label.
        */}
        <div
          role="row"
          className="flex items-stretch border-b border-[#e0e0e0]"
        >
          <ColHeader label="Name" widthClass="flex-[2]" />
          <ColHeader label="Title" widthClass="flex-[1.5]" />
          <ColHeader label="Company" widthClass="flex-[1.2]" />
          <ColHeader label="Status" widthClass="w-[110px] flex-none" />
        </div>

        {/*
         * Body wrapper reserves the height of a full 5-row page
         * (5 × 40px row + 4 × 1px row divider = 204px) so the card
         * footprint stays constant when the active filter narrows
         * results below ROWS_PER_PAGE. This also guarantees the
         * filter modal — which is absolutely positioned over the
         * card — always has the same envelope to dock against.
         */}
        <div className="flex min-h-[204px] flex-col">
          {paginated.length === 0 ? (
            <p className="my-auto px-4 py-6 text-center text-[12px] text-teams-text-secondary">
              No leads match the current filters.
            </p>
          ) : (
            paginated.map((lead, idx) => (
              <button
                key={lead.id}
                type="button"
                role="row"
                aria-rowindex={idx + 2}
                onClick={() => onSelectLead?.(lead)}
                className={`group/row flex w-full items-stretch text-left transition-colors hover:bg-[#f5f5ff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teams-brand ${
                  idx > 0 ? 'border-t border-[#ececec]' : ''
                }`}
                aria-label={`Open Lead details for ${lead.name}`}
              >
                {/* Name — styled as a blue link */}
                <div
                  role="cell"
                  className="flex min-w-0 flex-[2] items-center px-4 py-2.5"
                >
                  <CellTooltip text={lead.name} className="flex min-w-0">
                    <span className="min-w-0 truncate font-medium text-teams-brand underline decoration-teams-brand/40 underline-offset-2 group-hover/row:decoration-teams-brand/80">
                      {lead.name}
                    </span>
                  </CellTooltip>
                </div>
                <ColCell widthClass="flex-[1.5]" tooltip={lead.title}>
                  {lead.title}
                </ColCell>
                <ColCell widthClass="flex-[1.2]" tooltip={lead.company}>
                  {lead.company}
                </ColCell>
                <div
                  role="cell"
                  className="flex w-[110px] flex-none items-center px-4 py-2.5"
                >
                  <CellTooltip text={lead.status} className="inline-flex min-w-0">
                    <StatusPill status={lead.status} />
                  </CellTooltip>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* ── Pagination — only shown when filtered rows exceed one page ── */}
      {totalPages > 1 ? (
        <div className="flex items-center justify-center gap-3 border-t border-[#e8e8e8] py-2.5">
          <button
            type="button"
            aria-label="Previous page"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="grid size-6 place-items-center rounded text-teams-text-secondary transition-colors hover:bg-black/[0.05] disabled:opacity-30"
          >
            <ChevronLeftIcon />
          </button>
          <span className="text-[12px] text-teams-text-secondary">
            Page {page}/{totalPages}
          </span>
          <button
            type="button"
            aria-label="Next page"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="grid size-6 place-items-center rounded text-teams-text-secondary transition-colors hover:bg-black/[0.05] disabled:opacity-30"
          >
            <ChevronRightIcon />
          </button>
        </div>
      ) : null}

      {/* ── Footer ──
        Matches the {@link AgentforceOpportunitiesListCard}
        compact-header chrome (gray `#fafafa` band, lighter
        `#e0e0e0` top border, tighter `px-4 py-2.5`) so the two
        adaptive list-view cards share one attribution-row
        treatment.  No "Last Updated" chip in the footer here —
        the listview surfaces keep that signal in the card
        subtitle ("Last Updated on …") because the column-header
        row + scrollable body already monopolize the right side
        of the card with sort glyphs / pagination affordances.
      */}
      <div className="border-t border-[#e0e0e0] bg-[#fafafa] px-4 py-2.5">
        <p className="text-[12px] leading-[18px] text-[#616161]">
          Data provided by <span className="font-semibold text-[#424242]">Salesforce</span>
        </p>
      </div>

      {/*
       * ── Overflow `…` menu ──
       * Rendered at the article scope so the popover anchors to
       * the card's top-right (right=12px, top=52px lines up with
       * the trigger which sits inside the header at right=20px,
       * top=16px on the 8px-grid). A full-card transparent
       * backdrop catches outside clicks to dismiss.
       */}
      {moreMenuOpen ? (
        <>
          <button
            type="button"
            aria-label="Dismiss menu"
            onClick={() => setMoreMenuOpen(false)}
            className="absolute inset-0 z-30 cursor-default bg-transparent"
          />
          <div
            role="menu"
            aria-label="Leads list more actions"
            className="absolute right-3 top-[52px] z-40 w-[200px] overflow-hidden rounded-md border border-[#e0e0e0] bg-white py-1 shadow-[0_8px_24px_rgb(0_0_0/0.18)]"
          >
            <MoreMenuItem icon={<Add16Regular />} label="Add Lead" onClick={handleAddLead} />
            <MoreMenuItem icon={<Link16Regular />} label="Copy link" onClick={handleCopyLink} />
            <MoreMenuItem icon={<Share16Regular />} label="Share" onClick={handleShare} />
          </div>
        </>
      ) : null}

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
          aria-label="Filter leads"
        >
          {/* Backdrop — semi-transparent gray; click to dismiss without applying */}
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setFilterOpen(false)}
            className="absolute inset-0 cursor-default bg-black/10"
          />

          {/* Dialog */}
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
                {/* Name search */}
                <label className="flex flex-col gap-1.5">
                  <span className="text-[13px] font-semibold text-teams-text-primary">Lead Name</span>
                  <input
                    type="text"
                    placeholder="Search leads…"
                    value={pendingFilter.name}
                    onChange={(e) =>
                      setPendingFilter((prev) => ({ ...prev, name: e.target.value }))
                    }
                    className="h-9 w-full rounded-md border border-[#d1d1d1] px-3 text-[13px] text-teams-text-primary placeholder:text-teams-text-secondary focus:border-teams-brand focus:outline-none focus:ring-2 focus:ring-teams-brand/20"
                  />
                </label>

                {/* Status select */}
                <label className="flex flex-col gap-1.5">
                  <span className="text-[13px] font-semibold text-teams-text-primary">Status</span>
                  <div className="relative">
                    <select
                      value={pendingFilter.status}
                      onChange={(e) =>
                        setPendingFilter((prev) => ({
                          ...prev,
                          status: e.target.value as FilterState['status'],
                        }))
                      }
                      className="h-9 w-full appearance-none rounded-md border border-[#d1d1d1] bg-white pl-3 pr-8 text-[13px] text-teams-text-primary focus:border-teams-brand focus:outline-none focus:ring-2 focus:ring-teams-brand/20"
                    >
                      <option value="All">All Statuses</option>
                      <option value="Open">Open</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Qualified">Qualified</option>
                      <option value="Unqualified">Unqualified</option>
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

/**
 * Column-header cell — flattened to mirror the body cell padding
 * (`px-4 py-2.5`) so the column label visually left-aligns with
 * the value text directly below it.  Earlier iterations nested an
 * inner `<span>` chip with `px-3` padding inside an outer `px-1`
 * container; while the math worked out to the same 16 px label
 * indent, the visible chip rounded-corners (especially on hover
 * states once we wire sortable headers) read as offset from the
 * cell content.  This simpler structure removes any ambiguity —
 * the header `<div>` carries the same `px-4` left padding as the
 * `<ColCell>` divs below, so the label `T` of "Title" sits at
 * exactly the same x-position as the first glyph of every value
 * in the column.  If we ever wire column sorting onto Leads we
 * can swap to a button shell that keeps this same `px-4` outer
 * padding (see {@link AgentforceOpportunitiesListCard.SortableColHeader}
 * for the sortable pattern — its inner button stays brand-purple
 * Inter-Semi-Bold 13 px Title Case so labels render identically).
 */
function ColHeader({ label, widthClass }: { label: string; widthClass: string }) {
  return (
    <div
      role="columnheader"
      className={`flex min-w-0 items-center px-4 py-2.5 text-[13px] font-semibold leading-5 text-teams-brand ${widthClass}`}
    >
      <span className="truncate">{label}</span>
    </div>
  )
}

function ColCell({
  children,
  widthClass,
  tooltip,
}: {
  children: React.ReactNode
  widthClass: string
  /**
   * Hover tooltip text — when provided, the cell renders its
   * content inside a {@link CellTooltip} so the full value
   * surfaces on hover whenever the inner span gets ellipsized.
   * Pass the canonical source string (e.g. `lead.company`)
   * rather than the rendered React `children` so the tooltip
   * stays in sync regardless of cell formatting.
   */
  tooltip?: string
}) {
  const inner = <span className="min-w-0 truncate">{children}</span>
  return (
    <div
      role="cell"
      className={`flex min-w-0 items-center px-4 py-2.5 font-normal text-teams-text-primary ${widthClass}`}
    >
      {tooltip ? (
        <CellTooltip text={tooltip} className="flex min-w-0">
          {inner}
        </CellTooltip>
      ) : (
        inner
      )}
    </div>
  )
}

function StatusPill({ status }: { status: SalesListLeadStatus }) {
  const cls = statusClasses(status)
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold leading-[16px] ${cls}`}
    >
      {status}
    </span>
  )
}

function statusClasses(status: SalesListLeadStatus): string {
  switch (status) {
    case 'Open':
      return 'bg-teams-brand-tint text-teams-brand'
    case 'Contacted':
      return 'bg-[#fff4ce] text-[#7a4f00]'
    case 'Qualified':
      return 'bg-[#dff6dd] text-[#0e6027]'
    case 'Unqualified':
      return 'bg-[#fde7e9] text-[#a4262c]'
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
 * `HeaderMoreMenu` so the two flavors of overflow menu in the app
 * read with the same visual rhythm.
 */
function MoreMenuItem({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode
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
