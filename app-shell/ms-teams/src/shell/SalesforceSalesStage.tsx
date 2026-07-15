import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import accountIconUrl from '../assets/salesforce/account.png'
import contactIconUrl from '../assets/salesforce/contact.png'
import leadIconUrl from '../assets/salesforce/lead.png'
import opportunityIconUrl from '../assets/salesforce/opportunity.png'
import sfIconUrl from '../assets/salesforce/sf-icon.png'
import type {
  SalesforceAccountCard,
  SalesforceContactCard,
  SalesforceLeadCard,
  SalesforceOpportunityCard,
} from './chatTypes'
import { SalesforceAccountDetailPanel } from './SalesforceAccountDetailPanel'
import { SalesforceContactDetailPanel } from './SalesforceContactDetailPanel'
import { SalesforceLeadDetailPanel } from './SalesforceLeadDetailPanel'
import { SalesforceOpportunityDetailPanel } from './SalesforceOpportunityDetailPanel'
import {
  applyAccountPatch,
  applyContactPatch,
  applyLeadPatch,
  applyOpportunityPatch,
} from './recordPatchMergers'
import {
  Button,
  Menu,
  MenuPopover,
  MenuTrigger,
} from '@fluentui/react-components'
import {
  Checkmark16Regular,
  ChevronDown16Regular,
  Dismiss16Regular,
  Info16Filled,
  Open16Regular,
  Search16Regular,
} from '@fluentui/react-icons'
import { useStatusPillClassesNoRing, type StatusTone } from './teamsStatusPill'
import {
  SalesforceListView,
  ListViewEmailCell,
  ListViewIconCell,
  type ListViewColumn,
  type ListViewFilterField,
  type ListViewScope,
} from './SalesforceListView'
import {
  CLOSING_THIS_WEEK_OPP_IDS,
  LONG_TAIL_OBJECT_CATALOG,
  SAMPLE_ACCOUNTS,
  SAMPLE_CONTACTS,
  SAMPLE_LEADS,
  SAMPLE_OPPORTUNITIES,
  generateStubRows,
  type LongTailObject,
  type LongTailStubRow,
  type SalesListAccount,
  type SalesListContact,
  type SalesListLead,
  type SalesListLeadStatus,
  type SalesListOpportunity,
} from './salesforceSalesData'

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

export type SalesObjectId = 'accounts' | 'contacts' | 'leads' | 'opportunities'

/**
 * External "pin this object" deep-link descriptor — accepted by
 * the {@link SalesforceSalesStage} `pinnedObject` prop and by the
 * upstream chrome's `pinnedSalesObject` state.  Either a bare
 * object id (back-compat / default-scope landing) or a richer
 * shape that also pre-selects a scope option and overrides the
 * listview header label.  Resolved into the canonical
 * {@link ActiveSalesObject} `'standard'` variant at the moment
 * the pin is consumed.
 */
export type ExternalPinnedSalesObject =
  | SalesObjectId
  | { id: SalesObjectId; scopeId?: string; listLabel?: string }

/** Normalize an {@link ExternalPinnedSalesObject} into its object id. */
export function externalPinnedSalesObjectId(
  pin: ExternalPinnedSalesObject,
): SalesObjectId {
  return typeof pin === 'string' ? pin : pin.id
}

/*
  Standard-object NAV_ITEMS retired — the listview-mode picker
  now leads with the All List Views dropdown + Sales Records /
  Recommendations category pills.  The standard 4 (Leads /
  Accounts / Contacts / Opportunities) are reachable via the
  landing's Sales Records bucket.
*/

/**
 * Card-header title noun per listview — the scope prefix
 * (`All` / `My Team's` / `My`) is now owned by the
 * `SalesforceListView` scope dropdown, so this table carries just
 * the plural noun.  The full header reads `${scope} ${noun}
 * (${count})` at render time, e.g. `All Leads (18)` or `My
 * Leads (4)` depending on the active scope.
 */
const LIST_TITLE_LABELS: Record<SalesObjectId, string> = {
  accounts: 'Accounts',
  contacts: 'Contacts',
  leads: 'Leads',
  opportunities: 'Opportunities',
}

const HEADER_ICONS: Record<SalesObjectId, string> = {
  accounts: accountIconUrl,
  contacts: contactIconUrl,
  leads: leadIconUrl,
  opportunities: opportunityIconUrl,
}

/**
 * Label rendered on the overflow `…` menu's first item — moves the
 * legacy "New X" button into the new card-internal more menu so
 * the Sales tab reads with the same Agentforce-card vocabulary.
 */
const ADD_LABELS: Record<SalesObjectId, string> = {
  accounts: 'New Account',
  contacts: 'New Contact',
  leads: 'New Lead',
  opportunities: 'New Opportunity',
}

/**
 * Plausible Salesforce Lightning list-view URLs threaded into the
 * header overflow menu's "Copy link" / "Share" actions. Prototype
 * values — they target the standard Salesforce Lightning list-view
 * route shape so the dropdown reads as real.
 */
const LIST_VIEW_URLS: Record<SalesObjectId, string> = {
  accounts: 'https://my.salesforce.com/lightning/o/Account/list',
  contacts: 'https://my.salesforce.com/lightning/o/Contact/list',
  leads: 'https://my.salesforce.com/lightning/o/Lead/list',
  opportunities: 'https://my.salesforce.com/lightning/o/Opportunity/list',
}

/* -------------------------------------------------------------------------- */
/* List-view scope options                                                    */
/*                                                                            */
/* Mirrors the Salesforce Lightning list-view picker that lets reps flip      */
/* between `All Leads`, `My Team's Leads`, `My Leads`, etc. via a chevron     */
/* dropdown to the right of the record count in each listview header.        */
/* Each scope carries an optional `filter` predicate; the active scope        */
/* filters `rows` BEFORE the modal filter + sort + pagination so the          */
/* visible count in the title always matches the rows on screen.              */
/* -------------------------------------------------------------------------- */

/** Currently signed-in user — used by the `My X` scope predicates. */
const CURRENT_USER_OWNER = 'Geeta Joshi'

/*
 * Long-tail tab cap was removed — every list the user opens
 * during a session stays in the picker strip.  The picker scrolls
 * horizontally when the strip outgrows the viewport so the four
 * standard tabs and the long-tail tabs all stay reachable.
 */

/** Geeta's direct-reports team — used by the `My Team's X` scope predicates. */
const TEAM_OWNERS = new Set<string>([
  CURRENT_USER_OWNER,
  'Amanda Sales',
  'David Sales',
  'Alexa Sales',
  'Jeremy Sales',
])

const LEAD_SCOPE_OPTIONS: ListViewScope<SalesListLead>[] = [
  { id: 'all', label: 'All' },
  {
    id: 'team',
    label: "My Team's",
    filter: (lead) => TEAM_OWNERS.has(lead.panel.owner ?? ''),
  },
  {
    id: 'mine',
    label: 'My',
    filter: (lead) => lead.panel.owner === CURRENT_USER_OWNER,
  },
]

const ACCOUNT_SCOPE_OPTIONS: ListViewScope<SalesListAccount>[] = [
  { id: 'all', label: 'All' },
  {
    id: 'team',
    label: "My Team's",
    filter: (account) => TEAM_OWNERS.has(account.panel.owner ?? ''),
  },
  {
    id: 'mine',
    label: 'My',
    filter: (account) => account.panel.owner === CURRENT_USER_OWNER,
  },
]

const CONTACT_SCOPE_OPTIONS: ListViewScope<SalesListContact>[] = [
  { id: 'all', label: 'All' },
  {
    id: 'team',
    label: "My Team's",
    filter: (contact) => TEAM_OWNERS.has(contact.owner.alias) || contact.owner.isCurrentUser === true,
  },
  {
    id: 'mine',
    label: 'My',
    filter: (contact) => contact.owner.isCurrentUser === true,
  },
]

const OPPORTUNITY_SCOPE_OPTIONS: ListViewScope<SalesListOpportunity>[] = [
  { id: 'all', label: 'All' },
  {
    id: 'team',
    label: "My Team's",
    filter: (opp) => TEAM_OWNERS.has(opp.panel.owner ?? ''),
  },
  {
    id: 'mine',
    label: 'My',
    filter: (opp) => opp.panel.owner === CURRENT_USER_OWNER,
  },
  /*
   * "Closing this week" — date-window scope driven by the curated
   * `CLOSING_THIS_WEEK_OPP_IDS` set (see `salesforceSalesData.ts`
   * for why the membership is hand-tagged instead of computed
   * from today's date).  Available on every variant's listview so
   * the cluster of June 17–21 close dates reads as plausible
   * pipeline data; the Accenture-only "Julie Sweet's Sweet Day"
   * walkthrough pre-selects this scope via the `pinnedSalesObject`
   * deep link so the demoer lands directly on the focused list.
   */
  {
    id: 'closing-this-week',
    label: 'Closing this week',
    filter: (opp) => CLOSING_THIS_WEEK_OPP_IDS.has(opp.id),
  },
]

/* -------------------------------------------------------------------------- */
/* Detail-panel union                                                         */
/* -------------------------------------------------------------------------- */

type DetailPanel =
  | { kind: 'account'; record: SalesforceAccountCard }
  | { kind: 'contact'; record: SalesforceContactCard }
  | { kind: 'lead'; record: SalesforceLeadCard }
  | { kind: 'opportunity'; record: SalesforceOpportunityCard }

/* -------------------------------------------------------------------------- */
/* Pills                                                                      */
/* -------------------------------------------------------------------------- */

/*
 * Pill chip — chrome unified with the chat-side `StatusPill`
 * (`AgentforceLeadsListCard`, `AgentforceLeadsContactedCard`) so
 * every status / stage / type chip across the prototype renders
 * with the same `rounded-md` corner, `text-[11px]` weight, and
 * `px-2 py-0.5` rhythm.  The earlier `rounded-full` chip read
 * too prominently for a table cell; the smaller chip leaves
 * more visual room for the value next to it.
 */
const PILL_CHIP_CLASS =
  'inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold leading-[16px]'

/**
 * Maps a Salesforce Lead status to the Fluent 2 status-tone palette
 * defined in `teamsStatusPill.ts`. `Open` keeps the Teams brand
 * tint (project canonical for "newly arrived / not yet acted on");
 * the other three states ride the canonical warning / success /
 * danger tones so every status-bearing surface in the prototype
 * uses one consistent palette.
 */
function leadStatusTone(status: SalesListLeadStatus): StatusTone {
  switch (status) {
    case 'Open':
      return 'brand'
    case 'Contacted':
      return 'warning'
    case 'Qualified':
      return 'success'
    case 'Unqualified':
      return 'danger'
  }
}

/*
 * Gold "Contacted" tone — Tailwind amber-100 (#fef3c7) bg +
 * amber-800 (#92400e) text reads as gold while still clearing
 * the WCAG AA 4.5:1 contrast ratio for small text.  Fluent's
 * built-in `colorPaletteYellowBackground1` was reading too
 * washed-out / lemon and visually disappeared in the row,
 * losing the "this lead is mid-funnel" signal.  The same
 * gold palette is used by the Top 5 lead icon so the curated
 * subset and the Contacted status reinforce each other.
 */
const LEAD_CONTACTED_GOLD_CLS = 'bg-[#fef3c7] text-[#92400e]'

function LeadStatusPill({ status }: { status: SalesListLeadStatus }) {
  // 'Open' uses the Teams-canonical brand-tint pair so the Sales
  // tab matches the chat-side cards' "newly arrived" visual
  // language; 'Contacted' rides the gold override above; every
  // other tone defers to the shared Griffel hook.
  const pillClasses = useStatusPillClassesNoRing()
  const cls =
    status === 'Open'
      ? 'bg-teams-brand-tint text-teams-brand'
      : status === 'Contacted'
        ? LEAD_CONTACTED_GOLD_CLS
        : pillClasses[leadStatusTone(status)]
  return <span className={`${PILL_CHIP_CLASS} ${cls}`}>{status}</span>
}

function accountTypeTone(type: SalesListAccount['type']): StatusTone {
  switch (type) {
    case 'Customer':
      return 'brand'
    case 'Prospect':
      return 'warning'
    case 'Partner':
      return 'success'
  }
}

function AccountTypePill({ type }: { type: SalesListAccount['type'] }) {
  const pillClasses = useStatusPillClassesNoRing()
  const cls =
    type === 'Customer'
      ? 'bg-teams-brand-tint text-teams-brand'
      : pillClasses[accountTypeTone(type)]
  return <span className={`${PILL_CHIP_CLASS} ${cls}`}>{type}</span>
}

function stageTone(stage: SalesListOpportunity['stage']): StatusTone {
  switch (stage) {
    case 'Prospecting':
    case 'Qualification':
    case 'Needs Analysis':
    case 'Proposal':
      return 'brand'
    case 'Value Proposition':
    case 'Negotiation':
      return 'warning'
    case 'Closed Won':
      return 'success'
    case 'Closed Lost':
      return 'danger'
  }
}

/*
 * Stage labels are kept canonical in the data (matches the
 * Salesforce platform) but the pill displays a short alias for
 * stages whose names overflow narrow chrome.  Keep this map in
 * sync with `AgentforceOpportunitiesListCard` and the panel
 * pill so every Stage chip in the prototype reads the same.
 */
const SALES_STAGE_DISPLAY_LABEL: Partial<Record<SalesListOpportunity['stage'], string>> = {
  'Value Proposition': 'Value Prop',
}

function StagePill({ stage }: { stage: SalesListOpportunity['stage'] }) {
  const pillClasses = useStatusPillClassesNoRing()
  const cls =
    stage === 'Prospecting' || stage === 'Qualification'
      ? 'bg-teams-brand-tint text-teams-brand'
      : pillClasses[stageTone(stage)]
  const label = SALES_STAGE_DISPLAY_LABEL[stage] ?? stage
  return (
    <span title={stage} className={`${PILL_CHIP_CLASS} ${cls}`}>
      {label}
    </span>
  )
}

/**
 * Brand-purple, underlined cell text matching the listview's
 * primary-column hyperlink treatment.  Lead Owner and Contact
 * Owner used to ship an avatar bubble + alias chip; the chip
 * read like a status pill (visually competing with the actual
 * Lead Status / Stage / Type chips in the same row) so both
 * Owner cells now render as a single hyperlink-style cell —
 * affording a click target without doubling as a status chip.
 * The `group/row:` underline brightener mirrors the primary
 * cell's hover treatment, keeping the row's two clickable
 * surfaces (primary + owner) visually consistent.
 */
function OwnerHyperlink({ name }: { name: string }) {
  return (
    <span className="min-w-0 truncate font-medium text-teams-brand underline decoration-teams-brand/40 underline-offset-2 group-hover/row:decoration-teams-brand/80">
      {name}
    </span>
  )
}

/* -------------------------------------------------------------------------- */
/* KPI helpers                                                                */
/* -------------------------------------------------------------------------- */

/**
 * Parse the amount string ("$72,000.00") on a sample
 * opportunity into a raw USD number.  Centralised so the
 * Opportunity listview's `sortValue` accessor + the legacy
 * `OPPORTUNITY_TOTAL_AMOUNT_USD` constant stay in sync.
 * Previously also fed the now-removed `Forecasted Sales` KPI
 * tile — kept on hand because the sort accessor still needs
 * the same numeric projection.
 */
function opportunityAmountUsd(o: SalesListOpportunity): number {
  return Number(o.amount.replace(/[^\d.]/g, ''))
}

/* -------------------------------------------------------------------------- */
/* Per-listview filter field definitions                                       */
/* -------------------------------------------------------------------------- */

/*
 * Every listview ships two filter fields in the in-card filter
 * modal: a free-form "Name" text field and a select scoped to that
 * object's discriminator (Type / Status / Stage). Pulled out as
 * module-level constants so the row arrays passed to
 * `SalesforceListView` stay stable across re-renders.
 */

const LEAD_FILTER_FIELDS: ListViewFilterField<SalesListLead>[] = [
  {
    id: 'name',
    label: 'Name',
    kind: 'text',
    placeholder: 'Search by name…',
    matches: (lead, value) =>
      lead.name.toLowerCase().includes(value.trim().toLowerCase()),
  },
  {
    id: 'status',
    label: 'Lead Status',
    kind: 'select',
    options: ['All', 'Open', 'Contacted', 'Qualified', 'Unqualified'] as const,
    matches: (lead, value) => lead.status === value,
  },
]

/*
 * Employee-headcount buckets surfaced as a curated select on the
 * Accounts filter.  Buckets mirror the Salesforce-canonical
 * `NumberOfEmployees` segmentation (Small / Mid / Enterprise /
 * Large Enterprise) so users can quickly slice to a size cohort
 * without typing free-form numbers.  The matcher parses the
 * row's `panel.employees` string (which can carry commas, hyphens,
 * or a trailing "+") into a numeric headcount and tests the
 * bucket's [min, max] range — empty / non-numeric values fall out
 * of any non-"All" bucket.
 */
const ACCOUNT_EMPLOYEE_BUCKETS: readonly {
  id: string
  label: string
  range: [number, number]
}[] = [
  { id: 'small', label: '1 – 50', range: [1, 50] },
  { id: 'smb', label: '51 – 200', range: [51, 200] },
  { id: 'mid', label: '201 – 1,000', range: [201, 1000] },
  { id: 'enterprise', label: '1,001 – 5,000', range: [1001, 5000] },
  {
    id: 'largeEnt',
    label: '5,001+',
    range: [5001, Number.POSITIVE_INFINITY],
  },
]
const ACCOUNT_EMPLOYEE_OPTIONS = [
  'All',
  ...ACCOUNT_EMPLOYEE_BUCKETS.map((b) => b.label),
] as const

function parseEmployeesString(raw: string | undefined): number | undefined {
  if (!raw) return undefined
  /*
   * `panel.employees` arrives as a human-readable string ("480",
   * "1,400", "5,000+", etc.).  Strip commas + plus signs so we can
   * coerce to a number for bucket-range comparison.  Bail to
   * `undefined` when the string contains no digits at all (so
   * "—" / empty rows fall out of every non-"All" bucket).
   */
  const digits = raw.replace(/[^0-9]/g, '')
  if (!digits) return undefined
  return Number.parseInt(digits, 10)
}

/* -------------------------------------------------------------------------- */
/* Synthesised Account panels for cross-record clicks                         */
/* -------------------------------------------------------------------------- */

/*
 * Deterministic 32-bit hash of an arbitrary string — FNV-1a is
 * tiny, dependency-free, and gives us enough entropy to spread
 * synth Account names across the preset palettes below without
 * the visible clustering a naive `name.length % N` would create.
 * Used by `synthesiseAccountPanel` so a given account name always
 * opens the same fully-populated stub panel (industry / type /
 * revenue / employees / phone area code / billing state stay
 * stable across re-opens and across reloads).
 */
function synthesisedHash(value: string): number {
  let hash = 0x811c9dc5
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}

const SYNTH_INDUSTRIES = [
  'Retail', 'Technology', 'Healthcare', 'Manufacturing', 'Financial Services',
  'Consumer Goods', 'Telecommunications', 'Energy', 'Logistics', 'Media',
] as const
const SYNTH_TYPES = [
  'Customer - Direct', 'Customer - Channel', 'Prospect', 'Partner',
] as const
const SYNTH_REVENUE_BUCKETS = [
  '$18M', '$42M', '$76M', '$120M', '$215M', '$340M', '$580M', '$1.2B',
] as const
const SYNTH_EMPLOYEE_BUCKETS = [
  '95', '240', '480', '820', '1,400', '2,800', '5,500', '12,000',
] as const
const SYNTH_AREA_CODES = ['415', '628', '408', '650', '510', '212', '646', '617', '312', '206'] as const
const SYNTH_BILLING_CITIES = [
  { city: 'San Francisco', state: 'CA', zip: '94105' },
  { city: 'San Jose', state: 'CA', zip: '95113' },
  { city: 'Palo Alto', state: 'CA', zip: '94301' },
  { city: 'Seattle', state: 'WA', zip: '98101' },
  { city: 'Austin', state: 'TX', zip: '78701' },
  { city: 'Chicago', state: 'IL', zip: '60601' },
  { city: 'Boston', state: 'MA', zip: '02110' },
  { city: 'New York', state: 'NY', zip: '10013' },
] as const
const SYNTH_STREET_NUMBERS = [120, 380, 555, 901, 1240, 1800, 2401, 3050] as const
const SYNTH_STREETS = [
  'Market St', 'Mission St', 'Howard St', 'Beale St', 'Folsom St',
  'Bryant St', 'Brannan St', 'Townsend St',
] as const
const SYNTH_CREATED_AT_DATES = [
  'Jan 12, 2025', 'Feb 27, 2025', 'Mar 4, 2025', 'Apr 18, 2025', 'May 22, 2025',
  'Jun 1, 2025', 'Aug 14, 2024', 'Sep 30, 2024', 'Oct 19, 2024', 'Nov 7, 2024',
] as const

/*
 * Pick a deterministic element from a tuple using the cached
 * `synthesisedHash` of the source Account name.  Each call site
 * threads its own offset so adjacent fields don't collapse onto
 * the same hash band (e.g. industry + type would otherwise
 * always pair the same way).
 */
function synthesisedPick<T extends readonly unknown[]>(items: T, hash: number, offset: number): T[number] {
  const idx = Math.abs((hash >>> offset) % items.length)
  return items[idx]
}

function synthesiseAccountPanel(
  name: string,
  slug: string,
  hash: number,
  fallbackUrl?: string,
): SalesforceAccountCard {
  const billing = synthesisedPick(SYNTH_BILLING_CITIES, hash, 0)
  const streetNumber = synthesisedPick(SYNTH_STREET_NUMBERS, hash, 4)
  const street = synthesisedPick(SYNTH_STREETS, hash, 7)
  const areaCode = synthesisedPick(SYNTH_AREA_CODES, hash, 11)
  const phoneTail = String(((hash >>> 14) % 9000) + 1000)
  const phoneMid = String(((hash >>> 17) % 900) + 100)
  return {
    id: `A-stub-${slug}`,
    name,
    type: synthesisedPick(SYNTH_TYPES, hash, 3),
    industry: synthesisedPick(SYNTH_INDUSTRIES, hash, 6),
    annualRevenue: synthesisedPick(SYNTH_REVENUE_BUCKETS, hash, 9),
    employees: synthesisedPick(SYNTH_EMPLOYEE_BUCKETS, hash, 12),
    phone: `(${areaCode}) ${phoneMid}-${phoneTail}`,
    website: `${slug.replace(/-/g, '')}.com`,
    billingAddress: `${streetNumber} ${street}, ${billing.city}, ${billing.state} ${billing.zip}`,
    owner: 'Geeta Joshi',
    ownerUrl: 'https://salesforce.com/user/geeta-joshi',
    parentAccount: '—',
    createdAt: synthesisedPick(SYNTH_CREATED_AT_DATES, hash, 15),
    url: fallbackUrl ?? `https://salesforce.com/search?q=${encodeURIComponent(name)}`,
  }
}

/*
 * Curated 14-entry Industry picklist mirroring the cell-level
 * inline-edit select in the Accounts listview (see the
 * `editOptions` block on the `industry` column).  Surfaced here as
 * the filter modal's Industry select so the filter values stay
 * within the same canonical set the user can pick when editing
 * individual rows.
 */
const ACCOUNT_INDUSTRY_FILTER_OPTIONS = [
  'All',
  'Biotechnology',
  'Consulting',
  'Education',
  'Energy',
  'Finance',
  'Healthcare',
  'Logistics',
  'Manufacturing',
  'Pharma',
  'Retail',
  'Robotics',
  'Software',
  'Technology',
  'Other',
] as const

/*
 * US state codes used by the Billing State/Province filter.  Kept
 * compact (just the 2-letter codes) because the listview cell
 * itself displays the abbreviation; "All" leads the list as the
 * "no filter" sentinel.  Order is alphabetical by code so
 * scanning the dropdown matches the listview's expected
 * vocabulary.
 */
const ACCOUNT_BILLING_STATE_OPTIONS = [
  'All',
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
  'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
  'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
  'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY',
] as const

const ACCOUNT_FILTER_FIELDS: ListViewFilterField<SalesListAccount>[] = [
  {
    id: 'name',
    label: 'Account Name',
    kind: 'text',
    placeholder: 'Search by account name…',
    matches: (a, value) =>
      a.name.toLowerCase().includes(value.trim().toLowerCase()),
  },
  {
    id: 'type',
    label: 'Type',
    kind: 'select',
    options: ['All', 'Customer', 'Prospect', 'Partner'] as const,
    matches: (a, value) => a.type === value,
  },
  {
    id: 'industry',
    label: 'Industry',
    kind: 'select',
    options: ACCOUNT_INDUSTRY_FILTER_OPTIONS,
    matches: (a, value) => (a.panel.industry ?? '') === value,
  },
  {
    id: 'employees',
    label: 'Employee number range',
    kind: 'select',
    options: ACCOUNT_EMPLOYEE_OPTIONS,
    matches: (a, value) => {
      const bucket = ACCOUNT_EMPLOYEE_BUCKETS.find((b) => b.label === value)
      if (!bucket) return false
      const n = parseEmployeesString(a.panel.employees)
      if (n === undefined) return false
      const [min, max] = bucket.range
      return n >= min && n <= max
    },
  },
  {
    id: 'billingState',
    label: 'Billing State/Province',
    kind: 'select',
    options: ACCOUNT_BILLING_STATE_OPTIONS,
    matches: (a, value) => a.billingState === value,
  },
]

const CONTACT_FILTER_FIELDS: ListViewFilterField<SalesListContact>[] = [
  {
    id: 'name',
    label: 'Name',
    kind: 'text',
    placeholder: 'Search by name…',
    matches: (c, value) =>
      c.name.toLowerCase().includes(value.trim().toLowerCase()),
  },
  {
    id: 'account',
    label: 'Account',
    kind: 'text',
    placeholder: 'Search by account…',
    matches: (c, value) =>
      c.accountName.toLowerCase().includes(value.trim().toLowerCase()),
  },
]

const OPPORTUNITY_FILTER_FIELDS: ListViewFilterField<SalesListOpportunity>[] = [
  {
    id: 'name',
    label: 'Opportunity Name',
    kind: 'text',
    placeholder: 'Search by opportunity name…',
    matches: (o, value) =>
      o.name.toLowerCase().includes(value.trim().toLowerCase()),
  },
  {
    id: 'stage',
    label: 'Stage',
    kind: 'select',
    options: [
      'All',
      'Prospecting',
      'Qualification',
      'Needs Analysis',
      'Value Proposition',
      'Proposal',
      'Negotiation',
      'Closed Won',
      'Closed Lost',
    ] as const,
    matches: (o, value) => o.stage === value,
  },
]

/* -------------------------------------------------------------------------- */
/* Listviews — one per object                                                 */
/* -------------------------------------------------------------------------- */

/*
 * Shared `Last Updated on …` timestamp used by every listview header.
 * Held as a single string so all four tables read with the same
 * cadence and we don't need to compute four independent values.
 */
const LIST_LAST_UPDATED_AT = '11:05 AM'

function AccountsListView({
  rows,
  onRowClick,
  onAdd,
  activeRowKey,
  titleOverride,
  onBack,
  initialScopeId,
}: {
  rows: SalesListAccount[]
  onRowClick: (a: SalesListAccount) => void
  onAdd: () => void
  activeRowKey?: string
  /**
   * Optional fully-resolved title — set when the listview was
   * opened via a landing card so the header echoes the card's
   * title verbatim (see {@link ActiveSalesObject.listLabel}).
   */
  titleOverride?: string
  /** Routes the leading `←` chevron back to the Lists landing. */
  onBack?: () => void
  /**
   * Optional starting scope id (`'all'` / `'team'` / `'mine'`)
   * — overrides the wrapper's pinned `defaultScopeId` so a
   * landing card like "All Accounts" mounts the listview at
   * scope `all` instead of the user-default `mine`.  Falls back
   * to the wrapper's default when undefined.
   */
  initialScopeId?: string
}) {
  /*
   * Listviews are read-only — editing now lives in the right-rail
   * record detail panels (`SalesforceAccountDetailPanel` et al.) where
   * the user has full record context. `editable` / `editKind` /
   * `editValue` / `renderEdited` are intentionally omitted so the
   * table cells stay free of the hover-pencil affordance.
   */
  const columns: ListViewColumn<SalesListAccount>[] = [
    {
      id: 'name',
      label: 'Account Name',
      primary: true,
      render: (a) => <ListViewIconCell iconUrl={accountIconUrl} label={a.name} asPill />,
      tooltip: (a) => a.name,
      /*
        Account Name represents a record reference — hovering
        surfaces the canonical Salesforce hover-card preview
        (icon + name + type + key fields).  Click still opens
        the side panel via the row's onRowClick.
      */
      recordPreview: (a) => ({
        icon: accountIconUrl,
        name: a.name,
        type: 'Account',
        fields: [
          { label: 'Account Name', value: a.name },
          { label: 'Account Type', value: a.type },
          { label: 'Industry', value: a.panel.industry ?? '—' },
          { label: 'Employees', value: a.panel.employees ?? '—' },
          { label: 'Annual Revenue', value: a.panel.annualRevenue ?? '—' },
          { label: 'Website', value: a.panel.website ?? '—' },
        ],
      }),
    },
    {
      id: 'type',
      label: 'Type',
      render: (a) => <AccountTypePill type={a.type} />,
      tooltip: (a) => a.type,
      /*
        Type is a small enum (Customer / Prospect / Partner) so it
        opens as an inline select dropdown on click instead of a
        free-text input.  Same click-out commits, no Confirm chip
        needed.  Editing the value in the prototype is local-only;
        production would round-trip the change to Salesforce.
        `renderEdited` re-renders the committed value back through
        `AccountTypePill` so the cell snaps to the matching pill
        after commit instead of falling back to plain text.
      */
      editable: true,
      editKind: 'select',
      editValue: (a) => a.type,
      editOptions: ['Customer', 'Prospect', 'Partner'],
      renderEdited: (value) => (
        <AccountTypePill type={value as SalesListAccount['type']} />
      ),
    },
    {
      id: 'industry',
      label: 'Industry',
      render: (a) => a.panel.industry ?? '—',
      tooltip: (a) => a.panel.industry,
      /*
        Industry mirrors Salesforce's standard Account.Industry
        picklist — surfaced here as a curated 14-entry select
        dropdown (covers every industry present in the seed
        data plus a few common Salesforce defaults) so users
        can't drift the value space the way the previous free-
        text input let them ("Software" vs "Tech" vs
        "Technology" all coexisted in the seeds).  Native
        `<select>` stays scannable at this list size; a full
        ~40-entry SLDS picklist would warrant a typeahead
        combobox.  Click-out commits, matching the Type /
        Status / Stage rhythm.
      */
      editable: true,
      editKind: 'select',
      editValue: (a) => a.panel.industry ?? '',
      editOptions: [
        'Biotechnology',
        'Consulting',
        'Education',
        'Energy',
        'Finance',
        'Healthcare',
        'Logistics',
        'Manufacturing',
        'Pharma',
        'Retail',
        'Robotics',
        'Software',
        'Technology',
        'Other',
      ],
    },
    {
      id: 'employees',
      label: 'Employees',
      /*
       * Numeric column → right-align so the headcount stacks
       * cleanly down the row.  Width matches the label string
       * "Employees" + the cell padding (`px-4` body, `px-3`
       * header) so the column doesn't claim a flex share larger
       * than the data needs.
       */
      width: 110,
      alignRight: true,
      render: (a) => (
        <span className="tabular-nums">{a.panel.employees ?? '—'}</span>
      ),
      tooltip: (a) => a.panel.employees,
    },
    {
      id: 'state',
      label: 'Billing State/Province',
      render: (a) => a.billingState,
      tooltip: (a) => a.billingState,
      editable: true,
      editKind: 'text',
      editValue: (a) => a.billingState,
    },
    {
      id: 'phone',
      label: 'Phone',
      render: (a) => a.phone,
      tooltip: (a) => a.phone,
      editable: true,
      editKind: 'text',
      editValue: (a) => a.phone,
    },
  ]
  return (
    <SalesforceListView
      ariaLabel="Accounts"
      columns={columns}
      rows={rows}
      rowKey={(a) => a.id}
      onRowClick={onRowClick}
      lastUpdatedAt={LIST_LAST_UPDATED_AT}
      iconUrl={HEADER_ICONS.accounts}
      titleLabel={LIST_TITLE_LABELS.accounts}
      titleOverride={titleOverride}
      scopeOptions={ACCOUNT_SCOPE_OPTIONS}
      defaultScopeId={initialScopeId ?? 'mine'}
      filterFields={ACCOUNT_FILTER_FIELDS}
      addLabel={ADD_LABELS.accounts}
      onAdd={onAdd}
      recordUrl={LIST_VIEW_URLS.accounts}
      activeRowKey={activeRowKey}
      onBack={onBack}
    />
  )
}

function ContactsListView({
  rows,
  onRowClick,
  onOpenAccountByName,
  onAdd,
  activeRowKey,
  titleOverride,
  onBack,
  initialScopeId,
}: {
  rows: SalesListContact[]
  onRowClick: (c: SalesListContact) => void
  /**
   * Optional cross-record open handler — fires when the user
   * clicks the Account Name pill on a Contact row.  Hosts wire
   * this through to the Account side panel (looking up the
   * matching Account by name; the optional second arg is the
   * row's `accountUrl` so the synthesized stub-Account fallback
   * lands on the right Salesforce URL when no seeded
   * `SAMPLE_ACCOUNTS` row matches).  When omitted the cell
   * falls back to the row's own `onRowClick` (Contact panel).
   */
  onOpenAccountByName?: (accountName: string, accountUrl?: string) => void
  onAdd: () => void
  activeRowKey?: string
  titleOverride?: string
  onBack?: () => void
  initialScopeId?: string
}) {
  /* See AccountsListView — listview cells are read-only by design. */
  const columns: ListViewColumn<SalesListContact>[] = [
    {
      id: 'name',
      label: 'Contact Name',
      primary: true,
      render: (c) => <ListViewIconCell iconUrl={contactIconUrl} label={c.name} asPill />,
      tooltip: (c) => c.name,
      recordPreview: (c) => {
        /*
          Contact records show first / last split derived from
          the display name + the row's account / owner / title /
          phone fields — mirrors the Lightning hover-card layout
          and gives the user enough context to choose whether to
          open the side panel.
        */
        const parts = c.name.trim().split(/\s+/)
        const firstName = parts[0] ?? c.name
        const lastName = parts.slice(1).join(' ') || '—'
        return {
          icon: contactIconUrl,
          name: c.name,
          type: 'Contact',
          fields: [
            { label: 'First Name', value: firstName },
            { label: 'Last Name', value: lastName },
            { label: 'Account Name', value: c.accountName },
            { label: 'Contact Owner', value: c.owner.alias },
            { label: 'Title', value: c.title },
            { label: 'Phone', value: c.phone },
          ],
        }
      },
    },
    {
      id: 'account',
      label: 'Account Name',
      render: (c) => <ListViewIconCell iconUrl={accountIconUrl} label={c.accountName} asPill />,
      tooltip: (c) => c.accountName,
      /*
        Account Name on a Contact row references a separate
        record — show a lightweight Account preview so users can
        confirm the company before clicking through.  We don't
        have the matching account row in scope so the preview
        carries the visible string + a placeholder type until
        we wire a real account-by-name lookup.
      */
      recordPreview: (c) => ({
        icon: accountIconUrl,
        name: c.accountName,
        type: 'Account',
        fields: [{ label: 'Account Name', value: c.accountName }],
      }),
      /*
        Cross-record open — click on the Account Name pill
        navigates to the matching Account side panel rather
        than opening the row's own Contact panel.  Host
        threads `onOpenAccountByName` to resolve the name to
        a real `SAMPLE_ACCOUNTS` row + open its panel.
      */
      onCellOpen: onOpenAccountByName
        ? (c) => onOpenAccountByName(c.accountName, c.panel.accountUrl)
        : undefined,
    },
    {
      id: 'title',
      label: 'Title',
      render: (c) => c.title,
      tooltip: (c) => c.title,
      editable: true,
      editKind: 'text',
      editValue: (c) => c.title,
    },
    {
      id: 'phone',
      label: 'Phone',
      render: (c) => c.phone,
      tooltip: (c) => c.phone,
      editable: true,
      editKind: 'text',
      editValue: (c) => c.phone,
    },
    {
      id: 'owner',
      label: 'Contact Owner Alias',
      render: (c) => <OwnerHyperlink name={c.owner.alias} />,
      tooltip: (c) => c.owner.alias,
    },
  ]
  return (
    <SalesforceListView
      ariaLabel="Contacts"
      columns={columns}
      rows={rows}
      rowKey={(c) => c.id}
      onRowClick={onRowClick}
      lastUpdatedAt={LIST_LAST_UPDATED_AT}
      iconUrl={HEADER_ICONS.contacts}
      titleLabel={LIST_TITLE_LABELS.contacts}
      titleOverride={titleOverride}
      scopeOptions={CONTACT_SCOPE_OPTIONS}
      defaultScopeId={initialScopeId ?? 'mine'}
      filterFields={CONTACT_FILTER_FIELDS}
      addLabel={ADD_LABELS.contacts}
      onAdd={onAdd}
      recordUrl={LIST_VIEW_URLS.contacts}
      activeRowKey={activeRowKey}
      onBack={onBack}
    />
  )
}

/** Inline "New · Added <date>" pill rendered next to recently arrived leads. */
function NewLeadPill({ addedAt }: { addedAt?: string }) {
  return (
    <span
      className="inline-flex shrink-0 items-center gap-1 rounded-full bg-teams-brand-tint px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-teams-brand"
      aria-label={addedAt ? `New, added ${addedAt}` : 'New'}
    >
      <span className="size-1.5 rounded-full bg-teams-brand" aria-hidden />
      New
      {addedAt ? <span className="font-semibold normal-case tracking-normal">· {addedAt}</span> : null}
    </span>
  )
}

function LeadsListView({
  rows,
  onRowClick,
  onAdd,
  activeRowKey,
  titleOverride,
  onBack,
  initialScopeId,
}: {
  rows: SalesListLead[]
  onRowClick: (l: SalesListLead) => void
  onAdd: () => void
  activeRowKey?: string
  titleOverride?: string
  onBack?: () => void
  initialScopeId?: string
}) {
  /*
    "Top 5" preset + the matching `topMyLeadIds` + the per-row
    emphasized-icon treatment were all removed.  The chip lived
    in the sub-bar and gave a quick filter to the highest-
    scoring 5 leads, but it duplicated functionality the
    column-header sort + the filter modal already offer, and
    the emphasised purple-gradient icon was inconsistent with
    every other lead row.  Every lead now renders with the
    canonical `leadIconUrl` so the column reads uniformly.
  */

  /* See AccountsListView — listview cells are read-only by design. */
  const columns: ListViewColumn<SalesListLead>[] = [
    {
      id: 'name',
      label: 'Lead Name',
      primary: true,
      render: (l) => (
        <span className="flex min-w-0 items-center gap-2">
          <ListViewIconCell iconUrl={leadIconUrl} label={l.name} asPill />
          {l.isNew ? <NewLeadPill addedAt={l.addedAt} /> : null}
        </span>
      ),
      tooltip: (l) => l.name,
      recordPreview: (l) => ({
        icon: leadIconUrl,
        name: l.name,
        type: 'Lead',
        fields: [
          { label: 'Title', value: l.title },
          { label: 'Company', value: l.company },
          { label: 'Lead Status', value: l.status },
          { label: 'Lead Owner', value: l.panel.owner ?? '—' },
          { label: 'Email', value: l.email },
          { label: 'Phone', value: l.phone },
        ],
      }),
    },
    {
      id: 'title',
      label: 'Title',
      render: (l) => l.title,
      tooltip: (l) => l.title,
      editable: true,
      editKind: 'text',
      editValue: (l) => l.title,
    },
    {
      id: 'company',
      label: 'Company',
      render: (l) => l.company,
      tooltip: (l) => l.company,
      editable: true,
      editKind: 'text',
      editValue: (l) => l.company,
    },
    {
      id: 'phone',
      label: 'Phone',
      render: (l) => l.phone,
      tooltip: (l) => l.phone,
      editable: true,
      editKind: 'text',
      editValue: (l) => l.phone,
    },
    {
      id: 'email',
      label: 'Email',
      render: (l) => <ListViewEmailCell email={l.email} />,
      tooltip: (l) => l.email,
    },
    {
      id: 'status',
      label: 'Lead Status',
      render: (l) => <LeadStatusPill status={l.status} />,
      tooltip: (l) => l.status,
      /*
        Status is an enum (Open / Contacted / Qualified /
        Unqualified) → inline select dropdown on click.  Same
        click-out commit rhythm as the editable text cells.
        `renderEdited` re-renders the committed value back
        through `LeadStatusPill` so the cell snaps to the
        matching pill (Open → brand-tint, Contacted → gold,
        etc.) after commit instead of falling back to plain
        text.
      */
      editable: true,
      editKind: 'select',
      editValue: (l) => l.status,
      editOptions: ['Open', 'Contacted', 'Qualified', 'Unqualified'],
      renderEdited: (value) => (
        <LeadStatusPill status={value as SalesListLeadStatus} />
      ),
    },
    {
      id: 'owner',
      label: 'Lead Owner',
      render: (l) => <OwnerHyperlink name={l.panel.owner ?? '—'} />,
      tooltip: (l) => l.panel.owner,
    },
  ]
  return (
    <SalesforceListView
      ariaLabel="Leads"
      columns={columns}
      rows={rows}
      rowKey={(l) => l.id}
      onRowClick={onRowClick}
      lastUpdatedAt={LIST_LAST_UPDATED_AT}
      iconUrl={HEADER_ICONS.leads}
      titleLabel={LIST_TITLE_LABELS.leads}
      titleOverride={titleOverride}
      scopeOptions={LEAD_SCOPE_OPTIONS}
      defaultScopeId={initialScopeId ?? 'mine'}
      filterFields={LEAD_FILTER_FIELDS}
      addLabel={ADD_LABELS.leads}
      onAdd={onAdd}
      recordUrl={LIST_VIEW_URLS.leads}
      activeRowKey={activeRowKey}
      onBack={onBack}
    />
  )
}

function OpportunitiesListView({
  rows,
  onRowClick,
  onOpenAccountByName,
  onAdd,
  activeRowKey,
  titleOverride,
  onBack,
  initialScopeId,
}: {
  rows: SalesListOpportunity[]
  onRowClick: (o: SalesListOpportunity) => void
  /** See {@link ContactsListView.onOpenAccountByName}. */
  onOpenAccountByName?: (accountName: string, accountUrl?: string) => void
  onAdd: () => void
  activeRowKey?: string
  titleOverride?: string
  onBack?: () => void
  initialScopeId?: string
}) {
  /* See AccountsListView — listview cells are read-only by design. */
  const columns: ListViewColumn<SalesListOpportunity>[] = [
    {
      id: 'name',
      label: 'Opportunity Name',
      primary: true,
      /*
       * Flex weight removed (was `2.4`).  Listviews now
       * distribute leftover space evenly across variable
       * columns — the layout reads as a balanced grid rather
       * than a Name-heavy first column.  Truncation +
       * `CellTooltip` keep long opportunity names readable on
       * hover when they ellipsize.
       */
      render: (o) => <ListViewIconCell iconUrl={opportunityIconUrl} label={o.name} asPill />,
      tooltip: (o) => o.name,
      recordPreview: (o) => ({
        icon: opportunityIconUrl,
        name: o.name,
        type: 'Opportunity',
        fields: [
          { label: 'Account Name', value: o.accountName },
          { label: 'Stage', value: o.stage },
          { label: 'Close Date', value: o.closeDate },
          { label: 'Amount', value: o.amount },
        ],
      }),
    },
    {
      id: 'account',
      label: 'Account Name',
      /*
       * Weight removed (was `1.8`); see comment on `name` —
       * variable columns now share leftover space evenly.
       */
      render: (o) => <ListViewIconCell iconUrl={accountIconUrl} label={o.accountName} asPill />,
      tooltip: (o) => o.accountName,
      recordPreview: (o) => ({
        icon: accountIconUrl,
        name: o.accountName,
        type: 'Account',
        fields: [{ label: 'Account Name', value: o.accountName }],
      }),
      /* Cross-record open — see ContactsListView for rationale. */
      onCellOpen: onOpenAccountByName
        ? (o) => onOpenAccountByName(o.accountName, o.panel.accountUrl)
        : undefined,
    },
    {
      id: 'stage',
      label: 'Stage',
      /*
       * Fixed width sized to the longest stage pill ("Needs
       * Analysis") so the narrower pills (Closed Won, Open) sit
       * inside a column wider than they need rather than
       * stretching the column to claim a flex share.
       */
      width: 132,
      render: (o) => <StagePill stage={o.stage} />,
      tooltip: (o) => o.stage,
      /*
        Stage is an enum (Prospecting → Closed Lost) → inline
        select dropdown on click.  Options mirror the canonical
        Salesforce opportunity stages used in the filter modal so
        both surfaces stay in sync.  `renderEdited` re-renders
        the committed value back through `StagePill` so the cell
        snaps to the matching pill after commit instead of
        falling back to plain text.
      */
      editable: true,
      editKind: 'select',
      editValue: (o) => o.stage,
      editOptions: [
        'Prospecting',
        'Qualification',
        'Needs Analysis',
        'Value Proposition',
        'Proposal',
        'Negotiation',
        'Closed Won',
        'Closed Lost',
      ],
      renderEdited: (value) => (
        <StagePill stage={value as SalesListOpportunity['stage']} />
      ),
    },
    {
      id: 'closeDate',
      label: 'Close Date',
      /*
       * Fixed width sized to the longest date string ("Dec 12,
       * 2025") — keeps the date column from greedily expanding
       * when the table has spare horizontal room.
       */
      width: 112,
      render: (o) => o.closeDate,
      tooltip: (o) => o.closeDate,
      editable: true,
      editKind: 'text',
      editValue: (o) => o.closeDate,
      /*
       * Chronological sort — without this accessor the column
       * sorts lexically ("Apr…" < "Dec…" < "Jul…") which reads
       * as scrambled.  `new Date` on the "Mon Day, Year" strings
       * the data uses parses reliably across browsers; the
       * ListView coerces Date → getTime() internally before
       * comparing so we don't need to do that here.
       */
      sortValue: (o) => new Date(o.closeDate),
    },
    {
      id: 'amount',
      label: 'Amount',
      /*
       * Numeric column → right-align AND fixed width sized to the
       * longest currency string in our sample data
       * ("$1,500,000.00", 13 tabular-num chars at ~7.5px ≈ 100px
       * + cell padding = 132px).  Fixing the width prevents the
       * column from expanding past the value it needs and keeps
       * digits stacked flush-right under the "Amount" header.
       */
      width: 132,
      alignRight: true,
      render: (o) => <span className="font-medium tabular-nums">{o.amount}</span>,
      tooltip: (o) => o.amount,
      /*
       * Numeric sort — without this, the cell's "$72,000.00"
       * string would sort lexically ("$1,…" < "$246,…" <
       * "$72,…") which feels broken on a money column.  Reuse
       * the existing `opportunityAmountUsd` parser the KPI tile
       * relies on so the sort + the "Forecasted Sales" total
       * agree on how to read each row's value.
       */
      sortValue: (o) => opportunityAmountUsd(o),
    },
  ]
  return (
    <SalesforceListView
      ariaLabel="Opportunities"
      columns={columns}
      rows={rows}
      rowKey={(o) => o.id}
      onRowClick={onRowClick}
      lastUpdatedAt={LIST_LAST_UPDATED_AT}
      /*
       * Forecasted Sales KPI tile removed per the Jun 22 design
       * review — the band consumed vertical space the team would
       * rather give back to the row grid.  Kept the
       * `kpiReducer` prop wiring in place on `SalesforceListView`
       * so other listviews (Leads / Cases) can still pick up a
       * KPI strip when the design calls for one again.
       */
      iconUrl={HEADER_ICONS.opportunities}
      titleLabel={LIST_TITLE_LABELS.opportunities}
      titleOverride={titleOverride}
      scopeOptions={OPPORTUNITY_SCOPE_OPTIONS}
      defaultScopeId={initialScopeId ?? 'mine'}
      filterFields={OPPORTUNITY_FILTER_FIELDS}
      addLabel={ADD_LABELS.opportunities}
      onAdd={onAdd}
      recordUrl={LIST_VIEW_URLS.opportunities}
      activeRowKey={activeRowKey}
      onBack={onBack}
    />
  )
}

/* -------------------------------------------------------------------------- */
/* Object picker (horizontal)                                                 */
/*                                                                            */
/* Replaces the legacy 200px-wide left rail with a horizontal pill strip      */
/* above the listview. Visual cadence mirrors the PrimaryRail Channels /      */
/* Chats filter pills — `h-7 rounded-full` with brand-fill for the active     */
/* pill and a white surface + subtle border for inactive pills.               */
/*                                                                            */
/* Order (left → right):                                                      */
/*   1. "All List Views" dropdown — leads the strip so the long-tail          */
/*      switcher is the first thing the user reaches.                         */
/*   2. Four standard tabs (Leads / Accounts / Contacts / Opportunities).     */
/*   3. Zero or more "long-tail" tabs spawned by the dropdown — each with     */
/*      an inline X affordance to close the tab.                              */
/* -------------------------------------------------------------------------- */

/**
 * Active selection — either one of the 4 standard objects or a
 * long-tail entry.  Both variants optionally carry a `listLabel`
 * (the exact title of the {@link SalesListCard} the user clicked
 * to open this view) so the listview's header can echo the
 * picked-card name verbatim — e.g. clicking "All Contacts" on
 * the landing renders the listview header as "All Contacts
 * (count)" rather than the default "My Contacts (count)" the
 * scope picker would otherwise produce.  Absent when the
 * user reached the listview via a picker pill, the pinned-
 * object deep link, or any other non-card path (in which case
 * the listview falls back to its `${scope} ${titleLabel}`
 * construction).
 */
export type ActiveSalesObject =
  | {
      kind: 'standard'
      id: SalesObjectId
      listLabel?: string
      /**
       * Optional scope override — when set, the matching listview
       * mounts at this scope id (e.g. `'all'` so the header reads
       * "All Contacts" and the body shows the unfiltered set
       * instead of defaulting to "My").  Only honored on mount;
       * subsequent in-listview scope changes are independent.
       * Must match one of the listview's `scopeOptions` ids —
       * unknown ids fall back to the wrapper's `defaultScopeId`.
       */
      scopeId?: string
    }
  | { kind: 'generic'; object: LongTailObject; listLabel?: string }

/*
 * Landing-page category pill — segments the rectangular list rows
 * (and, when a listview is open, the tab strip) into three buckets:
 *   • `all-list-views`   — recently-viewed lists, prioritized by
 *                          session order, padded with the catalog
 *                          to up to 10 entries.  Default landing.
 *   • `sales-records`    — the canonical 4 (Leads / Accounts /
 *                          Contacts / Opportunities).
 *   • `recommendations`  — curated power-user lists (Cases /
 *                          Reports / Tasks / Campaigns / Quotes /
 *                          Products).
 *
 * State is kept at the stage level so a pill chosen on the landing
 * sticks when the user opens a list (the pill row is mirrored
 * below the object tabs and lets them jump back to the matching
 * landing slice).
 */
/**
 * Active category pill on the Lists landing.  The `Sales Records`
 * bucket was removed in the Jun 18 pass — the standard four
 * `My X` cards (Leads / Accounts / Contacts / Opportunities) now
 * live at the top of the All List Views "Recently viewed" rollup
 * so the landing reads as `[All List Views ▾] [Recommendations]`
 * with the four canonical lists always one click away.
 */
export type SalesCategory = 'all-list-views' | 'recommendations'

/**
 * One tile in the Sales-tab landing-page card grid.  `action`
 * tells {@link SalesforceSalesStage} which listview to open when
 * the card is clicked (re-uses the same {@link ActiveSalesObject}
 * contract the tab strip is keyed off of).  `categories` tags the
 * card with one or more pill buckets — a card may appear under
 * Sales Records *and* Recommendations.  `subtitle` reads as the
 * Salesforce-style `Object · Viewed today` micro-copy.
 */
type SalesListCard = {
  id: string
  title: string
  subtitle: string
  description: string
  iconUrl: string
  categories: readonly SalesCategory[]
  action: ActiveSalesObject
  /**
   * Last-viewed date (free-form string) used to derive the
   * `{Record type} • {last viewed date}` subtitle whenever the
   * card surfaces under the landing's `Recently viewed`
   * section.  Set on seed cards (Today / Yesterday / Jun 15,
   * 2026) and stamped to `Today` by {@link pushRecent}.  When
   * absent the recents transformer falls back to `Today`.
   */
  lastViewedAt?: string
}

/*
 * Plural record-type label for a card — drives the
 * `{Record type} • {last viewed date}` subtitle under
 * Recently viewed.  Standard actions resolve via
 * {@link LIST_TITLE_LABELS}; generic actions fall back to
 * the long-tail object's `pluralLabel` so e.g. a `cases`
 * card reads as `Cases · Today`.
 */
function cardRecordTypeLabel(card: SalesListCard): string {
  return card.action.kind === 'standard'
    ? LIST_TITLE_LABELS[card.action.id]
    : card.action.object.pluralLabel
}

/*
 * Build the canonical Recently-viewed subtitle —
 * `{Record type} • {last viewed date}`.  The bullet is the
 * Unicode `•` (U+2022) rather than the middle-dot `·` used
 * elsewhere so the recents copy stays visually distinct from
 * the per-record-count subtitles under Sales Records.  Date
 * defaults to `Today` when no `lastViewedAt` is recorded.
 */
function recentSubtitle(card: SalesListCard): string {
  return `${cardRecordTypeLabel(card)} • ${card.lastViewedAt ?? 'Today'}`
}

/*
 * `LONG_TAIL_OBJECT_CATALOG` lookup helper used by the
 * recommendation cards.  Returns `null` if the id is not found
 * so an out-of-sync card is silently skipped rather than crashing
 * the landing page.
 */
function longTailByIdOrNull(id: string): LongTailObject | null {
  return LONG_TAIL_OBJECT_CATALOG.find((o) => o.id === id) ?? null
}

/*
 * Card catalog rendered on the Sales-tab landing page.  Cards
 * fan out across the three pill categories below; the active
 * pill filters this list down to the visible grid.  Counts in
 * the subtitle (e.g. "18 Leads") match the seed datasets so the
 * landing page reads as real before the user even opens a list.
 */
const SALES_LANDING_CARDS: SalesListCard[] = [
  {
    id: 'my-leads',
    title: 'My Leads',
    subtitle: `Leads · ${SAMPLE_LEADS.length} records`,
    description: 'Open leads you own — top of the funnel, ready for outreach.',
    iconUrl: leadIconUrl,
    /*
      Tagged with `recommendations` only (the `sales-records`
      bucket was removed in the Jun 18 pass).  The card still
      shows up in the global search catalog because
      `SALES_SEARCHABLE_CARDS` spreads from `SALES_LANDING_CARDS`
      regardless of categories, and the user always lands here
      via the Recently viewed seed entry below.
    */
    categories: ['recommendations'],
    action: { kind: 'standard', id: 'leads' },
  },
  {
    id: 'my-accounts',
    title: 'My Accounts',
    subtitle: `Accounts · ${SAMPLE_ACCOUNTS.length} records`,
    description: 'Customer and prospect accounts assigned to you.',
    iconUrl: accountIconUrl,
    /* Stays browsable via Recently viewed + global search. */
    categories: ['recommendations'],
    action: { kind: 'standard', id: 'accounts' },
  },
  {
    id: 'my-contacts',
    title: 'My Contacts',
    subtitle: `Contacts · ${SAMPLE_CONTACTS.length} records`,
    description: 'People in your book of business — buyers, champions, decision-makers.',
    iconUrl: contactIconUrl,
    /* Stays browsable via Recently viewed + global search. */
    categories: ['recommendations'],
    action: { kind: 'standard', id: 'contacts' },
  },
  {
    id: 'my-opportunities',
    title: 'My Opportunities',
    subtitle: `Opportunities · ${SAMPLE_OPPORTUNITIES.length} records`,
    description: 'Deals in flight — track stage, amount, and close date.',
    iconUrl: opportunityIconUrl,
    categories: ['recommendations'],
    action: { kind: 'standard', id: 'opportunities' },
  },
  /*
    Curated long-tail cards — surfaced under the "Recommendations"
    pill so power users can jump into common workflows (Cases,
    Reports, Tasks, Campaigns, Quotes, Products) without first
    navigating into the All List Views switcher.
  */
  ...(['cases', 'reports', 'tasks', 'campaigns', 'quotes', 'products']
    .map((id) => longTailByIdOrNull(id))
    .filter((o): o is LongTailObject => o != null)
    .map((object) => ({
      id: `recommended-${object.id}`,
      title: `My ${object.pluralLabel}`,
      subtitle: `${object.pluralLabel} · Viewed today`,
      description: `Your ${object.pluralLabel.toLowerCase()} list — pinned for quick access.`,
      iconUrl: sfIconUrl,
      categories: ['recommendations'] as const,
      action: { kind: 'generic' as const, object },
    }))),
]

/* -------------------------------------------------------------------------- */
/* Standard-object scope variants (search-only catalog)                       */
/* -------------------------------------------------------------------------- */

/*
 * Per-scope counts derived from the sample data using each
 * listview's canonical scope filter.  Computed once at module
 * load so the search-only catalog below can stamp accurate row
 * counts into each variant's subtitle without forcing the search
 * code path to re-filter on every keystroke.  "Active X" is
 * treated as a stock Salesforce saved view (records with recent
 * activity) — the prototype doesn't carry an activity timestamp
 * so the count mirrors the "All" scope while the title carries
 * the semantic.
 */
const SCOPE_COUNTS = {
  leads: {
    all: SAMPLE_LEADS.length,
    team: SAMPLE_LEADS.filter((l) => TEAM_OWNERS.has(l.panel.owner ?? '')).length,
    mine: SAMPLE_LEADS.filter((l) => l.panel.owner === CURRENT_USER_OWNER).length,
  },
  accounts: {
    all: SAMPLE_ACCOUNTS.length,
    team: SAMPLE_ACCOUNTS.filter((a) => TEAM_OWNERS.has(a.panel.owner ?? '')).length,
    mine: SAMPLE_ACCOUNTS.filter((a) => a.panel.owner === CURRENT_USER_OWNER).length,
  },
  contacts: {
    all: SAMPLE_CONTACTS.length,
    team: SAMPLE_CONTACTS.filter(
      (c) => TEAM_OWNERS.has(c.owner.alias) || c.owner.isCurrentUser === true,
    ).length,
    mine: SAMPLE_CONTACTS.filter((c) => c.owner.isCurrentUser === true).length,
  },
  opportunities: {
    all: SAMPLE_OPPORTUNITIES.length,
    team: SAMPLE_OPPORTUNITIES.filter((o) => TEAM_OWNERS.has(o.panel.owner ?? '')).length,
    mine: SAMPLE_OPPORTUNITIES.filter((o) => o.panel.owner === CURRENT_USER_OWNER).length,
  },
} as const

/*
 * Search-only catalog of scope variants for each standard sales
 * object.  Salesforce ships these saved list views out of the
 * box ("All Contacts", "My Team's Contacts", "Active Contacts",
 * "My Contacts") and users expect a search like "contact" to
 * surface every one of them — not just the single "My X" card
 * the landing's curated grid carries.  These are NOT tagged
 * with a category so they don't compete for grid real-estate
 * under Sales Records / Recommendations; they only appear in
 * the search-mode result list (see `visibleCards`).  `scopeId`
 * on the action pins the listview to the matching scope on
 * mount so the header echoes the chosen card title verbatim
 * (e.g. picking "All Contacts" lands the user on the Contacts
 * listview with scope=`all`, header "All Contacts (78)",
 * rather than re-defaulting to "My").
 */
const STANDARD_SEARCH_VARIANTS_META: ReadonlyArray<{
  id: SalesObjectId
  iconUrl: string
}> = [
  { id: 'leads', iconUrl: leadIconUrl },
  { id: 'accounts', iconUrl: accountIconUrl },
  { id: 'contacts', iconUrl: contactIconUrl },
  { id: 'opportunities', iconUrl: opportunityIconUrl },
]

const STANDARD_SCOPE_SEARCH_CARDS: SalesListCard[] = STANDARD_SEARCH_VARIANTS_META.flatMap(
  ({ id, iconUrl }) => {
    const plural = LIST_TITLE_LABELS[id]
    const counts = SCOPE_COUNTS[id]
    return [
      {
        id: `search-all-${id}`,
        title: `All ${plural}`,
        subtitle: `${plural} · ${counts.all} records`,
        description: `Every ${plural.toLowerCase()} across your org.`,
        iconUrl,
        categories: [],
        action: { kind: 'standard', id, scopeId: 'all' },
      },
      {
        id: `search-active-${id}`,
        title: `Active ${plural}`,
        subtitle: `${plural} · ${counts.all} records`,
        description: `${plural} with recent activity — the canonical "Active" saved view.`,
        iconUrl,
        categories: [],
        action: { kind: 'standard', id, scopeId: 'all' },
      },
      {
        id: `search-team-${id}`,
        title: `My Team's ${plural}`,
        subtitle: `${plural} · ${counts.team} records`,
        description: `${plural} owned across your direct-reports team.`,
        iconUrl,
        categories: [],
        action: { kind: 'standard', id, scopeId: 'team' },
      },
      {
        id: `search-mine-${id}`,
        title: `My ${plural}`,
        subtitle: `${plural} · ${counts.mine} records`,
        description: `${plural} assigned to you.`,
        iconUrl,
        categories: [],
        action: { kind: 'standard', id, scopeId: 'mine' },
      },
    ]
  },
)

/*
 * Combined catalog used by the search branch.  Standard-object
 * scope variants come FIRST (so a query like "leads" surfaces
 * the 4 canonical views before the curated long-tail), then the
 * full `SALES_LANDING_CARDS` set so power-user long-tail cards
 * (Cases / Reports / Tasks / Campaigns / …) remain reachable
 * via search without re-listing them here.  De-duplication is
 * intentional via id namespacing (`search-*` vs `my-*` /
 * `recommended-*`).
 */
const SALES_SEARCHABLE_CARDS: SalesListCard[] = [
  ...STANDARD_SCOPE_SEARCH_CARDS,
  ...SALES_LANDING_CARDS,
]

/*
 * Stable display order for the category pill row.  `All List Views`
 * leads (default landing — recently-viewed rollup), Sales Records
 * in the middle (the standard 4 objects), Recommendations on the
 * right (curated long-tail).  Order matches the Salesforce-in-Slack
 * landing's pill placement so the surface reads as familiar.
 */
const SALES_CATEGORIES: readonly { id: SalesCategory; label: string }[] = [
  { id: 'all-list-views', label: 'All List Views' },
  { id: 'recommendations', label: 'Recommendations' },
]

/*
 * Seed catalog for the `All List Views` rollup.  Mirrors the
 * Salesforce-in-Slack landing — entries are *named* list views
 * (All Contacts / Recently Viewed Contacts / My Open Cases /
 * My Team's Opportunities …) rather than the bare 4 objects,
 * with `Object · Viewed today` / `Viewed yesterday` /
 * `Viewed <date>` subtitles so the rollup reads as actual
 * recents the user has been browsing.  Used as the initial
 * state of `recentCards` so the landing first paint shows 12
 * entries (and exercises the `See all 12 lists` / `See less`
 * affordance) without forcing the user to open anything yet.
 *
 * Each seed's `action` routes to the parent object's listview
 * — the prototype doesn't carry per-saved-list-view filter
 * state, so e.g. clicking `My Open Cases` opens the Cases
 * long-tail listview at its default scope.
 */
const RECENTLY_VIEWED_SEED_CARDS: SalesListCard[] = [
  /*
    Standard four `My X` lists — promoted to the top of the
    Recently viewed rollup in the Jun 18 pass after the
    `Sales Records` category pill was removed.  These four
    canonical lists need to stay one click away from the
    landing now that there's no dedicated bucket for them.
    Subtitles reuse the record-count format that the
    SALES_LANDING_CARDS entries above carry so the landing
    surface telegraphs how many records each list contains
    (the "Recently viewed" eyebrow makes the recency context
    explicit).
  */
  {
    id: 'seed-my-leads',
    title: 'My Leads',
    subtitle: `Leads · ${SAMPLE_LEADS.length} records`,
    description: 'Open leads you own — top of the funnel, ready for outreach.',
    iconUrl: leadIconUrl,
    categories: [],
    action: { kind: 'standard', id: 'leads', scopeId: 'mine' },
    lastViewedAt: 'Today',
  },
  {
    id: 'seed-my-accounts',
    title: 'My Accounts',
    subtitle: `Accounts · ${SAMPLE_ACCOUNTS.length} records`,
    description: 'Customer and prospect accounts assigned to you.',
    iconUrl: accountIconUrl,
    categories: [],
    action: { kind: 'standard', id: 'accounts', scopeId: 'mine' },
    lastViewedAt: 'Today',
  },
  {
    id: 'seed-my-contacts',
    title: 'My Contacts',
    subtitle: `Contacts · ${SAMPLE_CONTACTS.length} records`,
    description: 'People in your book of business — buyers, champions, decision-makers.',
    iconUrl: contactIconUrl,
    categories: [],
    action: { kind: 'standard', id: 'contacts', scopeId: 'mine' },
    lastViewedAt: 'Today',
  },
  {
    id: 'seed-my-opportunities',
    title: 'My Opportunities',
    subtitle: `Opportunities · ${SAMPLE_OPPORTUNITIES.length} records`,
    description: 'Deals in flight — track stage, amount, and close date.',
    iconUrl: opportunityIconUrl,
    categories: [],
    action: { kind: 'standard', id: 'opportunities', scopeId: 'mine' },
    lastViewedAt: 'Today',
  },
  /*
   * "Opportunities Closing This Week" — date-window pivot off the
   * Opportunities object.  Promoted into Recently Viewed so the
   * Accenture-only "Julie Sweet's Sweet Day" walkthrough's Scene
   * 5 has a believable single-click landing surface in the Lists
   * tab.  Available on every variant (the card itself isn't
   * walkthrough-gated) so the date cluster the underlying data
   * supports reads as live pipeline focus on the productdesign /
   * demo bundles too.  Action `scopeId` matches the listview's
   * `closing-this-week` scope option declared above; `listLabel`
   * makes the listview header echo the card title verbatim
   * instead of the default "All Opportunities (N)" construction.
   */
  {
    id: 'seed-opps-closing-this-week',
    title: 'Opportunities Closing This Week',
    subtitle: `Opportunities · ${CLOSING_THIS_WEEK_OPP_IDS.size} records`,
    description: 'Deals expected to close in the next 7 days — prioritize unblocks.',
    iconUrl: opportunityIconUrl,
    categories: [],
    action: {
      kind: 'standard',
      id: 'opportunities',
      scopeId: 'closing-this-week',
      listLabel: 'Opportunities Closing This Week',
    },
    lastViewedAt: 'Today',
  },
  {
    id: 'seed-all-contacts',
    title: 'All Contacts',
    subtitle: 'Contacts • Today',
    description: 'Every contact across your org.',
    iconUrl: contactIconUrl,
    categories: [],
    /*
      Scope variants surfaced from Recently viewed pin the
      matching listview scope on mount so the in-listview
      scope dropdown's "currently showing" highlight matches
      the card title verbatim ("All Contacts" → scope `all`,
      not the default `mine` that would leave the dropdown
      checkmark on "My Contacts").
    */
    action: { kind: 'standard', id: 'contacts', scopeId: 'all' },
    lastViewedAt: 'Today',
  },
  {
    /*
      Renamed away from the literal "Recently Viewed Contacts"
      so no card under the `Recently viewed` section ever
      echoes the section title — that read as a copy-paste
      duplicate of the eyebrow label.  "Active Contacts" is a
      stock Salesforce list-view filter (contacts with recent
      activity) so the seed still reads as a real saved view.
    */
    id: 'seed-active-contacts',
    title: 'Active Contacts',
    subtitle: 'Contacts • Today',
    description: 'Contacts with recent activity across your accounts.',
    iconUrl: contactIconUrl,
    categories: [],
    /* "Active" is a stock SLDS saved view that doesn't map to
       a hard scope filter in the prototype — pin scope `all`
       so the dropdown reflects the full set under the cover. */
    action: { kind: 'standard', id: 'contacts', scopeId: 'all' },
    lastViewedAt: 'Today',
  },
  ...(longTailByIdOrNull('cases') != null
    ? [
        {
          id: 'seed-my-open-cases',
          title: 'My Open Cases',
          subtitle: 'Cases • Today',
          description: 'Cases assigned to you that are still open.',
          iconUrl: sfIconUrl,
          categories: [] as const,
          action: { kind: 'generic' as const, object: longTailByIdOrNull('cases')! },
          lastViewedAt: 'Today',
        },
      ]
    : []),
  {
    id: 'seed-my-team-opportunities',
    title: "My Team's Opportunities",
    subtitle: 'Opportunities • Yesterday',
    description: 'Pipeline rollup for your direct-reports team.',
    iconUrl: opportunityIconUrl,
    categories: [],
    action: { kind: 'standard', id: 'opportunities', scopeId: 'team' },
    lastViewedAt: 'Yesterday',
  },
  {
    /*
      Renamed away from the generic "My Open Opportunities" so this
      seed doesn't read as a near-duplicate of the "My
      Opportunities" Sales Records pill card.  "Closed-Won" lands
      the user on the same My-scope listview but the card title
      surfaces a distinct saved-view semantic (won deals you
      closed).  The prototype's `mine` scope filter is still the
      action target — the listview will eventually layer a Stage
      filter on top once we wire saved-view filter state through
      from the seed cards (today the title carries the intent).
    */
    id: 'seed-my-closed-won-opportunities',
    title: 'My Closed-Won Opportunities',
    subtitle: 'Opportunities • Yesterday',
    description: 'Deals you closed-won — historical reference for win patterns.',
    iconUrl: opportunityIconUrl,
    categories: [],
    action: { kind: 'standard', id: 'opportunities', scopeId: 'mine' },
    lastViewedAt: 'Yesterday',
  },
  {
    id: 'seed-my-marketing-leads',
    title: 'My Marketing Leads',
    subtitle: 'Leads • Yesterday',
    description: 'Leads sourced from marketing campaigns.',
    iconUrl: leadIconUrl,
    categories: [],
    action: { kind: 'standard', id: 'leads', scopeId: 'mine' },
    lastViewedAt: 'Yesterday',
  },
  {
    /*
      Renamed away from the generic "My Accounts" so this seed
      doesn't read as a duplicate of the Sales Records pill's
      "My Accounts" card.  "Key Accounts" signals a curated
      strategic subset — the action still routes to the same
      My-scope listview until we wire stage/segment filter
      state through from saved-view seeds.
    */
    id: 'seed-my-key-accounts',
    title: 'My Key Accounts',
    subtitle: 'Accounts • Jun 15, 2026',
    description: 'Strategic accounts on your priority list.',
    iconUrl: accountIconUrl,
    categories: [],
    action: { kind: 'standard', id: 'accounts', scopeId: 'mine' },
    lastViewedAt: 'Jun 15, 2026',
  },
  {
    /*
      Renamed away from the generic "My Leads" so this seed
      doesn't read as a duplicate of the Sales Records pill's
      "My Leads" card.  "Hot Leads" signals a curated subset of
      high-priority leads — same My-scope action target until
      saved-view filter state lands.
    */
    id: 'seed-my-hot-leads',
    title: 'My Hot Leads',
    subtitle: 'Leads • Today',
    description: 'Leads scoring highest on engagement — your top followups.',
    iconUrl: leadIconUrl,
    categories: [],
    action: { kind: 'standard', id: 'leads', scopeId: 'mine' },
    lastViewedAt: 'Today',
  },
  {
    id: 'seed-all-leads',
    title: 'All Leads',
    subtitle: 'Leads • Today',
    description: 'Every lead in your org.',
    iconUrl: leadIconUrl,
    categories: [],
    action: { kind: 'standard', id: 'leads', scopeId: 'all' },
    lastViewedAt: 'Today',
  },
  {
    id: 'seed-all-opportunities',
    title: 'All Opportunities',
    subtitle: 'Opportunities • Today',
    description: 'Every opportunity in flight across your org.',
    iconUrl: opportunityIconUrl,
    categories: [],
    action: { kind: 'standard', id: 'opportunities', scopeId: 'all' },
    lastViewedAt: 'Today',
  },
  ...(longTailByIdOrNull('reports') != null
    ? [
        {
          /*
            Renamed away from the generic "My Reports" so this
            seed doesn't read as a duplicate of the
            Recommendations pill's "My Reports" card.  "Pinned
            Reports" signals the seller's personally-pinned
            subset.
          */
          id: 'seed-my-pinned-reports',
          title: 'My Pinned Reports',
          subtitle: 'Reports • Today',
          description: 'Reports you pinned for quick access.',
          iconUrl: sfIconUrl,
          categories: [] as const,
          action: { kind: 'generic' as const, object: longTailByIdOrNull('reports')! },
          lastViewedAt: 'Today',
        },
      ]
    : []),
  ...(longTailByIdOrNull('tasks') != null
    ? [
        {
          id: 'seed-open-tasks',
          title: 'Open Tasks',
          subtitle: 'Tasks • Jun 14, 2026',
          description: 'Tasks assigned to you that are still open.',
          iconUrl: sfIconUrl,
          categories: [] as const,
          action: { kind: 'generic' as const, object: longTailByIdOrNull('tasks')! },
          lastViewedAt: 'Jun 14, 2026',
        },
      ]
    : []),
]

/*
 * Shared pill chrome — kept as a constant so the dropdown trigger,
 * standard tabs, and long-tail tabs all read with one consistent
 * visual rhythm. Active / inactive class deltas mirror the
 * `ChatFilterPill` (Channels / Chats) in `PrimaryRail`.
 */
const PICKER_PILL_BASE =
  'inline-flex h-7 shrink-0 items-center rounded-full text-[12px] font-semibold leading-4 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand'
const PICKER_PILL_ACTIVE = 'bg-teams-brand text-white'
const PICKER_PILL_INACTIVE =
  'border border-[#e0e0e0] bg-white text-teams-text-primary hover:bg-[#f5f5f5]'

/*
 * Long-tail tab pill — composed of two sibling buttons inside a
 * shared pill chrome so the X close affordance is a real, separately
 * focusable button (nested <button> is invalid HTML). The outer div
 * inherits the same pill base / active / inactive treatment as the
 * standard tabs so the strip reads with one consistent rhythm.
 */
/* -------------------------------------------------------------------------- */
/* All List Views dropdown                                                    */
/* -------------------------------------------------------------------------- */

/*
 * Inline info affordance shown next to the "Search for any type
 * of record" hint in the All List Views switcher.  Hover or
 * focus reveals a small popover with a copy block + a "Learn
 * how to create a Salesforce list" outbound link.  Uses a
 * CSS-only `group-hover` / `group-focus-within` reveal so the
 * popover stays visible while the user moves the cursor down
 * onto the help link without flicker.
 */
function SearchInfoTooltip() {
  /*
   * Portal-rendered + sky-high z-index so the popover floats
   * ABOVE Fluent's `MenuPopover` (which itself ships at z-index
   * `1000000` per Fluent design tokens).  Hover / focus on the
   * info button computes the trigger's `getBoundingClientRect`
   * and positions a `position: fixed` panel into
   * `document.body`.  A short close-delay + hover bridge let
   * the user move the mouse from the (i) icon onto the panel
   * itself (to click the "Learn how to create…" CTA) without
   * the popover flickering closed mid-traverse.
   */
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const closeTimerRef = useRef<number | null>(null)
  const [open, setOpen] = useState(false)
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(null)

  function computeCoords() {
    const rect = triggerRef.current?.getBoundingClientRect()
    if (!rect) return
    setCoords({
      top: rect.bottom + 6,
      left: rect.left + rect.width / 2,
    })
  }

  function clearCloseTimer() {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }

  function openNow() {
    clearCloseTimer()
    computeCoords()
    setOpen(true)
  }

  function scheduleClose() {
    clearCloseTimer()
    closeTimerRef.current = window.setTimeout(() => setOpen(false), 120)
  }

  /*
   * Re-measure on scroll / resize so the popover tracks the
   * trigger if the user scrolls the dropdown body while the
   * tooltip is open.
   */
  useEffect(() => {
    if (!open) return
    const reposition = () => computeCoords()
    window.addEventListener('scroll', reposition, true)
    window.addEventListener('resize', reposition)
    return () => {
      window.removeEventListener('scroll', reposition, true)
      window.removeEventListener('resize', reposition)
    }
  }, [open])

  useEffect(() => () => clearCloseTimer(), [])

  return (
    <span className="relative inline-flex">
      <button
        ref={triggerRef}
        type="button"
        aria-label="More info about searching for a list view"
        onMouseEnter={openNow}
        onMouseLeave={scheduleClose}
        onFocus={openNow}
        onBlur={scheduleClose}
        className="grid size-4 place-items-center rounded text-teams-text-secondary transition-colors hover:text-teams-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
      >
        <Info16Filled className="size-4" aria-hidden />
      </button>
      {open && coords
        ? createPortal(
            <div
              role="tooltip"
              onMouseEnter={openNow}
              onMouseLeave={scheduleClose}
              style={{
                position: 'fixed',
                top: coords.top,
                left: coords.left,
                /*
                 * Translate the popover so it sits centred on
                 * the trigger.  Left-aligned text inside.
                 * `zIndex` is bumped well past Fluent's
                 * `zIndexPopup` (1,000,000) so the popover
                 * always floats above the underlying MenuPopover.
                 */
                transform: 'translateX(-50%)',
                zIndex: 2147483647,
              }}
              className="w-[280px] rounded-md border border-[#e0e0e0] bg-white p-3 text-[12px] leading-4 text-teams-text-primary shadow-[0_8px_24px_rgb(0_0_0/0.18)]"
            >
              {/*
                Layout + copy mirror the {@link SalesCanFindFooter}
                so the tooltip and the page-level help footer
                read as one consistent help affordance:
                  1. Bold heading       — `Can't find the list…`
                  2. Body copy          — `Try searching by name…`
                  3. Hyperlink + glyph  — `Learn how to create…`
                Stacked vertically and centred just like the
                footer; body copy uses `#424242` to keep WCAG AA
                contrast against the white tooltip surface.
              */}
              <div className="flex flex-col items-center gap-1 text-center">
                <p className="font-semibold text-teams-text-primary">
                  Can't find the list you need?
                </p>
                <p className="text-[#424242]">
                  Try searching by name or filter to a specific type of
                  Salesforce list. Or, create a new list in Salesforce.
                </p>
                <a
                  href="https://help.salesforce.com/s/articleView?id=sf.customviews_create_list_view.htm"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-0.5 inline-flex items-center gap-1 text-[12px] font-semibold leading-4 text-teams-brand hover:underline"
                >
                  Learn how to create a Salesforce list
                  <Open16Regular className="size-3.5" aria-hidden />
                </a>
              </div>
            </div>,
            document.body,
          )
        : null}
    </span>
  )
}

function AllListViewsDropdown({
  activeId,
  onSelect,
  active = false,
  onTriggerClick,
}: {
  activeId: string | null
  onSelect: (object: LongTailObject) => void
  /**
   * Visually mark the trigger pill as "active" — used on the
   * landing page where `All List Views` doubles as the default
   * category indicator (brand-fill pill) while still opening
   * the long-tail switcher popover on click.  Defaults to
   * `false` so the listview-mode placement (object picker)
   * stays neutral.
   */
  active?: boolean
  /**
   * Optional click hook — fires before the menu opens.  Lets the
   * caller flip ambient state (e.g. "switch category back to
   * all-list-views") so closing the popover without picking
   * still leaves the user in the matching landing slice.
   */
  onTriggerClick?: () => void
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return LONG_TAIL_OBJECT_CATALOG
    return LONG_TAIL_OBJECT_CATALOG.filter((o) =>
      o.pluralLabel.toLowerCase().includes(q),
    )
  }, [query])

  return (
    <Menu
      open={open}
      onOpenChange={(_, data) => {
        setOpen(data.open)
        if (!data.open) setQuery('')
      }}
      positioning={{ position: 'below', align: 'start' }}
    >
      <MenuTrigger disableButtonEnhancement>
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={onTriggerClick}
          className={`${PICKER_PILL_BASE} gap-1.5 pl-3 pr-2 ${
            active ? PICKER_PILL_ACTIVE : PICKER_PILL_INACTIVE
          }`}
        >
          <span className="truncate">All List Views</span>
          <ChevronDown16Regular className="size-3.5 shrink-0" aria-hidden />
        </button>
      </MenuTrigger>
      <MenuPopover>
        {/*
         * Fluent's `MenuPopover` is just a positioned surface — we
         * render a fully custom body (search input + scroll list)
         * so we get a Salesforce-style switcher instead of the
         * default Fluent `MenuList`. `role="dialog"` keeps screen
         * readers happy with the input + list combo.
         */}
        <div
          role="dialog"
          aria-label="All List Views"
          className="flex w-[280px] flex-col gap-2 p-2"
        >
          <div className="relative">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ex: Account"
              aria-label="Search for any type of record"
              className="h-9 w-full rounded-md border border-teams-border-subtle bg-white px-3 pr-9 text-[14px] leading-5 text-teams-text-primary outline-none placeholder:text-teams-text-secondary focus:border-teams-brand"
            />
            <Search16Regular
              className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-teams-text-secondary"
              aria-hidden
            />
          </div>
          {/*
           * Sub-instruction + info affordance — clicking / hovering
           * the `(i)` opens a small popover that mirrors the
           * Salesforce help inline tip ("Can't find the list you
           * need?") so a user who's confused about why their custom
           * list isn't showing has a fast path to the docs.
           */}
          <div className="flex items-center gap-1 px-1">
            <p className="text-[12px] leading-4 text-teams-text-secondary">
              Search for any type of record
            </p>
            <SearchInfoTooltip />
          </div>
          {/*
            Hairline divider — same horizontal padding as the
            "Search for any type of record" copy above so the
            divider visually delimits the search chrome from the
            list-of-lists scrollable body below.
          */}
          <div className="px-1">
            <div className="h-px bg-teams-border-subtle" aria-hidden />
          </div>
          <div className="max-h-[320px] overflow-y-auto">
            {/*
             * Switcher pitch — bolded one-liner ("Salesforce
             * lists in MS Teams!") frames the dropdown with a
             * friendly headline; the body sits on the next
             * line as muted secondary copy.  The legacy
             * "All List Views" anchor row + "All objects"
             * header were both removed; the leading checkmark
             * on the active long-tail entry below still tells
             * the user which list is currently in view.
             */}
            <div className="px-2 py-1.5 text-[12px] leading-4">
              <p className="font-semibold text-teams-text-primary">
                Salesforce lists in MS Teams!
              </p>
              <p className="mt-0.5 text-teams-text-secondary">
                Pick a list to see what your team is working on, make edits,
                and more.
              </p>
            </div>
            <ul role="list" className="flex flex-col">
              {filtered.map((entry) => {
                const isActive = entry.id === activeId
                return (
                  <li key={entry.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelect(entry)
                        setOpen(false)
                        setQuery('')
                      }}
                      className={`flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-[13px] leading-5 transition-colors hover:bg-teams-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand ${
                        isActive
                          ? 'bg-[#0078d41a] font-semibold text-teams-brand'
                          : 'text-teams-text-primary'
                      }`}
                    >
                      {isActive ? (
                        <Checkmark16Regular
                          className="size-3.5 shrink-0 text-teams-brand"
                          aria-hidden
                        />
                      ) : (
                        <span className="size-3.5 shrink-0" aria-hidden />
                      )}
                      <span className="min-w-0 truncate">{entry.pluralLabel}</span>
                    </button>
                  </li>
                )
              })}
              {filtered.length === 0 ? (
                <li className="px-2 py-3 text-center text-[12px] leading-4 text-teams-text-secondary">
                  No matches
                </li>
              ) : null}
            </ul>
          </div>
        </div>
      </MenuPopover>
    </Menu>
  )
}

/*
 * Inline category dropdown rendered on the listview-mode object
 * picker for the `Sales Records` and `Recommendations` buckets.
 * Mirrors the {@link AllListViewsDropdown} chrome (rounded
 * pill trigger + chevron) but swaps the popover body for a
 * compact list of {@link SalesListCard}s with icon, title, and
 * `Object · count / Viewed today` subtitle.  Clicking a row
 * fires `onPickCard`, which routes through the parent's
 * `handlePickCard` and opens the corresponding listview — same
 * landing path the user would take from the page's card grid.
 *
 * Lets the user pick a Sales Records (Leads / Accounts /
 * Contacts / Opportunities) or Recommendations entry without
 * first navigating back to the landing — the inline dropdown
 * is the in-listview shortcut for both buckets.
 */
/* -------------------------------------------------------------------------- */
/* Generic listview for long-tail objects                                     */
/*                                                                            */
/* When the user picks a long-tail object from the dropdown (e.g. Apex        */
/* Classes, Cadences, Campaigns), the demo doesn't carry seed data so we      */
/* render a stub table with deterministic Name / Created Date / Owner rows.   */
/* `onRowClick` is a no-op — long-tail records have no detail panel.          */
/* -------------------------------------------------------------------------- */

function GenericListView({
  object,
  titleOverride,
  onBack,
}: {
  object: LongTailObject
  titleOverride?: string
  onBack?: () => void
}) {
  /*
   * Memo so the 12 deterministic stub rows aren't regenerated on
   * every re-render (the PRNG is cheap but `SalesforceListView`'s
   * `useMemo` filter step keys off row identity).
   */
  const rows = useMemo(() => generateStubRows(object, 12), [object])
  const columns: ListViewColumn<LongTailStubRow>[] = useMemo(
    () => [
      {
        /*
          Long-tail rows have no record-type icon — the header
          already telegraphs the object (via the Salesforce
          cloud + object plural label) and the icon was
          repeated identically on every row, eating room the
          name needs.  Now just the name text.
        */
        id: 'name',
        /*
          Column header reads `{Record type} Name` (e.g. `Case
          Name`, `Report Name`, `Task Name`) so the primary
          column is unambiguous about the object it represents
          — matches the SLDS / standard-listview convention
          where Name columns are prefixed with the object
          noun.
        */
        label: `${object.label} Name`,
        primary: true,
        /*
          Weight removed (was `2`).  Variable columns share
          leftover space evenly across all listviews — see the
          matching change on the Sales-tab Opportunity Name
          column for the same rationale.
        */
        /*
          Icon-less pill — per Jun 18 design feedback the generic
          Salesforce cloud glyph on every long-tail row read as
          repetitive noise (every row in the listview is the
          same object type; the cloud added no per-row signal).
          Dropped the `iconUrl` so the pill renders text-only;
          the hover record-preview popover keeps its icon since
          that surface is a richer summary card where the
          object glyph still helps anchor identity.
        */
        render: (r) => <ListViewIconCell label={r.name} asPill />,
        tooltip: (r) => r.name,
        recordPreview: (r) => ({
          icon: sfIconUrl,
          name: r.name,
          type: object.label,
          fields: [
            { label: 'Name', value: r.name },
            { label: 'Created Date', value: r.createdDate },
            { label: 'Owner', value: r.owner },
          ],
        }),
      },
      {
        id: 'createdDate',
        label: 'Created Date',
        render: (r) => r.createdDate,
        tooltip: (r) => r.createdDate,
        /*
          `editable: true` flips the cell into an inline `<input>`
          on click — click-out (or Enter) commits, Escape rolls
          back.  No record context behind a Created Date, so the
          cell follows the non-record "edit-in-place" rule the
          rest of the listview obeys.  `editValue` defaults to
          rendering `r.createdDate` so the input pre-fills with
          the displayed value.
        */
        editable: true,
        editKind: 'text',
        editValue: (r) => r.createdDate,
      },
      {
        /*
          Owner reads as a brand-purple underlined hyperlink
          (same `OwnerHyperlink` used by the Sales tab's
          Lead / Contact listviews) instead of the
          {@link OwnerInlinePill} avatar chip — keeps the
          long-tail row visually consistent with the
          standard-tab owner cells.
        */
        id: 'owner',
        label: 'Owner',
        render: (r) => <OwnerHyperlink name={r.owner} />,
        tooltip: (r) => r.owner,
      },
    ],
    [],
  )

  return (
    <SalesforceListView
      ariaLabel={object.pluralLabel}
      columns={columns}
      rows={rows}
      rowKey={(r) => r.id}
      onRowClick={() => {
        /* Long-tail records have no detail panel in the demo. */
      }}
      lastUpdatedAt={LIST_LAST_UPDATED_AT}
      iconUrl={sfIconUrl}
      titleLabel={`My ${object.pluralLabel}`}
      titleOverride={titleOverride}
      /*
        `+ Add {singular}` primary CTA mirrors the standard 4
        listviews so every listview surface — standard or long-
        tail — exposes the same prominent "add a record" entry
        point.  No-op in the prototype (long-tail objects don't
        have a `NewRecordModal` schema yet), but the affordance
        is rendered for visual parity.
      */
      addLabel={`New ${object.label}`}
      onAdd={() => {
        /*
          Prototype-only: long-tail objects don't have a
          `NewRecordModal` registered, so we deliberately no-op
          here rather than wire a fake handler.  The button still
          telegraphs intent and reads as accessible.
        */
      }}
      recordUrl={`https://my.salesforce.com/lightning/o/${object.id}/list`}
      onBack={onBack}
    />
  )
}

/* -------------------------------------------------------------------------- */
/* Stage                                                                      */
/* -------------------------------------------------------------------------- */

/* -------------------------------------------------------------------------- */
/* Alert banner                                                               */
/* -------------------------------------------------------------------------- */

/**
 * Inline info banner shown at the top of the Sales tab when a fresh
 * batch of demo leads has been delivered. Mirrors Microsoft Teams
 * "MessageBar" styling — brand-tint surface, accent vertical bar, and
 * a dismiss button on the right.
 */
function NewLeadsBanner({ count, addedAt, onDismiss }: { count: number; addedAt: string; onDismiss: () => void }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-6 mt-4 flex items-start gap-3 rounded-md border border-teams-brand-tint bg-teams-brand-tint/40 px-4 py-3 text-[13px] leading-5 text-teams-text-primary shadow-[0_1px_2px_rgb(0_0_0/0.04)]"
    >
      <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-teams-brand text-white">
        <Info16Filled className="size-3.5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">
          {count} new {count === 1 ? 'Lead' : 'Leads'} were added to My Leads · {addedAt}
        </p>
        <p className="mt-0.5 text-teams-text-secondary">
          Review the new leads pinned to the top of the listview and reach out before they go cold.
        </p>
      </div>
      <Button
        appearance="subtle"
        size="small"
        icon={<Dismiss16Regular />}
        onClick={onDismiss}
        aria-label="Dismiss alert"
      />
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Landing page (no-list state)                                               */
/* -------------------------------------------------------------------------- */

/*
 * Pill row rendered above the list rows on the landing page and
 * mirrored below the object tab strip when a list is open.
 * The first pill is the `All List Views` long-tail switcher
 * dropdown — clicking opens the popover that lets the user
 * browse / search every Salesforce object (including the long-
 * tail), and also sets the active category back to
 * `all-list-views` so the surface below reverts to the
 * recently-viewed rollup.  Subsequent pills (`Sales Records`,
 * `Recommendations`) toggle the static-grid filter and carry
 * brand fill when active.
 */
function SalesCategoryPills({
  active,
  onChange,
  onSelectLongTail,
  ariaLabel = 'List view category',
  showAllListViewsDropdown = true,
  searching = false,
}: {
  active: SalesCategory
  onChange: (next: SalesCategory) => void
  /**
   * Invoked when the user picks an object from the All List
   * Views popover — the host stage routes this into the
   * standard object-change handler so the listview opens and
   * the recent-card tracker fires.
   */
  onSelectLongTail: (object: LongTailObject) => void
  ariaLabel?: string
  /**
   * Whether to render the All List Views dropdown trigger as
   * the lead pill.  Defaults to true (landing page placement).
   * Set to false when the same dropdown is already present on
   * the listview-mode object picker so the pills row stays
   * non-redundant.  An `All List Views` text-only nav pill is
   * rendered instead so the user can still jump back to the
   * landing's `All List Views` category.
   */
  showAllListViewsDropdown?: boolean
  /**
   * When true, the row is in "search mode" — every pill
   * renders inactive (no brand fill, `aria-selected=false`)
   * regardless of which category id is technically `active`.
   * Picking any pill in this state should clear the search
   * upstream and re-commit to that category as the new
   * active, which the parent's `onChange` is expected to do
   * (see `handleCategoryChange` in {@link SalesLandingPage}).
   */
  searching?: boolean
}) {
  /*
    Effective active id — collapses to `null` during search so
    every pill below reads as inactive in one line, without
    every branch having to AND-mask `searching` separately.
  */
  const effectiveActive: SalesCategory | null = searching ? null : active
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="flex shrink-0 flex-wrap items-center gap-1.5"
    >
      {showAllListViewsDropdown ? (
        <AllListViewsDropdown
          activeId={null}
          onSelect={onSelectLongTail}
          active={effectiveActive === 'all-list-views'}
          onTriggerClick={() => onChange('all-list-views')}
        />
      ) : (
        <button
          type="button"
          role="tab"
          aria-selected={effectiveActive === 'all-list-views'}
          onClick={() => onChange('all-list-views')}
          className={`${PICKER_PILL_BASE} px-3 ${
            effectiveActive === 'all-list-views' ? PICKER_PILL_ACTIVE : PICKER_PILL_INACTIVE
          }`}
        >
          All List Views
        </button>
      )}
      {SALES_CATEGORIES.filter((c) => c.id !== 'all-list-views').map((c) => {
        const selected = c.id === effectiveActive
        return (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(c.id)}
            className={`${PICKER_PILL_BASE} px-3 ${
              selected ? PICKER_PILL_ACTIVE : PICKER_PILL_INACTIVE
            }`}
          >
            {c.label}
          </button>
        )
      })}
    </div>
  )
}

/*
 * Rectangular row card in the landing list.  Layout mirrors the
 * Salesforce-in-Slack lists landing — small brand-tint icon badge
 * on the left, stacked title + `Object · Viewed today` subtitle
 * in the middle, optional trailing star (favorite, prototype-only
 * — toggling is a no-op for now).  Whole row is a single
 * accessible button so keyboard activation routes through the
 * same `onSelect` handler the click path uses.
 *
 * Hosted inside a {@link SalesListCardList} wrapper that adds the
 * shared rounded border + horizontal dividers between rows, so
 * `SalesListCardTile` itself stays bare — the parent owns the
 * outer chrome.
 */
function SalesListCardTile({
  card,
  onSelect,
  isFirst,
}: {
  card: SalesListCard
  onSelect: () => void
  isFirst: boolean
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={`Open ${card.title}`}
      className={`group flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-[#f5f5f5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teams-brand ${
        /*
          Inter-row separator weight bumped from the previous
          hairline `border-[#f0f0f0]` (≈invisible against
          white) to the same `#d6d6d6` weight Fluent 2 uses
          for `colorNeutralStroke1` — reads as a real list
          rule, mirroring the Slack landing's row separation.
        */
        isFirst ? '' : 'border-t border-[#d6d6d6]'
      }`}
    >
      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-teams-brand-tint">
        <img
          src={card.iconUrl}
          alt=""
          aria-hidden
          draggable={false}
          className="size-5 shrink-0 select-none object-contain"
        />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-semibold leading-5 text-teams-text-primary group-hover:text-teams-brand">
          {card.title}
        </p>
        {/*
          Two stacked subtitles — default reads as
          `Object · count` (resting state); hover swaps to
          `Open Salesforce list` (brand color) so the row
          telegraphs its action without an extra trailing
          icon.  `group-hover` on the parent button drives
          both via CSS-only visibility flips so the layout
          stays stable across states.
        */}
        <p className="truncate text-[12px] leading-4 text-teams-text-secondary group-hover:hidden">
          {card.subtitle}
        </p>
        <p className="hidden truncate text-[12px] font-semibold leading-4 text-teams-brand group-hover:block">
          Open Salesforce list
        </p>
      </div>
    </button>
  )
}

/*
 * Lower bound for the landing list's collapsed row count.  The
 * actual count is resolved at runtime by
 * {@link useResponsiveLandingRowCount} based on the available
 * scroll-container height, but we always show at least this
 * many rows so the list reads as substantive on shorter
 * viewports (the See-all CTA + scrollable container handle the
 * overflow case gracefully).
 */
const LIST_CARD_LIST_MIN_COLLAPSED_COUNT = 5

/*
 * Estimated rendered height of a single {@link SalesListCardTile}
 * (px-4 py-3 → 48px content + 12px padding) used to slice the
 * available landing-list space into a row count.  Tracks the
 * tile's `py-3` (12px each) + the inner icon row's intrinsic
 * height (~36px for the 32px icon badge + line-heights).  Kept
 * as a constant so a designer can re-tune it in one place if
 * the tile chrome ever changes.
 */
const LIST_CARD_TILE_HEIGHT_PX = 60

/*
 * Reserved pixel budget below the visible row stack — covers
 * the trailing `See all N lists` / `See less` CTA (≈42px) plus
 * a small breathing margin so the list never butts up against
 * the Can't-find help footer below.
 */
const LIST_CARD_LIST_FOOTER_RESERVE_PX = 56

/**
 * Measure the available height inside the landing's scroll
 * container minus the chrome above the row stack, and return
 * the number of rows that fits in that space (clamped to
 * {@link LIST_CARD_LIST_MIN_COLLAPSED_COUNT}).  Re-runs on
 * viewport resize via `ResizeObserver` so the surface stays
 * responsive — a wider window shows more rows by default,
 * a shorter window collapses to the minimum and surfaces the
 * `See all N lists` affordance.
 */
function useResponsiveLandingRowCount({
  scrollRef,
  chromeRef,
}: {
  scrollRef: React.RefObject<HTMLElement | null>
  chromeRef: React.RefObject<HTMLElement | null>
}): number {
  const [count, setCount] = useState(LIST_CARD_LIST_MIN_COLLAPSED_COUNT)
  useLayoutEffect(() => {
    const scroll = scrollRef.current
    const chrome = chromeRef.current
    if (!scroll || !chrome) return
    function recompute() {
      if (!scroll || !chrome) return
      const scrollRect = scroll.getBoundingClientRect()
      const chromeRect = chrome.getBoundingClientRect()
      const available =
        scrollRect.height - (chromeRect.bottom - scrollRect.top) -
        LIST_CARD_LIST_FOOTER_RESERVE_PX
      const fit = Math.floor(available / LIST_CARD_TILE_HEIGHT_PX)
      setCount(Math.max(LIST_CARD_LIST_MIN_COLLAPSED_COUNT, fit))
    }
    recompute()
    const ro = new ResizeObserver(recompute)
    ro.observe(scroll)
    ro.observe(chrome)
    return () => ro.disconnect()
  }, [scrollRef, chromeRef])
  return count
}

/*
 * Rounded white container that wraps the visible row tiles into
 * a single grouped list.  Mirrors the Slack landing — every row
 * shares one border, with hairline dividers between rows.  Empty
 * state is rendered by the parent so this just owns the chrome.
 *
 * When the total `cards` exceeds the {@link LIST_CARD_LIST_COLLAPSED_COUNT}
 * threshold, the container only renders the first N rows by
 * default and pins a `See all N lists` CTA to the bottom of the
 * card (sticky footer style).  Clicking expands to the full set
 * and the CTA flips to `See less`; clicking again collapses
 * back down.
 */
function SalesListCardList({
  cards,
  onPickCard,
  collapsedCount = LIST_CARD_LIST_MIN_COLLAPSED_COUNT,
}: {
  cards: SalesListCard[]
  onPickCard: (card: SalesListCard) => void
  /**
   * Number of rows shown in the collapsed state.  Resolved by
   * the parent's {@link useResponsiveLandingRowCount} so the
   * list fills the available scroll-area height on tall
   * viewports and collapses to the minimum on short ones.
   * Defaults to the minimum so the list still renders
   * sensibly when the parent doesn't measure.
   */
  collapsedCount?: number
}) {
  const [expanded, setExpanded] = useState(false)
  const overflows = cards.length > collapsedCount
  const visible = expanded ? cards : cards.slice(0, collapsedCount)
  return (
    <div className="overflow-hidden rounded-md border border-[#e0e0e0] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
      {visible.map((card, idx) => (
        <SalesListCardTile
          key={card.id}
          card={card}
          onSelect={() => onPickCard(card)}
          isFirst={idx === 0}
        />
      ))}
      {overflows ? (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="flex w-full items-center justify-center border-t border-[#e0e0e0] bg-[#fafafa] px-4 py-2.5 text-[12px] font-semibold leading-4 text-teams-brand transition-colors hover:bg-[#f0f0f5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teams-brand"
        >
          {expanded ? 'See less' : `See all ${cards.length} lists`}
        </button>
      ) : null}
    </div>
  )
}

/*
 * Compute the row set for the `All List Views` pill — strictly
 * the recently-viewed lists (session FIFO), de-duped on `id`.
 * No catalog padding: if the user has only opened 3 lists this
 * session the rollup shows just those 3.  The stage seeds
 * initial recents from {@link RECENTLY_VIEWED_SEED_CARDS} (12
 * named Salesforce list views) so first paint isn't empty.
 * `SalesListCardList` handles overflow via the trailing
 * `See all N lists` / `See less` CTA — no row-count cap here.
 *
 * Each entry's subtitle is rewritten to the canonical
 * `{Record type} • {last viewed date}` shape (see
 * {@link recentSubtitle}) so the section reads uniformly even
 * when the source card carries a per-record-count subtitle
 * (e.g. `Leads · 18 records` from the static Sales Records
 * catalog).
 */
function computeAllListViewsRows(recentCards: SalesListCard[]): SalesListCard[] {
  const seen = new Set<string>()
  const out: SalesListCard[] = []
  for (const card of recentCards) {
    if (seen.has(card.id)) continue
    seen.add(card.id)
    out.push({ ...card, subtitle: recentSubtitle(card) })
  }
  return out
}

/*
 * Landing page rendered when the Sales tab first mounts (no list
 * selected yet) and whenever the user clicks a category pill
 * from inside a listview.  Pattern mirrors the Salesforce-in-
 * Slack lists landing (search + divider + category filters +
 * card grid + "View more") but adapted to Teams Fluent 2
 * chrome.  The first 8 cards in the active category render in a
 * responsive grid; if the active category carries more than 8
 * cards a "View more" CTA expands the grid to the full set.
 */
/*
 * Section label rendered between the filter pills and the list
 * card container.  Copy adapts to the active category so the
 * surface always identifies what's below — "Recently viewed"
 * under All List Views (the default), and the matching pill
 * label for the static-filter categories.  The bare "Recently
 * viewed" copy (no trailing "lists" word) reads as the eyebrow
 * pattern from Slack's Salesforce landing — the word "lists"
 * would be redundant given the page-level title and the row
 * card content carry that context already.
 */
function listSectionLabel(category: SalesCategory): string {
  switch (category) {
    case 'all-list-views':
      return 'Recently viewed'
    case 'recommendations':
      return 'Recommendations'
  }
}

function SalesLandingPage({
  category,
  onCategoryChange,
  recentCards,
  onPickCard,
  onSelectLongTail,
}: {
  category: SalesCategory
  onCategoryChange: (next: SalesCategory) => void
  recentCards: SalesListCard[]
  onPickCard: (card: SalesListCard) => void
  onSelectLongTail: (object: LongTailObject) => void
}) {
  const [query, setQuery] = useState('')
  /*
   * Search input autofocus on mount so the keyboard caret lives
   * inside the search field every time the user lands on /
   * returns to the landing page.  `useRef` + `useLayoutEffect`
   * (instead of HTML5 `autoFocus`) so re-mounting through the
   * Teams app strip (which can defer paint) still focuses on
   * the next paint instead of silently dropping the request.
   */
  const searchRef = useRef<HTMLInputElement | null>(null)
  useEffect(() => {
    searchRef.current?.focus()
  }, [])

  /*
   * Refs feeding {@link useResponsiveLandingRowCount} — measures
   * the scroll container's available height minus the chrome
   * above the row stack (title + search + divider + pills +
   * section label) and translates that into the number of rows
   * to surface in the collapsed state.  Result auto-tunes on
   * viewport resize so the list always fills the visible area
   * with breathing room above the help footer.
   */
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const chromeRef = useRef<HTMLDivElement | null>(null)
  const responsiveCollapsedCount = useResponsiveLandingRowCount({
    scrollRef,
    chromeRef,
  })

  /*
   * `searching` is true the moment the user types anything into
   * the search input — it's the single switch that flips the
   * landing from its category-filtered card grid into the
   * "Search results" mode (no active category pill, label reads
   * "Search results", visible cards are matched across the full
   * canonical catalog instead of the active category bucket).
   * Cleared by either deleting the search text OR clicking a
   * category pill (see {@link handleCategoryChange}).
   */
  const searching = query.trim().length > 0

  /*
   * Compute the visible card set.
   *
   *   - Not searching: filter by active category.  `all-list-
   *     views` reads strictly from session recents (the surface
   *     honestly reflects what the user has opened, seeded with
   *     the 4 standard objects upstream so first paint isn't
   *     empty); the static buckets pull from the canonical
   *     `SALES_LANDING_CARDS` catalog so a card tagged with
   *     multiple categories appears in both.
   *   - Searching: ignore the category filter entirely and
   *     match against the full catalog.  Search is a sibling
   *     mode to "pick a category", not a sub-mode inside one,
   *     so typing "lead" finds every Lead-flavored list across
   *     Sales Records AND Recommendations without the user
   *     having to predict which bucket the list lives in.
   */
  const visibleCards = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) {
      if (category === 'all-list-views') return computeAllListViewsRows(recentCards)
      return SALES_LANDING_CARDS.filter((c) => c.categories.includes(category))
    }
    /*
      Search reads from the expanded `SALES_SEARCHABLE_CARDS`
      catalog (standard-object scope variants + curated landing
      cards) so typing "contact" surfaces every canonical
      Salesforce saved view (All Contacts / Active Contacts /
      My Team's Contacts / My Contacts) instead of only the
      single curated `My Contacts` card.  Same match rule as
      before — case-insensitive substring across title /
      subtitle / description.
    */
    return SALES_SEARCHABLE_CARDS.filter((c) =>
      [c.title, c.subtitle, c.description].some((field) =>
        field.toLowerCase().includes(q),
      ),
    )
  }, [category, query, recentCards])

  /*
   * Picking a category pill while a search is active should
   * commit to the category and reset the query in one go — the
   * search-results mode and the category filter are mutually
   * exclusive, so leaving the search string around after the
   * user explicitly committed to a category would re-narrow
   * the resulting card list against the user's expectation.
   */
  function handleCategoryChange(next: SalesCategory) {
    setQuery('')
    onCategoryChange(next)
  }

  return (
    <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
      {/*
        Inner container mirrors {@link AgentforceStage}'s hero
        chrome (`mx-auto w-full max-w-[760px] px-6 …`) so the
        landing aligns horizontally with the Agentforce surface —
        the user can flip between tabs without the content
        jumping left/right.  Top/bottom padding stays closer to
        the canvas edge (`pt-6 pb-6`) — bottom is less since the
        sticky `Can't find the list?` footer (rendered outside
        this scroll area at the stage level) carries its own
        chrome below.
      */}
      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-4 px-6 pt-6 pb-6">
        {/*
          Chrome wrapper — collects everything above the row
          stack (title + search + divider + pills + section
          label) under a single ref so the responsive row-count
          hook can measure the chrome height in one DOM read
          per resize event.  Inner `gap-4 flex flex-col` keeps
          the same vertical rhythm the parent's `gap-4` used
          to enforce on flat children, so the visual layout is
          unchanged.
        */}
        <div ref={chromeRef} className="flex flex-col gap-4">
          {/*
            Page title sized to match {@link AgentforceStage}'s
            "New Conversation" header (`text-[13px] font-semibold
            leading-5 text-[#242424]`) so the title scale is
            consistent across the Salesforce app's tabs — Lists
            and Agentforce share the same header rhythm.
          */}
          <h1 className="text-[13px] font-semibold leading-5 text-[#242424]">
            Salesforce lists
          </h1>

          <div className="relative">
            <input
              ref={searchRef}
              /*
                `type="text"` (not `"search"`) — the native
                WebKit/Chromium clear button on `type="search"`
                only paints on hover/focus AND inconsistently
                across browsers, which made the "clear" affordance
                hard to discover.  Swapped to `text` + an inline
                custom `Dismiss16Regular` button below so the
                clear control is always visible while there's a
                query, brand-tinted on hover, and keyboard-
                reachable.
              */
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for a list by name"
              aria-label="Search for a list by name"
              /*
                Focus state ramps both the border (to brand) AND
                a soft brand-tinted ring via box-shadow so the
                purple active state reads even against the white
                canvas — matches the Fluent 2 "accent-tinted
                focus" pattern on text fields.  `pr-10` reserves
                room for the inline clear button so typed text
                never collides with the × glyph.
              */
              className="h-10 w-full rounded-md border border-teams-border-subtle bg-white pl-10 pr-10 text-[14px] leading-5 text-teams-text-primary outline-none placeholder:text-teams-text-secondary focus:border-teams-brand focus:shadow-[0_0_0_2px_rgba(91,95,199,0.35)]"
            />
            <Search16Regular
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-teams-text-secondary"
              aria-hidden
            />
            {/*
              Inline clear affordance — only rendered while the
              query is non-empty so an empty input doesn't carry
              a misleading dismiss control.  Custom button (vs
              relying on `type="search"`'s native ×) so the
              control is always visible, brand-tinted on hover,
              and keyboard-reachable.  Clicking returns focus
              to the input so the user can immediately keep
              typing without a second click.
            */}
            {query.length > 0 ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setQuery('')
                  searchRef.current?.focus()
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex size-6 items-center justify-center rounded-full text-teams-text-secondary transition-colors hover:bg-[#f0f0f0] hover:text-teams-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
              >
                <Dismiss16Regular className="size-4" aria-hidden />
              </button>
            ) : null}
          </div>

          {/*
            Darker hairline divider (#c8c8c8) — the previous
            `bg-teams-border-subtle` (#f0f0f0) blended into the
            white canvas, making the search + filter chrome read
            as a single un-delimited stack.  `my-2` extends the
            breathing room around the rule a tick beyond the
            parent's `gap-4` rhythm so the search input and the
            filter pills don't read as visually crowded against
            the divider.
          */}
          <div className="my-2 h-px bg-[#c8c8c8]" aria-hidden />

          {/*
            Filter row — `All List Views` leads as a dropdown
            trigger (long-tail switcher popover) AND as the
            default category indicator (brand-fill when active).
            The two static-filter pills follow on the right.
            When `searching` is true the pills suppress their
            active state so the user reads the row as "no
            category committed; you're in search mode" —
            picking any pill clears the search and commits to
            that category via {@link handleCategoryChange}.
          */}
          <div className="flex flex-wrap items-center gap-2">
            <SalesCategoryPills
              active={category}
              onChange={handleCategoryChange}
              onSelectLongTail={onSelectLongTail}
              searching={searching}
            />
          </div>

          {/*
            Section label between the filter row and the list
            container.  Resting state names the active category
            ("Recently viewed" / "Sales Records" /
            "Recommendations"); search mode replaces it with
            "Search results (N)" — count rendered with
            `font-normal` (un-bold) so it matches the listview
            header pattern ("Contacts (78)" — record type bold,
            count plain) and reads as a soft pagination hint
            rather than competing with the section label.
          */}
          <p className="text-[12px] font-semibold leading-4 text-teams-text-secondary">
            {searching ? (
              <>
                Search results{' '}
                <span className="font-normal">({visibleCards.length})</span>
              </>
            ) : (
              listSectionLabel(category)
            )}
          </p>
        </div>

        {visibleCards.length > 0 ? (
          <SalesListCardList
            cards={visibleCards}
            onPickCard={onPickCard}
            collapsedCount={responsiveCollapsedCount}
          />
        ) : (
          <div className="rounded-md border border-dashed border-[#e0e0e0] bg-white px-4 py-10 text-center">
            <p className="text-[13px] font-semibold leading-5 text-teams-text-primary">
              {searching
                ? `No lists match "${query.trim()}"`
                : category === 'all-list-views'
                  ? 'No recently viewed lists yet'
                  : 'No lists in this category'}
            </p>
            <p className="mt-1 text-[12px] leading-4 text-teams-text-secondary">
              {searching
                ? 'Try a different search term or pick a category below to browse all lists.'
                : category === 'all-list-views'
                  ? 'Open a list from Recommendations and it will land here.'
                  : 'Switch categories or create a new list in Salesforce.'}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

/*
 * Sticky help footer mirroring the Salesforce-in-Slack landing
 * copy — gives the user an out when their custom list isn't in
 * the row set (search, switch categories, or click through to
 * the docs).  Rendered at the stage level (outside the
 * landing's scroll area + outside the listview chrome) so it
 * stays pinned to the bottom of the Sales tab regardless of
 * which view is active.  Hyperlink opens the Salesforce help
 * center entry on list-view creation.
 */
function SalesCanFindFooter() {
  return (
    /*
      Footer sits ON the canvas (`bg-transparent`) instead of
      its own white card so the rail reads as a quiet helper
      message, not a competing surface.  Top divider was
      removed per latest pass — the footer now floats on the
      canvas surface without a chrome line above it.  Body
      copy stepped up from `text-secondary` to a darker
      `#424242` (Fluent 2 `colorNeutralForeground2`) to keep
      WCAG AA contrast against the grey canvas.
    */
    <div className="shrink-0 bg-transparent px-6 py-3">
      <div className="mx-auto flex w-full max-w-[760px] flex-col items-center gap-1 text-center">
        <p className="text-[12px] font-semibold leading-4 text-teams-text-primary">
          Can't find the list you need?
        </p>
        <p className="text-[12px] leading-4 text-[#424242]">
          Try searching by name or filter to a specific type of Salesforce
          list. Or, create a new list in Salesforce.
        </p>
        <a
          href="https://help.salesforce.com/s/articleView?id=sf.customviews_create_list_view.htm"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-0.5 inline-flex items-center gap-1 text-[12px] font-semibold leading-4 text-teams-brand hover:underline"
        >
          Learn how to create a Salesforce list
          <Open16Regular className="size-3.5" aria-hidden />
        </a>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Stage                                                                      */
/* -------------------------------------------------------------------------- */

type SalesforceSalesStageProps = {
  /**
   * Extra "newly added" Leads injected to the top of the My Leads
   * listview. Threaded down from {@link TeamsChrome} so they persist
   * across tab/nav changes. Empty array when no Sales alert has been
   * simulated.
   */
  extraNewLeads?: SalesListLead[]
  /** When true, renders the dismissible "N new Leads were added" banner. */
  salesAlertVisible?: boolean
  /** Optional pre-formatted "May 8, 2026" date for the banner copy. */
  salesAlertAddedAt?: string
  /** Invoked when the user dismisses the banner. */
  onDismissSalesAlert?: () => void
  /**
   * When set, forces the left-rail to land on this object on first
   * mount / change (e.g. "leads" after the user clicks "Open in
   * Salesforce" from the Activity adaptive card).
   *
   * Accepts either:
   *   - a bare `SalesObjectId` for the "pin to default scope"
   *     case (`leads` lands on the My Leads default), or
   *   - a richer `{ id, scopeId?, listLabel? }` shape for deep
   *     links that need to pre-select a non-default scope and
   *     re-title the listview header (e.g. the "Julie Sweet's
   *     Sweet Day" walkthrough's Scene 6 pins the Opportunities
   *     object at `closing-this-week` scope with the
   *     "Opportunities Closing This Week" label).  Pass-through
   *     to `setActiveObject` so the existing card-pick code path
   *     and the deep-link path land on the same render shape.
   */
  pinnedObject?: ExternalPinnedSalesObject
  /** Notified after the pinned object is consumed so the parent can clear the request. */
  onPinnedObjectConsumed?: () => void
  /**
   * Invoked when the user picks "Add {object}" from any listview's
   * overflow `…` menu. The parent (typically `SalesforceAppStage`)
   * opens the shared `NewRecordModal` with the matching object
   * pre-selected.
   */
  onRequestAddRecord?: (object: SalesObjectId) => void
}

/**
 * Salesforce → "Sales" tab content. Renders a left rail of object
 * navigation (Accounts / Contacts / Leads / Opportunities) and a
 * matching Microsoft Teams styled listview/table on the right. Each
 * row is a clickable button that opens the existing right-rail record
 * detail panel (`Salesforce*DetailPanel`), reusing the same chrome
 * the chat-side adaptive cards open.
 *
 * Pixel-port reference: Figma 59120:73852 (layout) + 59451:73786
 * (listview content).
 */
export function SalesforceSalesStage({
  extraNewLeads,
  salesAlertVisible,
  salesAlertAddedAt,
  onDismissSalesAlert,
  pinnedObject,
  onPinnedObjectConsumed,
  onRequestAddRecord,
}: SalesforceSalesStageProps = {}) {
  const initialPinnedId = pinnedObject
    ? externalPinnedSalesObjectId(pinnedObject)
    : null
  const initialPinnedScopeId =
    pinnedObject && typeof pinnedObject !== 'string' ? pinnedObject.scopeId : undefined
  const initialPinnedLabel =
    pinnedObject && typeof pinnedObject !== 'string' ? pinnedObject.listLabel : undefined
  const [activeObject, setActiveObject] = useState<ActiveSalesObject>({
    kind: 'standard',
    id: initialPinnedId ?? 'leads',
    scopeId: initialPinnedScopeId,
    listLabel: initialPinnedLabel,
  })
  const [detail, setDetail] = useState<DetailPanel | null>(null)
  const [lastConsumedPinnedObject, setLastConsumedPinnedObject] =
    useState<ExternalPinnedSalesObject | null>(pinnedObject ?? null)
  /*
   * Sales tab view mode — `'landing'` shows the card-grid landing
   * page (no list selected), `'listview'` shows the canonical
   * picker + listview chrome.  Default lands on the landing
   * page UNLESS the parent threaded `pinnedObject` (e.g. via the
   * Activity → Sales alert flow), in which case we open the
   * matching listview directly — the user came in via a deep
   * link so blocking them with the landing would be hostile.
   */
  const [view, setView] = useState<'landing' | 'listview'>(
    pinnedObject ? 'listview' : 'landing',
  )
  /*
   * Default landing category — `All List Views` shows up to 10
   * lists with recently-viewed (per session) prioritized and the
   * catalog filling the remainder so the surface always has
   * content on first paint.
   */
  const [category, setCategory] = useState<SalesCategory>('all-list-views')
  /*
   * Recently-opened lists — populated each time the user picks a
   * card from the landing or a tab from the picker.  FIFO, capped
   * at 20 so the All List Views rollup never trims the 12-entry
   * seed.  De-dupes on `id` so re-opening the same list bumps it
   * to the front instead of stacking duplicates.  Seeded with
   * {@link RECENTLY_VIEWED_SEED_CARDS} (named Salesforce list
   * views — All Contacts / Recently Viewed Contacts / My Open
   * Cases / …) so the landing's `All List Views` rollup reads
   * as a real "12 lists you've been browsing" set on first paint
   * and exercises the `See all 12 lists` / `See less` affordance
   * without the user having to open anything yet.
   */
  const [recentCards, setRecentCards] = useState<SalesListCard[]>(
    () => RECENTLY_VIEWED_SEED_CARDS,
  )

  function pushRecent(card: SalesListCard) {
    /*
      Stamp `lastViewedAt: 'Today'` on every pushed card so the
      Recently viewed rollup's `{Record type} • {last viewed
      date}` subtitle reads consistently — without this the
      transform would fall back to "Today" but seed cards with
      older lastViewedAt values would persist their stale dates
      even after a fresh open this session.
    */
    const stamped: SalesListCard = { ...card, lastViewedAt: 'Today' }
    setRecentCards((prev) => {
      const without = prev.filter((c) => c.id !== stamped.id)
      return [stamped, ...without].slice(0, 20)
    })
  }

  /*
   * Adjust state on prop change — when the parent surfaces a freshly
   * delivered Sales alert via `pinnedObject`, jump the picker to
   * the matching standard object (typically Leads). Following the
   * React "Adjusting some state when a prop changes" pattern (state
   * setter called inline during render with a guard derived from
   * props + state) so we don't pay the cost of an effect + cascading
   * render.
   * See: https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes
   */
  if (pinnedObject && pinnedObject !== lastConsumedPinnedObject) {
    setLastConsumedPinnedObject(pinnedObject)
    setActiveObject({
      kind: 'standard',
      id: externalPinnedSalesObjectId(pinnedObject),
      scopeId:
        typeof pinnedObject !== 'string' ? pinnedObject.scopeId : undefined,
      listLabel:
        typeof pinnedObject !== 'string' ? pinnedObject.listLabel : undefined,
    })
    setDetail(null)
    /*
     * Pinned-object deep links bypass the landing page — the user
     * navigated in from somewhere with intent (e.g. the Activity
     * adaptive card's "Open in Salesforce") so dropping them on
     * the card grid would feel like an extra hop.
     */
    setView('listview')
  }
  useEffect(() => {
    if (lastConsumedPinnedObject && lastConsumedPinnedObject === pinnedObject) {
      onPinnedObjectConsumed?.()
    }
  }, [lastConsumedPinnedObject, pinnedObject, onPinnedObjectConsumed])

  function handleObjectChange(next: ActiveSalesObject) {
    setActiveObject(next)
    setDetail(null)
    setView('listview')
    /*
     * Mirror the pick into the landing-page "Recent" bucket so
     * jumping back to the landing surface (via a category pill or
     * the tab strip's All List Views switcher) shows the user's
     * actual session history rather than a curated demo set.
     */
    const matchingCard = SALES_LANDING_CARDS.find(
      (c) =>
        (c.action.kind === 'standard' &&
          next.kind === 'standard' &&
          c.action.id === next.id) ||
        (c.action.kind === 'generic' &&
          next.kind === 'generic' &&
          c.action.object.id === next.object.id),
    )
    if (matchingCard) {
      pushRecent(matchingCard)
    } else if (next.kind === 'generic') {
      /*
        Long-tail objects that don't have a curated card synthesize
        a minimal `SalesListCard` on the fly so the All List Views
        rollup still surfaces them — title becomes the plural
        label, icon falls back to the Salesforce cloud.  No
        explicit category tag (categories drives the static-grid
        filter; recents are interleaved separately).
      */
      pushRecent({
        id: `synth-${next.object.id}`,
        title: `My ${next.object.pluralLabel}`,
        subtitle: `${next.object.pluralLabel} • Today`,
        description: `Your ${next.object.pluralLabel.toLowerCase()} list.`,
        iconUrl: sfIconUrl,
        categories: [],
        action: { kind: 'generic', object: next.object },
        lastViewedAt: 'Today',
      })
    }
  }

  /*
   * Landing-page card click — opens the corresponding listview by
   * deferring to {@link handleObjectChange}, which handles tab
   * spawning + recent tracking + view transition in one place.
   * Threads the card's `title` through as `listLabel` so the
   * listview's header echoes the picked-card name verbatim
   * (e.g. "All Contacts" instead of the scope+title default
   * "My Contacts").
   */
  function handlePickCard(card: SalesListCard) {
    if (card.action.kind === 'standard') {
      handleObjectChange({
        kind: 'standard',
        id: card.action.id,
        listLabel: card.title,
        /*
          Forward the action's `scopeId` (set on search-only
          variant cards like "All Contacts" / "My Team's
          Contacts") so the listview mounts at the matching
          scope — without this the header would say "All
          Contacts" but the rows would still be the user's My
          slice, creating a visible mismatch.
        */
        scopeId: card.action.scopeId,
      })
    } else {
      handleObjectChange({
        kind: 'generic',
        object: card.action.object,
        listLabel: card.title,
      })
    }
  }

  /*
   * Add-record handler — opens the shared `NewRecordModal` hosted
   * by the parent `SalesforceAppStage` with the matching object
   * pre-selected. Falls back to a no-op when no parent handler is
   * wired (e.g. in storybook / test contexts).
   */
  const handleAddRecord = (object: SalesObjectId) => () => {
    onRequestAddRecord?.(object)
  }

  const newLeadsCount = extraNewLeads?.length ?? 0
  /*
   * After a Sales alert fires, the My Leads listview swaps over to
   * the freshly delivered batch of newly-created Leads (each
   * tagged with the inline `NEW · Added <date>` pill).
   */
  const leadsRows = newLeadsCount > 0 ? extraNewLeads! : SAMPLE_LEADS

  /*
    Background flips from the canvas grey (used on the Lists
    landing for surface delimiting) to plain white in listview
    mode — the listview is now chromeless (no card border /
    shadow), so painting the page white keeps the column-header
    row + body rows reading as one contiguous surface instead
    of competing with a canvas tint behind them.
  */
  const bgClass = view === 'landing' ? 'bg-teams-canvas' : 'bg-white'
  /*
    `goBackToLanding` resets the user to the Lists landing page
    AND clears any open side-panel detail so a fresh nav reads
    as a clean reset.  Passed to every chromeless listview as
    its `onBack` handler so the leading `←` chevron routes
    consistently regardless of which listview is active.
  */
  function goBackToLanding() {
    setView('landing')
    setDetail(null)
  }
  /*
    Cross-record open helper — clicking the Account Name pill
    on a Contact or Opportunity row opens the matching Account
    side panel rather than the row's own panel.  Resolves the
    visible name to a `SAMPLE_ACCOUNTS` row (case- and
    whitespace-insensitive) and seeds the detail panel; when no
    seeded account matches (long-tail opportunities like
    `O-70007 NTO Store 201 - Enterprise Plan` whose account
    isn't yet in `SAMPLE_ACCOUNTS`), we synthesize a lightweight
    stub `SalesforceAccountCard` so the side panel still opens
    with the visible name as a stand-in.  This keeps the
    cross-record click feeling alive across the entire listview
    catalogue rather than silently no-op'ing on records we
    haven't seeded yet.  Wired into ContactsListView and
    OpportunitiesListView via `onOpenAccountByName`.
  */
  function openAccountByName(name: string, fallbackUrl?: string) {
    const target = name.trim().toLowerCase()
    const match = SAMPLE_ACCOUNTS.find(
      (a) => a.name.trim().toLowerCase() === target,
    )
    if (match) {
      setDetail({ kind: 'account', record: match.panel })
      return
    }
    /*
      Synthesised fallback — when the visible Account name (e.g.
      `NTO Store 201` on an Opportunity row, `Datanet, Inc.` on a
      Contact row) isn't one of the 5 curated `SAMPLE_ACCOUNTS`
      entries, we still want the cross-record click to open a
      *populated* Account panel rather than a near-empty one with
      em-dash placeholders in every FieldRow.  We derive the
      panel from a deterministic hash of the trimmed name so the
      same click always opens the same panel (and re-opens with
      the user's prior edits intact when the parent's edit hook
      keys off the synth id).  Industry / Type / Revenue /
      Employees / phone area code / billing state cycle through
      preset palettes; owner stays as the current demo user.
    */
    const slug = target.replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    const synthHash = synthesisedHash(target)
    setDetail({
      kind: 'account',
      record: synthesiseAccountPanel(name.trim(), slug, synthHash, fallbackUrl),
    })
  }
  return (
    <div className={`flex min-h-0 min-w-0 flex-1 overflow-hidden ${bgClass}`}>
      <div className={`flex min-h-0 min-w-0 flex-1 overflow-hidden ${bgClass}`}>
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          {view === 'landing' ? (
            <SalesLandingPage
              category={category}
              onCategoryChange={setCategory}
              recentCards={recentCards}
              onPickCard={handlePickCard}
              onSelectLongTail={(object) =>
                handleObjectChange({ kind: 'generic', object })
              }
            />
          ) : (
            <>
              {salesAlertVisible && newLeadsCount > 0 ? (
                <NewLeadsBanner
                  count={newLeadsCount}
                  addedAt={salesAlertAddedAt ?? 'today'}
                  onDismiss={() => onDismissSalesAlert?.()}
                />
              ) : null}

              {/*
                Listview viewport — fully chromeless now.  The
                listview header (back arrow + icon + title +
                CTAs) and the data table both render flat against
                the page's white background, with no inner card
                border / shadow / rounded chrome separating
                them.  The horizontal object picker (All List
                Views / Sales Records / Recommendations + active
                standard pill) is intentionally absent: the back
                arrow embedded in the listview header is the
                single, unambiguous path back to the Lists
                landing.  Adjacent dropdowns to jump between
                lists were also removed — the landing is the
                hub for switching views.
              */}
              {/*
                Listview parent — Jun 18 redesign:
                `overflow-hidden flex flex-col` instead of
                `overflow-y-auto`.  The full scroll moved into
                the listview's table body so the pagination
                pinning that used to live below the scroll
                (out of view until the user scrolled to the
                bottom) now sits as a sticky footer at the
                bottom of the bordered card, with only the
                rows scrolling above it.  Padding (`px-6 pt-2
                pb-2`) is unchanged so the card chamfer + edge
                gutters stay identical to the previous layout.
              */}
              <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-6 pt-2 pb-2">
                {activeObject.kind === 'standard' && activeObject.id === 'accounts' ? (
                  <AccountsListView
                    rows={SAMPLE_ACCOUNTS}
                    onRowClick={(a) => setDetail({ kind: 'account', record: a.panel })}
                    onAdd={handleAddRecord('accounts')}
                    activeRowKey={detail?.kind === 'account' ? detail.record.id : undefined}
                    titleOverride={activeObject.listLabel}
                    initialScopeId={activeObject.scopeId}
                    onBack={goBackToLanding}
                    /*
                      `key` includes the scope id so picking a
                      different scope variant from the landing
                      (e.g. "My Contacts" → "All Contacts")
                      remounts the listview, resetting its
                      internal scope `useState` to the new
                      seed.  Same listview / same data — just
                      a clean re-init for the scope swap.
                    */
                    key={`accounts-${activeObject.scopeId ?? 'default'}`}
                  />
                ) : null}
                {activeObject.kind === 'standard' && activeObject.id === 'contacts' ? (
                  <ContactsListView
                    rows={SAMPLE_CONTACTS}
                    onRowClick={(c) => setDetail({ kind: 'contact', record: c.panel })}
                    onOpenAccountByName={openAccountByName}
                    onAdd={handleAddRecord('contacts')}
                    activeRowKey={detail?.kind === 'contact' ? detail.record.id : undefined}
                    titleOverride={activeObject.listLabel}
                    initialScopeId={activeObject.scopeId}
                    onBack={goBackToLanding}
                    key={`contacts-${activeObject.scopeId ?? 'default'}`}
                  />
                ) : null}
                {activeObject.kind === 'standard' && activeObject.id === 'leads' ? (
                  <LeadsListView
                    rows={leadsRows}
                    onRowClick={(l) => setDetail({ kind: 'lead', record: l.panel })}
                    onAdd={handleAddRecord('leads')}
                    activeRowKey={detail?.kind === 'lead' ? detail.record.id : undefined}
                    titleOverride={activeObject.listLabel}
                    initialScopeId={activeObject.scopeId}
                    onBack={goBackToLanding}
                    key={`leads-${activeObject.scopeId ?? 'default'}`}
                  />
                ) : null}
                {activeObject.kind === 'standard' && activeObject.id === 'opportunities' ? (
                  <OpportunitiesListView
                    rows={SAMPLE_OPPORTUNITIES}
                    onRowClick={(o) => setDetail({ kind: 'opportunity', record: o.panel })}
                    onOpenAccountByName={openAccountByName}
                    onAdd={handleAddRecord('opportunities')}
                    activeRowKey={detail?.kind === 'opportunity' ? detail.record.id : undefined}
                    titleOverride={activeObject.listLabel}
                    initialScopeId={activeObject.scopeId}
                    onBack={goBackToLanding}
                    key={`opportunities-${activeObject.scopeId ?? 'default'}`}
                  />
                ) : null}
                {activeObject.kind === 'generic' ? (
                  <GenericListView
                    object={activeObject.object}
                    titleOverride={activeObject.listLabel}
                    onBack={goBackToLanding}
                  />
                ) : null}
              </div>
            </>
          )}

          {/*
            Sticky help footer — landing-only.  Hidden when the
            user is inside a list view (the listview's pagination
            footer is already the bottom rail there and the help
            copy reads as redundant once the user has picked a
            list).  Rendered outside the branch above so the
            footer animation / stacking context is stable.
          */}
          {view === 'landing' ? <SalesCanFindFooter /> : null}
        </div>

        {detail?.kind === 'account' ? (
          <SalesforceAccountDetailPanel
            account={detail.record}
            onClose={() => setDetail(null)}
            /*
             * Confirm changes: project the patch back onto the
             * in-flight detail record so the panel re-renders
             * with the saved values once `usePanelEdits` clears.
             * Listview round-trip is intentionally skipped — the
             * Sales tab's data is server-faked and a true sync
             * would require regenerating the demo dataset.
             */
            onSaveChanges={(patch) =>
              setDetail((prev) =>
                prev?.kind === 'account'
                  ? { kind: 'account', record: applyAccountPatch(prev.record, patch) }
                  : prev,
              )
            }
          />
        ) : null}
        {detail?.kind === 'contact' ? (
          <SalesforceContactDetailPanel
            contact={detail.record}
            onClose={() => setDetail(null)}
            onSaveChanges={(patch) =>
              setDetail((prev) =>
                prev?.kind === 'contact'
                  ? { kind: 'contact', record: applyContactPatch(prev.record, patch) }
                  : prev,
              )
            }
          />
        ) : null}
        {detail?.kind === 'lead' ? (
          <SalesforceLeadDetailPanel
            lead={detail.record}
            onClose={() => setDetail(null)}
            onSaveChanges={(patch) =>
              setDetail((prev) =>
                prev?.kind === 'lead'
                  ? { kind: 'lead', record: applyLeadPatch(prev.record, patch) }
                  : prev,
              )
            }
          />
        ) : null}
        {detail?.kind === 'opportunity' ? (
          <SalesforceOpportunityDetailPanel
            opportunity={detail.record}
            onClose={() => setDetail(null)}
            onSaveChanges={(patch) =>
              setDetail((prev) =>
                prev?.kind === 'opportunity'
                  ? { kind: 'opportunity', record: applyOpportunityPatch(prev.record, patch) }
                  : prev,
              )
            }
          />
        ) : null}
      </div>
    </div>
  )
}
