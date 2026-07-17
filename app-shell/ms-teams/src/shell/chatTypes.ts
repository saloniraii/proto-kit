import type { TableauUnfurlPreview } from '../lib/tableauCloudCore'

export type SalesforceLeadStatus = 'New' | 'Working' | 'Qualified' | 'Unqualified'

export type SalesforceLeadRating = 'Hot' | 'Warm' | 'Cold'

export type SalesforceLeadDecisionTimeframe = '1-3 Months' | '3-6 Months' | '6-12 Months' | '12+ Months'

/** Inline Salesforce Lead unfurl card payload (Figma 59368:170982). */
export type SalesforceLeadCard = {
  id: string
  /**
   * Full display name — used as the card title. Optional when both
   * `firstName` and `lastName` are provided (the title falls back to
   * `${firstName} ${lastName}`).
   */
  name: string
  /**
   * Split name parts. The Slack-style Lead unfurl renders the first
   * two fields in the body as `First Name` and `Last Name`, so the
   * card prefers these explicit fields over splitting `name` on
   * whitespace. Optional — falls back to a `name.split(' ', 2)` split
   * when not provided.
   */
  firstName?: string
  lastName?: string
  /** Honorific shown in the right-rail Lead detail panel ("Mr.", "Ms.", "Dr.", …). */
  salutation?: string
  company: string
  /** When set, the Company field renders as a hyperlink to this URL. */
  companyUrl?: string
  title?: string
  status?: SalesforceLeadStatus
  rating?: SalesforceLeadRating
  source?: string
  email?: string
  phone?: string
  /** Marketing site / company website ("northwindfoods.com"). */
  website?: string
  industry?: string
  owner?: string
  /** When set, the Lead Owner field renders as a hyperlink to this URL. */
  ownerUrl?: string
  /** Whether the Lead Owner is the currently signed-in user (avatar pill). */
  ownerIsCurrentUser?: boolean
  estimatedRevenue?: string
  /** Headcount of the Lead's company (numeric, formatted by the renderer). */
  employees?: number
  /** Address fields rendered in the right-rail detail panel. */
  street?: string
  city?: string
  stateProvince?: string
  zipPostalCode?: string
  country?: string
  /** Qualification flags + per-field scores (1–10). */
  decisionMaker?: boolean
  decisionMakerScore?: number
  hasBudget?: boolean
  hasBudgetScore?: number
  decisionTimeframe?: SalesforceLeadDecisionTimeframe
  decisionTimeframeScore?: number
  /** Account Engagement (Pardot) summary. */
  accountEngagementScore?: number
  accountEngagementGrade?: string
  /** Aggregate AI / formula score shown locked at the bottom of the panel. */
  totalLeadScore?: number
  /**
   * Short relationship-building tip rendered in the unfurl card's
   * "Description:" row (mirrors the corresponding `style: emphasis`
   * column in the source Adaptive Card). One sentence, ~120 chars.
   */
  relationshipTip?: string
  createdAt?: string
  url: string
}

export type SalesforceAccountType = 'Prospect' | 'Customer - Direct' | 'Customer - Channel' | 'Partner'

/** Inline Salesforce Account unfurl card payload (Figma 59368:171143). */
export type SalesforceAccountCard = {
  id: string
  name: string
  type?: SalesforceAccountType
  industry?: string
  website?: string
  phone?: string
  billingAddress?: string
  annualRevenue?: string
  employees?: string
  owner?: string
  /** When set, the Account Owner field renders as a hyperlink to this URL. */
  ownerUrl?: string
  parentAccount?: string
  createdAt?: string
  url: string
}

/** Inline Salesforce Contact unfurl card payload (Figma 59368:171141). */
export type SalesforceContactCard = {
  id: string
  name: string
  title?: string
  account?: string
  /** When set, the Account field renders as a hyperlink to this URL. */
  accountUrl?: string
  email?: string
  phone?: string
  mobile?: string
  mailingAddress?: string
  reportsTo?: string
  owner?: string
  /** When set, the Contact Owner field renders as a hyperlink to this URL. */
  ownerUrl?: string
  department?: string
  createdAt?: string
  url: string
}

export type SalesforceOpportunityStage =
  | 'Prospecting'
  | 'Qualification'
  | 'Needs Analysis'
  | 'Value Proposition'
  | 'Proposal'
  | 'Negotiation'
  | 'Closed Won'
  | 'Closed Lost'

/** Inline Salesforce Opportunity unfurl card payload (Figma 59368:171136). */
export type SalesforceOpportunityCard = {
  id: string
  name: string
  account?: string
  /** When set, the Account field renders as a hyperlink to this URL. */
  accountUrl?: string
  stage?: SalesforceOpportunityStage
  amount?: string
  closeDate?: string
  /**
   * Salesforce-canonical Opportunity types are New Business / Existing
   * Business / Renewal. Authoring surfaces may extend these with a
   * descriptive qualifier (e.g. "Existing Business — Expansion" on
   * the Omega channel close-plan opportunity), so the union admits an
   * arbitrary string while still autocompleting the canonical
   * values. Card renderers treat the value as opaque text.
   */
  type?: 'New Business' | 'Existing Business' | 'Renewal' | (string & {})
  probability?: string
  forecastCategory?: string
  owner?: string
  /** When set, the Owner field renders as a hyperlink to this URL. */
  ownerUrl?: string
  source?: string
  nextStep?: string
  createdAt?: string
  url: string
  /**
   * Optional deal-retro entries surfaced on the Opportunity card and
   * detail panel after the deal closes. When non-empty:
   *  - The chat-side adaptive card swaps its 2x2 FactSet body for a
   *    compact 2-row field summary followed by a "Retro" section
   *    with one collapsible button per entry (collapsed by default;
   *    click expands the answer inline, second click collapses).
   *  - The right-rail detail panel gains a "Retro" tab in addition
   *    to Details. The Retro tab renders the same entries expanded
   *    by default (no collapse, no click required).
   *
   * Used by the Omega channel's `Time Lapse • A week later` flow,
   * where the closed-won Omega opportunity arrives with retro
   * already authored by the deal team.
   */
  retroItems?: OpportunityRetroItem[]
}

/**
 * One question / answer pair in a deal retro. The `prompt` becomes
 * the visible button label on the chat card (and the heading inside
 * the side-panel Retro tab); `answer` is the long-form explanation
 * revealed on expand.
 */
export type OpportunityRetroItem = {
  id: string
  prompt: string
  answer: string
}

export type SalesforceAccountPlanStatus =
  | 'Draft'
  | 'In Progress'
  | 'Active'
  | 'Approved'
  | 'Archived'

/**
 * Inline Salesforce **Account Plan** unfurl card payload. Modeled on the
 * "account plan canvas" frame in Figma (file `W8lyUDSkmo5Ir6IQ1GNbRE`,
 * node `59351:87634`). Three highlight metrics ride above a stack of
 * narrative sections (Vision / Priorities / KPIs / Challenges / Trends)
 * and a SWOT 2×2 grid. The card collapses by default in chat and the
 * full body reveals behind a "Show more" toggle just like the other
 * Salesforce record cards.
 */
export type SalesforceAccountPlanCard = {
  id: string
  /** e.g. "Northwind Foods Account Plan" — used in the card header title. */
  name: string
  /** The Account this plan applies to. */
  account: string
  /** When set, the Account label in the body renders as a hyperlink. */
  accountUrl?: string
  status?: SalesforceAccountPlanStatus
  // Highlights row (always visible above the expand toggle).
  annualRevenue?: string
  employees?: string
  industry?: string
  // Body narrative sections (revealed on expand).
  vision?: string
  strategicPriorities?: string[]
  customerKpis?: string[]
  customerChallenges?: string[]
  industryTrends?: string[]
  // SWOT 2×2 grid.
  strengths?: string[]
  weaknesses?: string[]
  opportunities?: string[]
  threats?: string[]
  owner?: string
  ownerUrl?: string
  createdAt?: string
  url: string
  /**
   * Parent Account record this plan rolls up to. When provided, clicking
   * the Plan unfurl in chat opens the Account's detail panel defaulting
   * to the Account Plan tab. Without this, the unfurl has no
   * detail-panel target (legacy non-clickable mode).
   */
  accountRecord?: SalesforceAccountCard

  /* ---------------------------------------------------------------- */
  /* Deal-specific close-plan extensions (rendered only when present) */
  /* ---------------------------------------------------------------- */
  /*
   * The fields below extend the canonical Account Plan payload with
   * deal-cycle artifacts the Opportunity Close Plan surfaces use to
   * help a seller close a specific transaction.  All are optional so
   * Account-plan surfaces (Account → Account Plan tab, Sales-tab
   * synthesized plans) continue to render their original
   * narrative-only body unchanged.  Rendering is gated on
   * `opportunityFocused` in the unfurl-card components, and on the
   * presence of each individual field — empty / absent sections
   * disappear cleanly rather than rendering an empty header.
   */

  /**
   * Specific Pain & ROI section — the exact problem this deal solves
   * paired with the quantified business value the customer will
   * realize.  `pain` is rendered as a single paragraph above a
   * 2-column ROI grid (label / value / optional detail) so the
   * reader gets the "why" and the "how-much" side-by-side.
   */
  painAndRoi?: {
    pain: string
    rois: Array<{ label: string; value: string; detail?: string }>
  }

  /**
   * Compelling Event — the deadline or trigger that forces a buy
   * decision now (regulatory deadline, expiring contract, product
   * launch).  `costOfInaction` quantifies what happens if the
   * customer waits.  `deadline` renders as a pill chip beside the
   * headline so the date pops at a glance.
   */
  compellingEvent?: {
    headline: string
    deadline?: string
    costOfInaction?: string
  }

  /**
   * Deal-Specific Buying Center — the named stakeholders driving
   * (or blocking) this specific transaction.  `role` maps onto the
   * canonical sales taxonomy (Economic Buyer / Champion / etc.) so
   * the renderer can render a role pill in a consistent color tone.
   * `status` is the seller's current read on each stakeholder.
   * `notes` carries the deal-specific context for that person.
   */
  buyingCenter?: Array<{
    id: string
    name: string
    title: string
    role:
      | 'Economic Buyer'
      | 'Champion'
      | 'Decision Maker'
      | 'Influencer'
      | 'User'
      | 'Blocker'
    status?: 'Engaged' | 'Aligned' | 'Skeptical' | 'Unengaged' | 'Blocker'
    initials?: string
    tintClass?: string
    notes?: string
  }>

  /**
   * Mutual Action Plan — the co-authored timeline of steps required
   * to take this deal from evaluation through signature and into
   * implementation.  `owner` distinguishes who carries the step
   * (Customer / Acme / Joint).  `status` drives the timeline pill.
   */
  mutualActionPlan?: Array<{
    id: string
    step: string
    owner: 'Customer' | 'Acme' | 'Joint'
    dueDate: string
    status: 'Done' | 'In Progress' | 'Upcoming' | 'At Risk'
    notes?: string
  }>

  /**
   * Competitive Strategy — the vendors competing for this exact
   * budget allocation and the trap-setting strategy to beat each
   * one.  `posture` flags whether the competitor is active in the
   * deal, already eliminated, or lurking on the sidelines.
   */
  competitiveStrategy?: {
    competitors: Array<{
      name: string
      posture: 'Active' | 'Eliminated' | 'Lurking'
      strengths?: string
      trapStrategy: string
    }>
  }

  /**
   * Close Risks & Mitigation — known hurdles that could stall the
   * deal (complex legal review, unconfirmed budget, exec churn) and
   * the seller's proactive plan to neutralize each.  `severity`
   * drives the leading pill color (red / amber / gray).
   */
  closeRisks?: Array<{
    id: string
    risk: string
    severity: 'High' | 'Medium' | 'Low'
    mitigation: string
    owner?: string
  }>

  /**
   * Next Immediate Action — the single, concrete next step required
   * to advance the deal to its next pipeline stage.  Rendered as a
   * highlighted callout card at the bottom of the close-plan body
   * so the seller always lands on "what do I do today" when they
   * open the plan.
   */
  nextAction?: {
    description: string
    owner: string
    dueDate: string
  }
}

/**
 * Centered timeline marker row — "2 days later", "Meeting day", etc.
 * Renders with a divider and an animated left-to-right progress sweep
 * the first time it paints.
 */
export type ChatTimelapseMarker = {
  label: string
  /** Optional sub-label (e.g. "·  Meeting confirmed"). */
  hint?: string
}

export type ChatMessage = {
  id: string
  meta: string
  body: string
  /**
   * When true, the entire `body` string is rendered as a styled
   * hyperlink span inside the bubble (Teams accent blue, underlined)
   * but `<a>` is dropped — clicks don't navigate. Used for "this is a
   * Salesforce link" demo messages where we want the affordance of a
   * link without leaving the prototype.
   */
  bodyAsLink?: boolean
  mine?: boolean
  /** True while simulating Teams link-unfurl delay (3–4s) after send. */
  tableauUnfurlPending?: boolean
  /** Dev-server `/api/tableau/unfurl` preview payload (optional). */
  tableauUnfurlMetadata?: TableauUnfurlPreview
  /** Centered activity line — no avatar bubble (e.g. rename, pin). */
  system?: boolean
  /** Inline Salesforce record unfurls rendered as Adaptive-style cards under the message body. */
  salesforceLead?: SalesforceLeadCard
  salesforceAccount?: SalesforceAccountCard
  salesforceContact?: SalesforceContactCard
  salesforceOpportunity?: SalesforceOpportunityCard
  salesforceAccountPlan?: SalesforceAccountPlanCard
  /**
   * When `true`, the attached Salesforce record card is rendered as
   * a **record MENTION** (bot-authored attribution) rather than the
   * default record UNFURL (link-preview affordance).  Chrome tweaks
   * that fire when set:
   *   - A small "Salesforce" attribution row (SF cloud glyph + label)
   *     is painted immediately above the card inside the bubble,
   *     matching the reference mention-attribution treatment in the
   *     Teams Salesforce connector.
   *   - Card border switches from the historical `border-t` divider
   *     to a fully-outlined 1-px rounded card so the mention reads
   *     as a discrete attachment rather than a naked unfurl.
   *
   * Set by the GA + Post-GA `record-summary-mention` Demo Link
   * flow when the seller sends a message from the Beth Davies DM
   * with an attached Omega opportunity mention (see
   * {@link recordMentionScene}).  Ignored on every other surface —
   * they continue to render the default unfurl chrome.
   */
  salesforceRecordMention?: boolean
  /** Centered timeline marker — replaces a normal bubble. */
  timelapse?: ChatTimelapseMarker
  /** Celebration banner row (confetti + headline). */
  celebration?: { headline: string; sub?: string }
}
