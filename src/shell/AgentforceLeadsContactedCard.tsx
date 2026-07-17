import { useState } from 'react'
import { Link16Regular, Share16Regular } from '@fluentui/react-icons'
import leadIconUrl from '../assets/salesforce/lead.png'
import type { SalesforceLeadCard } from './chatTypes'
import { CellTooltip } from './listviewCellTooltip'
import { RefreshIconButton } from './SalesforceLeadUnfurlCard'

/**
 * Agentforce "Top N Leads — Agent Contacted" adaptive card.
 *
 * Chrome mirrors {@link AgentforceLeadsListCard} pixel-for-pixel
 * so the two leads list-views in the same chat read as one
 * consistent design system:
 *
 *   - `rounded-xl` outer frame, `border-[#e0e0e0]`, and
 *     `shadow-[0_2px_8px_rgb(0_0_0/0.08)]` envelope.
 *   - Lead-icon glyph + bold 15px title + "Last Updated on …"
 *     attribution subtitle in the header.
 *   - Overflow `…` menu (Copy link / Share) tucked into the
 *     header right; absolutely-positioned popover anchored to the
 *     card's top-right corner.
 *   - Table column headers rendered as 11px uppercase
 *     `tracking-wide` `teams-text-secondary` labels on a
 *     `bg-[#f9f9f9]` strip.
 *   - Name cell renders as a blue link (`text-teams-brand`
 *     underlined) wrapped in a `CellTooltip` so the full name
 *     surfaces on hover when ellipsized.
 *   - "Data provided by Salesforce" footer.
 *
 * Differences vs. the canonical leads card:
 *
 *   - Static 5-row hardcoded roster (Nova Eve, Callan Bryan,
 *     Madison Chu, Ethan Weinburger, Stephanie Beever) — the
 *     demo's "contact stage" leads after Agentforce has reached
 *     out.
 *   - Status column shows a single brand-tint "Agent Contacted"
 *     pill on every row so the table reads as a fresh
 *     Agentforce-driven action set.
 *   - No filter funnel or pagination — the dataset is fixed at 5
 *     rows so neither affordance has a job to do.
 */

type ContactedLead = {
  id: string
  name: string
  title: string
  company: string
  panel: SalesforceLeadCard
}

const CONTACTED_LEADS: ContactedLead[] = [
  {
    id: 'cl-1',
    name: 'Nova Eve',
    title: 'Senior VP of Operations',
    company: 'Astro Radio',
    panel: {
      id: 'cl-1',
      name: 'Nova Eve',
      firstName: 'Nova',
      lastName: 'Eve',
      company: 'Astro Radio',
      title: 'Senior VP of Operations',
      status: 'Working',
      rating: 'Hot',
      source: 'Conference',
      email: 'neve@astroradio.com',
      phone: '(415) 555-0141',
      website: 'astroradio.com',
      industry: 'Media',
      owner: 'Geeta Joshi',
      ownerIsCurrentUser: true,
      employees: 620,
      decisionMaker: true,
      decisionMakerScore: 9,
      hasBudget: true,
      hasBudgetScore: 8,
      decisionTimeframe: '1-3 Months',
      decisionTimeframeScore: 9,
      accountEngagementScore: 480,
      accountEngagementGrade: 'A',
      totalLeadScore: 90,
      city: 'San Francisco',
      stateProvince: 'CA',
      country: 'US',
      createdAt: 'May 12, 2026',
      url: 'https://salesforce.com/lead/cl-1',
    },
  },
  {
    id: 'cl-2',
    name: 'Callan Bryan',
    title: 'VP of Operations',
    company: 'BluePeak',
    panel: {
      id: 'cl-2',
      name: 'Callan Bryan',
      firstName: 'Callan',
      lastName: 'Bryan',
      company: 'BluePeak',
      title: 'VP of Operations',
      status: 'Working',
      rating: 'Warm',
      source: 'Web — Demo Request',
      email: 'cbryan@bluepeak.com',
      phone: '(617) 555-0228',
      website: 'bluepeak.com',
      industry: 'Tech',
      owner: 'Geeta Joshi',
      ownerIsCurrentUser: true,
      employees: 380,
      decisionMaker: true,
      decisionMakerScore: 8,
      hasBudget: true,
      hasBudgetScore: 7,
      decisionTimeframe: '3-6 Months',
      decisionTimeframeScore: 7,
      accountEngagementScore: 310,
      accountEngagementGrade: 'B+',
      totalLeadScore: 82,
      city: 'Boston',
      stateProvince: 'MA',
      country: 'US',
      createdAt: 'May 13, 2026',
      url: 'https://salesforce.com/lead/cl-2',
    },
  },
  {
    id: 'cl-3',
    name: 'Madison Chu',
    title: 'Director of Operations',
    company: 'Everline S.',
    panel: {
      id: 'cl-3',
      name: 'Madison Chu',
      firstName: 'Madison',
      lastName: 'Chu',
      company: 'Everline S.',
      title: 'Director of Operations',
      status: 'Working',
      rating: 'Warm',
      source: 'Partner Referral',
      email: 'mchu@everline.com',
      phone: '(312) 555-0379',
      website: 'everline.com',
      industry: 'Consulting',
      owner: 'Geeta Joshi',
      ownerIsCurrentUser: true,
      employees: 210,
      decisionMaker: false,
      decisionMakerScore: 6,
      hasBudget: true,
      hasBudgetScore: 7,
      decisionTimeframe: '3-6 Months',
      decisionTimeframeScore: 6,
      accountEngagementScore: 240,
      accountEngagementGrade: 'B',
      totalLeadScore: 74,
      city: 'Chicago',
      stateProvince: 'IL',
      country: 'US',
      createdAt: 'May 13, 2026',
      url: 'https://salesforce.com/lead/cl-3',
    },
  },
  {
    id: 'cl-4',
    name: 'Ethan Weinburger',
    title: 'Director of Operations',
    company: 'Solaris',
    panel: {
      id: 'cl-4',
      name: 'Ethan Weinburger',
      firstName: 'Ethan',
      lastName: 'Weinburger',
      company: 'Solaris',
      title: 'Director of Operations',
      status: 'Working',
      rating: 'Hot',
      source: 'Trade Show',
      email: 'eweinburger@solaris.com',
      phone: '(206) 555-0512',
      website: 'solaris.com',
      industry: 'Energy',
      owner: 'Geeta Joshi',
      ownerIsCurrentUser: true,
      employees: 1400,
      decisionMaker: true,
      decisionMakerScore: 8,
      hasBudget: true,
      hasBudgetScore: 8,
      decisionTimeframe: '1-3 Months',
      decisionTimeframeScore: 8,
      accountEngagementScore: 355,
      accountEngagementGrade: 'A-',
      totalLeadScore: 86,
      city: 'Seattle',
      stateProvince: 'WA',
      country: 'US',
      createdAt: 'May 14, 2026',
      url: 'https://salesforce.com/lead/cl-4',
    },
  },
  {
    id: 'cl-5',
    name: 'Stephanie Beever',
    title: 'Senior VP of Operations',
    company: 'Ventura',
    panel: {
      id: 'cl-5',
      name: 'Stephanie Beever',
      firstName: 'Stephanie',
      lastName: 'Beever',
      company: 'Ventura',
      title: 'Senior VP of Operations',
      status: 'Working',
      rating: 'Hot',
      source: 'LinkedIn — Outbound',
      email: 'sbeever@ventura.com',
      phone: '(212) 555-0683',
      website: 'ventura.com',
      industry: 'Finance',
      owner: 'Geeta Joshi',
      ownerIsCurrentUser: true,
      employees: 950,
      decisionMaker: true,
      decisionMakerScore: 9,
      hasBudget: true,
      hasBudgetScore: 9,
      decisionTimeframe: '1-3 Months',
      decisionTimeframeScore: 9,
      accountEngagementScore: 420,
      accountEngagementGrade: 'A',
      totalLeadScore: 91,
      city: 'New York',
      stateProvince: 'NY',
      country: 'US',
      createdAt: 'May 14, 2026',
      url: 'https://salesforce.com/lead/cl-5',
    },
  },
]

const LEAD_LIST_OVERVIEW_URL = 'https://salesforce.com/lightning/o/Lead/list'

type Props = {
  /** Override the default 5-row demo list. */
  leads?: ContactedLead[]
  title?: string
  onSelectLead?: (lead: ContactedLead) => void
  /**
   * When set, renders a "Last Updated on …" attribution under the
   * header title.  Pass the chat message's sent-time string (e.g.
   * "9:05 AM").
   */
  attributionUpdatedAt?: string
}

export function AgentforceLeadsContactedCard({
  leads = CONTACTED_LEADS,
  title,
  onSelectLead,
  attributionUpdatedAt,
}: Props) {
  const [moreMenuOpen, setMoreMenuOpen] = useState(false)
  const resolvedTitle = title ?? `Top ${leads.length} Lead${leads.length === 1 ? '' : 's'}`

  function handleCopyLink() {
    setMoreMenuOpen(false)
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(LEAD_LIST_OVERVIEW_URL)
    }
  }
  function handleShare() {
    setMoreMenuOpen(false)
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      void navigator
        .share({ title: resolvedTitle, url: LEAD_LIST_OVERVIEW_URL })
        .catch(() => {})
    }
  }

  return (
    <article
      className="relative w-full max-w-[640px] overflow-hidden rounded-xl border border-[#e0e0e0] bg-white text-teams-text-primary shadow-[0_2px_8px_rgb(0_0_0/0.08)]"
      aria-label={`${resolvedTitle} adaptive card (agent contacted)`}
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
              Subtitle pairs the "Last Updated on <time>"
              freshness text with the canonical
              {@link RefreshIconButton} affordance.  See
              {@link AgentforceLeadsListCard} for the same
              treatment + rationale.
            */
            <div className="flex min-w-0 items-center gap-0.5 text-[12px] leading-4 text-teams-text-secondary">
              <span className="min-w-0 truncate">
                Last Updated on {attributionUpdatedAt}
              </span>
              <RefreshIconButton recordTypeLabel="Leads Contacted" />
            </div>
          ) : null}
        </div>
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
        No divider line between the card header chrome and the
        column-header row — the column-header strip's own
        `border-b border-[#e0e0e0]` is the single horizontal
        rule we keep.  Matches the sibling
        {@link AgentforceLeadsListCard} +
        {@link AgentforceOpportunitiesListCard} chrome family.
      */}
      <div
        role="table"
        aria-label="Top leads — agent contacted"
        className="text-[13px] leading-5 text-teams-text-primary"
      >
        {/*
          Column widths — Name is narrowed (`flex-[1.4]`) and
          Status is widened (`w-[170px]`) so the brand-tint
          "Agent Contacted" pill renders on a single line at
          11px without wrapping into a two-line chip that would
          push row heights up.
        */}
        {/*
          Column-header row chrome aligned with the sibling
          {@link AgentforceOpportunitiesListCard} +
          {@link AgentforceLeadsListCard} compact-header variant —
          no gray fill, single `#e0e0e0` bottom border.
        */}
        <div
          role="row"
          className="flex items-stretch border-b border-[#e0e0e0]"
        >
          <ColHeader label="Name" widthClass="flex-[1.4]" />
          <ColHeader label="Title" widthClass="flex-[1.5]" />
          <ColHeader label="Company" widthClass="flex-[1.2]" />
          <ColHeader label="Status" widthClass="w-[170px] flex-none" />
        </div>

        <div className="flex flex-col">
          {leads.map((lead, idx) => (
            <button
              key={lead.id}
              type="button"
              role="row"
              aria-rowindex={idx + 2}
              onClick={() => onSelectLead?.(lead)}
              /*
                `h-10` pins every row at 40 px so the table never
                jitters even if a status pill ever wrapped or a
                Title / Company cell rendered a multi-line value
                — `truncate` on the inner cell content keeps
                long strings ellipsized inside this fixed envelope.
              */
              className={`group/row flex h-10 w-full items-stretch text-left transition-colors hover:bg-[#f5f5ff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teams-brand ${
                idx > 0 ? 'border-t border-[#ececec]' : ''
              }`}
              aria-label={`Open Lead details for ${lead.name}`}
            >
              <div role="cell" className="flex min-w-0 flex-[1.4] items-center px-4 py-2.5">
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
                className="flex w-[170px] flex-none items-center px-4 py-2.5"
              >
                <AgentContactedPill />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* ── Footer ──
        Compact-chrome attribution band matching the sibling
        listview cards (`AgentforceOpportunitiesListCard` +
        `AgentforceLeadsListCard`).
      */}
      <div className="border-t border-[#e0e0e0] bg-[#fafafa] px-4 py-2.5">
        <p className="text-[12px] leading-[18px] text-[#616161]">
          Data provided by{' '}
          <span className="font-semibold text-[#424242]">Salesforce</span>
        </p>
      </div>

      {/* ── Overflow `…` menu ── */}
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
            <MoreMenuItem icon={<Link16Regular />} label="Copy link" onClick={handleCopyLink} />
            <MoreMenuItem icon={<Share16Regular />} label="Share" onClick={handleShare} />
          </div>
        </>
      ) : null}
    </article>
  )
}

/* -------------------------------------------------------------------------- */
/* Sub-components                                                              */
/* -------------------------------------------------------------------------- */

/**
 * Column-header cell — flattened to mirror the body cell padding
 * (`px-4 py-2.5`) so each column label visually left-aligns with
 * the value text directly below it.  See {@link AgentforceLeadsListCard.ColHeader}
 * for the full rationale on why we ditched the inner chip wrapper
 * even though the math worked out to the same 16 px label indent.
 * Non-interactive — this surface doesn't currently support column
 * sorting.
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

/**
 * "Agent Contacted" pill — brand-tint palette so the row reads
 * as a fresh Agentforce-driven update (distinct from the yellow
 * `Contacted` rest-state pill used by the regular Leads card).
 */
function AgentContactedPill() {
  /*
    `whitespace-nowrap` + `truncate` belt-and-suspenders the
    pill against ever wrapping into a two-line chip — even if
    the host column is sized down below the pill's natural
    width, the text ellipsizes inside the chip envelope
    instead of breaking the row height invariant.
  */
  return (
    <span className="inline-flex max-w-full items-center truncate whitespace-nowrap rounded-md bg-teams-brand-tint px-2 py-0.5 text-[11px] font-semibold leading-[16px] text-teams-brand">
      Agent Contacted
    </span>
  )
}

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
      className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-[13px] leading-5 text-teams-text-primary transition-colors hover:bg-black/[0.04] focus-visible:bg-black/[0.04] focus-visible:outline-none"
    >
      <span className="shrink-0 text-teams-text-secondary" aria-hidden>
        {icon}
      </span>
      <span className="min-w-0 truncate">{label}</span>
    </button>
  )
}

function MoreHorizontalIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-4" fill="none" aria-hidden>
      <circle cx="3" cy="8" r="1.4" fill="currentColor" />
      <circle cx="8" cy="8" r="1.4" fill="currentColor" />
      <circle cx="13" cy="8" r="1.4" fill="currentColor" />
    </svg>
  )
}
