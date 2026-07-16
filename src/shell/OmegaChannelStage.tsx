/**
 * "NW Sales Team" Teams channel stage (formerly "Omega · Salesforce
 * Account" — the chat thread id is unchanged to keep all routing
 * stable; only the chrome rebrands as a team channel).
 *
 * Routed when the Chat surface's `activeChatId` is the synthetic
 * {@link OMEGA_CHANNEL_ID} — reached via the Agentforce 👍-on-Top-5-
 * Leads → (1) badge → Chat-rail click hand-off staged by
 * `TeamsChrome`, or via the MVP "Agentforce Chat • In Channel"
 * Demo Links entry which lands the user here directly.
 *
 * Renders the standard Microsoft Teams channel chrome:
 *
 *   ┌─────────────────────────────────────────────────────────────┐
 *   │ ☁ Omega   Chat | Opportunity View | Agentforce    🔍  ⋯     │
 *   ├─────────────────────────────────────────────────────────────┤
 *   │ ── Today ──                                                  │
 *   │ AM Alex McKinney 9:05 AM   Just updated the SF opp …         │
 *   │                              You 9:01 AM  Nice. Do we have…  │
 *   │ AM Alex McKinney 9:05 AM   Yep — $185K, targeting EOM …     │
 *   │ BW Brian Wright  9:05 AM   👍 Good progress …                │
 *   │ AM Ashley McCarthy 9:05 AM Yeah, we could use more …         │
 *   │ ☁  Agentforce    9:05 AM   New Opportunity Created           │
 *   │                              [ Omega, Inc — Upgrade card ]   │
 *   │                                                             │
 *   │ ⌨  Type a message in Salesforce Account                     │
 *   └─────────────────────────────────────────────────────────────┘
 *
 * The Opportunity card is the same `SalesforceOpportunityUnfurlCard`
 * used elsewhere in the app, rendered in its `'adaptive'` +
 * `stackedFields` form so it matches the Northwind opportunity card
 * in the Cassidy modal chat (stacked label-over-value, "..." menu,
 * "Data provided by Salesforce" attribution footer).
 *
 * After the seed conversation, the stage hosts three scripted
 * Agentforce turns driven by the composer's empty-Enter typewriter
 * (pressing Enter on an empty composer to auto-type the next
 * scripted prompt):
 *
 *   1. User → "@agentforce pull all of our open opportunities"
 *      Agentforce → intro line + embedded
 *      `AgentforceOpportunitiesListCard` rendering the 18-row
 *      open pipeline (row clicks intentionally unwired — side
 *      panels are reserved for GA flows).
 *   2. User → "@agentforce update the close date for Assurity -
 *      New Business to October 5th"
 *      Agentforce → confirmation line + embedded
 *      `SalesforceOpportunityUnfurlCard` for the Assurity record
 *      with `closeDate` patched to "Oct 5, 2026" (no side-panel
 *      wiring — record renders inline only, matching the MVP
 *      "no right-rail" rule).
 *   3. User → "@agentforce can you draft a close plan …"
 *      Agentforce → intro line + embedded
 *      `SalesforceAccountPlanUnfurlCard` for the Omega upgrade.
 *      Clicking the close-plan card opens the right-rail
 *      `SalesforceAccountDetailPanel` on the Account Plan tab —
 *      this branch keeps its side-panel wiring because it powers
 *      the downstream "Simulate Time Lapse" celebration flow.
 */

import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  Briefcase16Regular,
  CalendarAdd16Regular,
  Call16Regular,
  CheckmarkCircle20Filled,
  ChevronDown16Regular,
  ContactCard16Regular,
  Dismiss16Regular,
  Mail16Regular,
  Money16Regular,
  MoreHorizontal20Regular,
  PeopleAdd16Regular,
  Search16Regular,
  Search20Regular,
  TaskListSquareLtr16Regular,
} from '@fluentui/react-icons'
import { Tooltip } from '@fluentui/react-components'
import sfConnectorAppIcon from '../assets/salesforce/sf-connector-app-icon.png'
import opportunityIconUrl from '../assets/salesforce/opportunity.png'
import accountIconUrl from '../assets/salesforce/account.png'
import { SaveToast, type SaveToastState } from './SaveToast'
import { consumeAcmeRenewalScene } from './acmeRenewalScene'
import {
  InlineEditScopeProvider,
  useInlineEditScope,
} from './InlineEditScopeContext'

/*
 * Variant-gated channel title.  The "Acme account team" rebrand
 * for the Accenture-only "Julie Sweet's Sweet Day" walkthrough
 * swaps only the displayed string; the synthetic
 * {@link OMEGA_CHANNEL_ID} stays unchanged so the entire GA seed
 * + downstream Agentforce flows still route here on every
 * variant.  Mirrors the matching label gate in
 * `PrimaryRail.tsx`'s `CHANNELS` const.
 */
const CHANNEL_DISPLAY_TITLE = 'Omega'

/**
 * Subtitle / tab label / footer `recordTypeLabel` reused across the
 * Omega channel's close-plan surfaces (chat-side `LegacyPlanCard`,
 * pinned close-plan custom tab, right-rail
 * `SalesforceAccountDetailPanel` plan tab, right-rail
 * `SalesforceOpportunityDetailPanel` Close Plan tab + inner record
 * card). Centralized so the surface naming ("Close Plan") stays
 * consistent across every entry point the user can reach this
 * artifact from.
 */
const OMEGA_PLAN_RECORD_TYPE_LABEL = 'Close Plan'
import type {
  SalesforceAccountCard,
  SalesforceAccountPlanCard,
  SalesforceOpportunityCard,
} from './chatTypes'
import {
  MessageHoverReactions,
  type QuickReactionEmoji,
  MessageReactionBadge,
} from './MessageHoverReactions'
import { AddTabButton, AddTabModal } from './AddTabModal'
import { SalesforceAccountDetailPanel } from './SalesforceAccountDetailPanel'
import { SalesforceAccountPlanUnfurlCard } from './SalesforceAccountPlanUnfurlCard'
import { applyAccountPatch } from './recordPatchMergers'
import {
  ClosePlanSection,
  OPPORTUNITY_RECENT_ACTIVITY,
  OPPORTUNITY_RELATED_LISTS,
  OPPORTUNITY_TEAM,
  RetroSection,
  SalesforceOpportunityDetailBody,
  SalesforceOpportunityDetailPanel,
  useFocusOpportunitySection,
  type OpportunitySection,
} from './SalesforceOpportunityDetailPanel'
import {
  OpportunityTeamSection,
  type QuickActionItem,
  RecentActivitySection,
  RecordDetailsCard,
  RelatedListsSection,
} from './SalesforceRecordDetailShell'
import { SalesforceAccountUnfurlCard } from './SalesforceAccountUnfurlCard'
import {
  HeaderMoreMenu,
  RecordCardSalesforceFooter,
} from './SalesforceLeadUnfurlCard'
import { useTeamsTypography } from './teamsTypography'
import {
  RetroEditorProvider,
  SalesforceOpportunityUnfurlCard,
  type RetroEditorContextValue,
} from './SalesforceOpportunityUnfurlCard'
import {
  SalesforcePendingUpdateCard,
  type PendingUpdateField,
} from './SalesforcePendingUpdateCard'
import { TeamsComposerBar } from './TeamsComposerBar'
import { AgentforceOpportunitiesListCard } from './AgentforceOpportunitiesListCard'
import {
  AGENTFORCE_FLOW_LABELS,
  AgentforceThinkingBubble,
  randomAgentforceThinkDelayMs,
  shouldRenderAgentforceThinking,
} from './agentforceThinking'
import {
  DEMO_OPEN_OPPORTUNITIES,
  type SalesListOpportunity,
} from './salesforceSalesData'

/**
 * Channel chat persona. Each message in `CONVERSATION` is rendered as
 * a standalone Teams bubble — mirror the chat-style feed in the
 * Omega channel design (sender info above the bubble, "me" messages
 * right-aligned in the brand-tint mine bubble, Agentforce closing
 * the thread with an embedded Opportunity adaptive card).
 */
type ChannelMessageAuthor =
  | { kind: 'me' }
  | { kind: 'initials'; name: string; initials: string; tintClass: string }
  | { kind: 'sf'; name: string }

type ChannelMessage = {
  id: string
  author: ChannelMessageAuthor
  postedAt: string
  /**
   * Date-divider bucket the message lives in.  Drives the
   * "Last week" / "Today" divider rendering in {@link ChannelPosts}.
   * Defaults to `'today'` for any message that doesn't set it
   * explicitly — preserves the pre-existing single-divider layout
   * for every seed that doesn't span two days.
   */
  bucket?: 'last-week' | 'today'
  body?: string
  /**
   * Optional pre-rendered body — takes precedence over `body`
   * when both are set.  Used by the reveal-record reply (click a
   * Name in the opportunities listview) to bold the clicked
   * opportunity name inline:  "Here are the details for **Foo**."
   */
  bodyNode?: ReactNode
  /**
   * When set, the Agentforce-style adaptive wrapper renders this
   * heading above the embedded Opportunity card and the rest of the
   * message body is treated as the wrapper's description text.
   *
   *   - `payload` swaps in a different Opportunity record (e.g. the
   *     closed-won snapshot rendered by the Time Lapse flow); when
   *     omitted the bubble falls back to the in-flight
   *     `OMEGA_OPPORTUNITY`.
   *   - `attributionUpdatedAt` decouples the card's "Last refresh"
   *     stamp from the message's `postedAt`. Useful for messages
   *     whose meta line uses relative wording ("Today 3:12 PM",
   *     "A week later") that wouldn't read sensibly when piped
   *     through `formatRefreshTimestamp("Today, …")`. Falls back
   *     to `postedAt` when omitted.
   */
  opportunityCard?: {
    /**
     * Optional bold-label rendered above the embedded
     * Opportunity card.  Omit when the surrounding bubble copy
     * already names the record being shown (e.g. the
     * reveal-record reply, which leads with "Here are the
     * details for **Foo**." — a second card heading would just
     * compete for attention).
     */
    heading?: string
    payload?: SalesforceOpportunityCard
    attributionUpdatedAt?: string
    /**
     * When true, suppresses the `onOpenDetail` wiring on the
     * rendered card so clicks do not open the right-rail
     * `SalesforceOpportunityDetailPanel`.  Used by the scripted
     * "update close date for Assurity" Agentforce reply and the
     * click-a-row reveal reply — those records are rendered
     * inline only, matching the MVP rule that side-panel
     * deep-dives stay scoped to the GA experience.
     */
    disableSidePanel?: boolean
    /**
     * When true, the embedded `SalesforceOpportunityUnfurlCard`
     * renders with the MVP "approved" chrome — no header stage
     * pill, owner cell renders as a brand-color underlined link
     * (instead of the avatar + initials pill), and the footer
     * carries the "Open in Salesforce" link instead of the
     * canonical "Last refresh" attribution.
     *
     * Historically `mvpChrome` was piggy-backed on
     * `disableSidePanel` because the only surfaces that wanted
     * the cleaner chrome were also surfaces that disabled the
     * side panel.  The GA Top 5 Leads → channel hand-off seed
     * needed the cleaner chrome without losing the side-panel
     * click-through, so the two flags are now independent.
     * Omitting `mvpChrome` falls back to `disableSidePanel` for
     * backward compatibility — every existing MVP reveal /
     * post-write call site keeps rendering the same chrome
     * without per-site updates.
     */
    mvpChrome?: boolean
  }
  /**
   * When set, the bubble renders an Agentforce-style adaptive
   * wrapper (heading + description) with the close-plan
   * `SalesforceAccountPlanUnfurlCard` embedded underneath.
   *
   * Default click destination is the right-rail
   * `SalesforceAccountDetailPanel` on the Account Plan tab.  When
   * `opensOpportunityClosePlan` is `true`, the click is rerouted
   * to the Opportunity detail panel with its `'closePlan'` tab
   * pre-selected — used by the GA close-plan flow so the seller
   * lands on the Opportunity's close strategy (the GA narrative's
   * primary record), not the parent Account.
   */
  accountPlanCard?: {
    heading: string
    opensOpportunityClosePlan?: boolean
  }
  /**
   * When `true`, render any `@agentforce` tokens inside `body` as
   * highlighted brand-color mentions. Used by the user's scripted
   * "@agentforce …" prompts.
   */
  highlightMentions?: boolean
  /**
   * When `true`, the row renders the Agentforce typing indicator
   * (three bouncing dots) instead of a message bubble. Used while
   * the assistant is composing its transcript reply.
   */
  typing?: boolean
  /**
   * Agentforce thinking indicator overrides — threads per-typing-
   * row label sequences into the shared `AgentforceThinkingBubble`
   * (`./agentforceThinking`) so scripted flows can narrate what
   * Agentforce is doing instead of falling back to the default
   * 10-entry random pool.  See that module for the full label
   * catalogue + spec + opt-in variant set (`AGENTFORCE_THINKING_VARIANTS`
   * — currently `pilot` + `gadesign` + `productdesign`).  Both
   * fields are optional so historical typing rows keep the
   * default randomized behavior without needing a per-callsite
   * update.  No-op on every non-opted-in variant + on peer/me
   * typing rows (they never mount `AgentforceThinkingBubble` —
   * see {@link isAgentforceThinkingRow}).
   */
  thinkingLabels?: readonly string[]
  thinkingSequential?: boolean
  /**
   * When set, the bubble renders an Agentforce-style adaptive
   * wrapper (heading + description) with an embedded
   * `AgentforceOpportunitiesListCard` underneath listing the
   * supplied open Opportunities. Row clicks are intentionally
   * left unwired — the MVP `Agentforce Chat • In Channel` flow
   * is the channel surface, and the side-panel deep-dive is
   * reserved for the GA experience.
   */
  opportunitiesListCard?: {
    heading: string
    opportunities: SalesListOpportunity[]
    attributionUpdatedAt?: string
  }
  /**
   * Two-step write-confirmation slot.  When set, the bubble
   * renders an intro line ("I'll update the following fields on
   * **X**. Please confirm:") followed by a
   * {@link SalesforcePendingUpdateCard} listing the fields the
   * assistant is about to mutate, plus Cancel / Confirm Update
   * CTAs.  Clicking Confirm replaces the bubble with the
   * typing-indicator → post-write success message; clicking
   * Cancel replaces it with a brief "no changes made"
   * acknowledgement.  Mirrors the matching slot on the
   * `SalesforceAppAgentforceChatPanel` so the two MVP surfaces
   * run the same write-confirmation gesture.
   */
  pendingUpdateCard?: {
    recordName: string
    recordType: string
    iconUrl: string
    fields: PendingUpdateField[]
    /**
     * Optional post-confirm record payload — carries the
     * fully-materialized {@link SalesforceOpportunityCard} the
     * confirm handler should render inside the success bubble.
     * When set, `confirmAgentforceCloseDateUpdate` (which
     * doubles as the generic pending-update confirm router)
     * drops this record into an `opportunityCard` payload
     * instead of falling back to the hardcoded Assurity
     * close-date success.  Used by the June '26 inline-edit
     * flow — the record-detail card's Save button materializes
     * the delta AND the fully-updated opportunity, and both
     * ride on the same pending bubble so the confirm turn has
     * everything it needs to hand back the updated record in
     * one round-trip.  See VARIANT_DIVERGENCES.md row 54.
     */
    updatedRecord?: SalesforceOpportunityCard
  }
  /**
   * "Julie Sweet's Sweet Day" Scene 2 — Agentforce-authored
   * "suggested next step" nudge surfaced in the Accenture-only
   * rebrand of this channel (Acme account team).  Renders as a
   * compact Agentforce adaptive card with:
   *
   *   - A bold heading line (e.g. "Renewal in 90 days").
   *   - Optional supporting body (`message.body`) — read as the
   *     short paragraph beneath the heading.  Standard message
   *     body styling so the bubble flows with the rest of the
   *     channel transcript.
   *   - An optional record-summary panel — a 2-column
   *     label/value grid identifying the related Salesforce
   *     record (account / opportunity name / amount / close
   *     date).  Self-contained values; no live lookup into
   *     `salesforceSalesData` so the bubble stays decoupled
   *     from per-variant fixtures.
   *   - A primary action button that opens an external URL in
   *     a new tab (e.g. the Salesforce Lightning email
   *     composer for "Draft email").  Surfaced as a plain
   *     `<a target="_blank">` so the navigation rides the
   *     user's click gesture and isn't blocked by popup
   *     blockers (no JS handoff needed).
   *
   * Currently only used by the Accenture-gated tail of
   * `GA_CONVERSATION`, but the slot is generic enough that
   * future variants can reuse it without forking the channel
   * renderer.
   */
  agentforceNextStepCard?: {
    heading: string
    /**
     * Optional 2-column record-summary block rendered between the
     * heading + the action footer.  Each field is `{ label, value }`
     * — keep the list short (≤ 4 rows) so the bubble doesn't
     * compete with the surrounding deal-team conversation.
     */
    record?: {
      title: string
      iconUrl?: string
      fields: { label: string; value: string }[]
    }
    cta: {
      label: string
      url: string
    }
  }
  /**
   * Accenture-only Scene 2 — Agentforce-authored email draft
   * card.  Rendered as an embedded Salesforce-style email
   * composer underneath the message body so the seller can
   * tweak the draft inline (From / To / Cc / Bcc / Subject /
   * body) and dispatch via Send or Save as Draft.  All edits
   * are local to the card — the prototype doesn't actually
   * send anything; Send / Save as Draft both swap the card
   * for a confirmation acknowledgement so the demo reads as
   * "the seller acted on Agentforce's draft".
   *
   * Reuses the {@link AgentforceEmailDraftCard} renderer
   * below.  Slot is gated to the Accenture variant; other
   * variants never set it.
   */
  /**
   * Accenture-only Scene 2 — Agentforce-authored Acme renewal
   * nudge surfaced as a bare embedded Account record card
   * (Jun 24 revision).  The chat-bubble layout mirrors the
   * {@link AgentforceEmailDraftCard} message: the host
   * message's `body` carries a single standalone `<p>` of
   * Agentforce copy ("Would you like me to draft an email to
   * schedule a meeting?") and this slot mounts the
   * {@link AcmeRenewalAccountCard} immediately underneath.
   * No surrounding notification chrome (no gray header, no
   * white wrapper, no attribution footer) — the Account
   * unfurl itself is the only card surface in the bubble.
   *
   * The unfurl renders with `inlineEditable={true}` so the
   * card body shows the "Record details" sub-card + "See
   * more" affordance pattern lifted from
   * {@link SalesforceOpportunityUnfurlCard}.  "See more" opens
   * the shared {@link RecordSeeAllModal} mounting a
   * {@link SalesforceAccountDetailPanel} so the seller can
   * drill into the full record without leaving the chat.
   *
   * Quick Actions ride in the card's own footer band; the
   * primary "Draft Email" CTA mounts as the footer's
   * `quickActionsTrailing` sibling.  Pressing it disables
   * the button locally and fires
   * {@link runAgentforceDraftFollowupEmailFlow} (typing dots →
   * "On it — drafting the meeting request now." ack bubble →
   * pre-populated {@link AgentforceEmailDraftCard}).
   *
   * Slot is gated to the Accenture variant; other variants
   * never set it.  Renderer dispatches inside
   * {@link MessageBubble} below.
   */
  acmeRenewalAccountCard?: {
    /** Account record consumed by the embedded unfurl card. */
    account: SalesforceAccountCard
    /**
     * Quick-actions list surfaced inside the embedded Account
     * unfurl card's own footer band (via the unfurl's
     * `quickActions` prop, mirroring the Opportunity card's
     * inline-editable Quick Actions strip).  Reuses
     * {@link QuickActionItem} so the renderer can pipe straight
     * into the unfurl card.
     */
    quickActions: QuickActionItem[]
  }
  agentforceEmailDraftCard?: {
    /** Initial "To" value (display string — `Name <email>` shape). */
    to: string
    /**
     * Initial "Cc" value — defaults to the deal-team teammates
     * already in the channel so Send loops them in by default.
     * Seller can edit inline; comma-separated `Name <email>`
     * tokens.
     */
    cc: string
    /** Initial subject line — seller can overwrite via the inline input. */
    subject: string
    /** Initial body — multi-line plain text (no rich formatting). */
    body: string
    /**
     * Related Account whose name + record-type label seed the
     * Opportunity-style card header (Account avatar + name +
     * "Account" subtitle).  Identifies the customer the seller
     * is reaching out to.
     */
    account: {
      name: string
    }
    /** Related Opportunity surfaced as a chip in the card's footer. */
    relatedOpportunity: {
      name: string
      id: string
    }
  }
}

/* -------------------------------------------------------------------------- */
/* @agentforce scripted prompts + replies                                     */
/* -------------------------------------------------------------------------- */

/**
 * First scripted prompt the empty-Enter typewriter plays — anchors
 * the MVP `Agentforce Chat • In Channel` demo flow ("pull all of
 * our open opportunities" → Agentforce thinking → embedded
 * opportunities list-card reply).
 */
const AGENTFORCE_PULL_OPPS_PROMPT =
  '@agentforce pull all of our open opportunities'

/**
 * Second scripted prompt — exercises an Agentforce write action.
 * After the opportunities list is in view, pressing Enter on the
 * empty composer types out a request to update the Assurity - New
 * Business close date; the reply is a confirmation message plus an
 * embedded `SalesforceOpportunityUnfurlCard` re-rendering the
 * Assurity record with `closeDate` patched to "Oct 5, 2026".
 */
const AGENTFORCE_UPDATE_CLOSE_DATE_PROMPT =
  '@agentforce update the close date for Assurity - New Business to October 5th'

const AGENTFORCE_CREATE_OPPORTUNITY_PROMPT =
  '@agentforce create a new opportunity called Acme Corp - Q3 extension, stage is needs analysis, close date is August 1, account name is Acme, and amount is $2M'

/**
 * GA-only scripted prompt — primes when the user lands on the
 * Omega Inc Team channel via the `Agentforce • Top 5 Leads`
 * hand-off (Agentforce assigns leads → Chat-tab badge → user
 * clicks Chat).  Typewriter auto-fires on mount so the composer
 * is already pre-filled with the summarize-call prompt by the
 * time the seller's eye lands on it; pressing Enter dispatches
 * the structured call-summary Agentforce reply (key topics,
 * priorities, concerns, next steps, overall sentiment).
 */
const AGENTFORCE_SUMMARIZE_CALL_PROMPT =
  '@agentforce summarize the most recent call related to this'

/**
 * GA-only follow-on scripted prompt — primes once the
 * call-summary reply has been delivered.  Pressing empty-Enter in
 * the composer types this out; pressing Enter again dispatches
 * a two-beat Agentforce reply (acknowledgement text bubble first,
 * close-plan card bubble second).  Re-framed from the literal
 * "draft a close plan" wording to a strategy-framed question so
 * the seller's prompt reads as a sales conversation rather than
 * a task assignment.
 */
const AGENTFORCE_DRAFT_CLOSE_PLAN_PROMPT =
  '@agentforce how do you suggest we upgrade this deal without risking the existing relationship?'

/**
 * GA-only follow-on scripted prompt — primes once the close-plan
 * card has landed.  Triggered by `onFocus` on the channel composer
 * (clicking into the input box) so the audience sees Geeta's note
 * to her deal-team type itself out as soon as her cursor lands.
 * Pressing Enter dispatches the message and auto-fires the
 * `runTimeLapseAWeekLaterFlow` choreography — Alex / Brian / Ashley
 * check-ins animate in sequence, culminating in the Alex closed-won
 * + retro card.  Replaces the deprecated inline "Simulate Time
 * Lapse" pill that previously anchored the close-plan card.
 */
const AGENTFORCE_FOLLOWUP_TEAM_PROMPT =
  '@alex @ashley please keep the wider deal team looped in on this upgrade opportunity progress'

/**
 * Scripted-flow position. Drives both the typewriter
 * (which prompt to auto-type) and `send()` routing (which Agentforce
 * reply to play back). The opening step
 * (`before-pull-opportunities`) is anchored by the MVP
 * `Agentforce Chat • In Channel` Demo Links entry; subsequent
 * empty-Enter presses advance through the close-date update +
 * create-opportunity turns.  Create-opportunity is the terminal
 * scripted step — the prior close-plan / Time Lapse / retro /
 * celebration turns were dropped from the MVP design, so the
 * demo lands at `'done'` once the new Opportunity card is
 * delivered and subsequent input is treated as free-form
 * channel chat.
 *
 * The transition out of `before-update-close-date` happens when
 * the user resolves the pending bubble (Confirm or Cancel — see
 * `confirmAgentforceCloseDateUpdate` /
 * `cancelAgentforceCloseDateUpdate`), NOT when they hit Send on
 * the update prompt — the write isn't finalized until the
 * confirmation gesture lands, so we hold the next typewriter
 * prompt until then.
 */
type OmegaDemoStep =
  /**
   * GA-only opening step.  Primed when the user lands on the
   * channel via the `Agentforce • Top 5 Leads` hand-off; pressing
   * Enter dispatches the structured call-summary reply.  MVP
   * landings start one step later at
   * `'before-pull-opportunities'` because the call-summary turn
   * isn't part of the MVP narrative.
   */
  | 'before-summarize-call'
  /**
   * GA-only follow-on step.  Advanced to immediately after the
   * call-summary reply is delivered.  Pressing empty-Enter primes
   * the close-plan request prompt
   * ({@link AGENTFORCE_DRAFT_CLOSE_PLAN_PROMPT}); the subsequent
   * Enter dispatches the close-plan card reply.
   */
  | 'before-draft-close-plan'
  /**
   * GA-only follow-on step.  Advanced to immediately after the
   * close-plan card lands.  When the user clicks into the channel
   * composer (focus event), the typewriter auto-types Geeta's
   * follow-up to her deal-team
   * ({@link AGENTFORCE_FOLLOWUP_TEAM_PROMPT}); pressing Send
   * dispatches the message and triggers the existing
   * `runTimeLapseAWeekLaterFlow` so the chronologically-spaced
   * teammate check-ins animate in one-by-one ending in the
   * closed-won + retro card.  Replaces the deprecated inline
   * "Simulate Time Lapse" pill.
   */
  | 'before-followup-team'
  | 'before-pull-opportunities'
  | 'before-update-close-date'
  | 'before-create-opportunity'
  | 'done'

/**
 * 18-row slice of the canonical {@link DEMO_OPEN_OPPORTUNITIES}
 * dataset surfaced by the scripted "pull all of our open
 * opportunities" Agentforce reply. The slice keeps the dataset
 * stable across renders so the rendered table doesn't shuffle
 * between typewriter sessions.
 */
const NW_OPEN_OPPORTUNITIES: SalesListOpportunity[] = DEMO_OPEN_OPPORTUNITIES.slice(
  0,
  18,
)

/**
 * Assurity - New Business Opportunity record surfaced by the
 * scripted "@agentforce update the close date for Assurity …"
 * reply. Field values mirror the canonical `OD-1002` row in
 * {@link DEMO_OPEN_OPPORTUNITIES} (kept in sync manually — the
 * list-card dataset is a flat array, not a keyed map), with
 * `closeDate` patched forward to "Oct 5, 2026" so the rendered
 * card reads as the post-write state Agentforce just committed
 * to Salesforce.
 */
/**
 * Acme Corp - Q3 extension Opportunity record surfaced by the
 * scripted "Create a new opportunity called Acme Corp - Q3
 * extension, …" reply.  Field values derived from the prompt
 * itself (Name / Account / Stage / Close Date / Amount) with
 * sensible defaults for the supporting fields the user didn't
 * specify.  Mirrors the matching payload on the
 * `SalesforceAppAgentforceChatPanel` /  `CopilotStage` MVP
 * surfaces so the three iterations render the identical
 * post-create card.
 */
const ACME_OPPORTUNITY_CREATED: SalesforceOpportunityCard = {
  id: 'OD-NEW-ACME-Q3',
  name: 'Acme Corp - Q3 extension',
  account: 'Acme',
  accountUrl: 'https://salesforce.com/account/A-ACME',
  stage: 'Needs Analysis',
  amount: '$2,000,000.00',
  closeDate: 'Aug 1, 2026',
  type: 'New Business',
  probability: '30%',
  forecastCategory: 'Pipeline',
  owner: 'Geeta Joshi',
  source: 'Other',
  nextStep: '',
  createdAt: 'Today',
  url: 'https://salesforce.com/opportunity/OD-NEW-ACME-Q3',
}

const ASSURITY_OPPORTUNITY_UPDATED: SalesforceOpportunityCard = {
  id: 'OD-1002',
  name: 'Assurity - New Business',
  account: 'Assurity',
  accountUrl: 'https://salesforce.com/account/A-ASSURITY',
  stage: 'Needs Analysis',
  amount: '$210,000.00',
  closeDate: 'Oct 5, 2026',
  type: 'New Business',
  probability: '30%',
  forecastCategory: 'Pipeline',
  owner: 'Amanda Sales',
  source: 'Customer Marketing',
  nextStep: 'Discovery call with security team.',
  createdAt: 'May 1, 2026',
  url: 'https://salesforce.com/opportunity/OD-1002',
}

/**
 * Accenture-only "Julie Sweet's Sweet Day" Scene 2 — Acme
 * Enterprises canonical Account record, embedded inside the
 * Agentforce renewal-nudge card (see {@link AcmeRenewalAccountCard})
 * so the audience reads the nudge as an Account record-detail
 * surface (not just a chat bubble).
 *
 * Identity values intentionally stay consistent with the existing
 * Acme references elsewhere in the prototype:
 *   - `id: 'A-90200'` + `url: '…/account/A-90200'` match the
 *     `accountUrl` carried by both Acme contacts (`C-90003` Alex
 *     Wieczorek + `C-90008` Anna Carvalho) and the Acme
 *     Opportunity (`O-70001` "Acme Enterprises - Q4 Expansion")
 *     in {@link salesforceSalesData}.
 *   - `owner: 'Julie Sweet'` mirrors the Opportunity owner on
 *     `O-70001` so the seller persona reads as a single
 *     consistent voice across the deal.
 *
 * The supporting field values are credible enterprise defaults —
 * the prototype never reads them anywhere else, so they only
 * have to read plausibly inside the chat-side card.  Embedded
 * `SalesforceAccountUnfurlCard` consumes the full
 * {@link SalesforceAccountCard} shape (see `chatTypes.ts`).
 */
const ACME_ACCOUNT: SalesforceAccountCard = {
  id: 'A-90200',
  name: 'Acme Enterprises',
  type: 'Customer - Direct',
  industry: 'Consulting Services',
  website: 'acme-enterprises.com',
  phone: '+1 (212) 555-0142',
  billingAddress: '425 Park Avenue, New York, NY 10022',
  annualRevenue: '$8.4B',
  employees: '14,200',
  owner: 'Julie Sweet',
  ownerUrl: 'https://salesforce.com/user/julie-sweet',
  parentAccount: 'Acme Holdings',
  createdAt: 'Mar 11, 2019',
  url: 'https://salesforce.com/account/A-90200',
}

/**
 * Quick Actions surfaced on the Accenture-only Acme renewal-nudge
 * Account record card.  Order + label set mirrors the Account
 * panel's `ACCOUNT_QUICK_ACTIONS` constant verbatim — Email
 * leads, Log a Call follows, then the five "New …" record-
 * creation rows (Case / Contact / Event / Opportunity / Task).
 * Click handlers are stubbed for the prototype.
 */
const ACME_ACCOUNT_QUICK_ACTIONS: QuickActionItem[] = [
  { id: 'email', label: 'Email', icon: <Mail16Regular />, external: true },
  { id: 'log-call', label: 'Log a Call', icon: <Call16Regular /> },
  { id: 'new-case', label: 'New Case', icon: <Briefcase16Regular /> },
  { id: 'new-contact', label: 'New Contact', icon: <PeopleAdd16Regular /> },
  { id: 'new-event', label: 'New Event', icon: <CalendarAdd16Regular /> },
  { id: 'new-opportunity', label: 'New Opportunity', icon: <Money16Regular /> },
  { id: 'new-task', label: 'New Task', icon: <TaskListSquareLtr16Regular /> },
]

/**
 * Accenture-only "Julie Sweet's Sweet Day" Scene 2 — last-week
 * teammate exchange (Alex / Brian / Ashley) catching up on the
 * Acme Enterprises relationship.  Surfaces as the four opening
 * bubbles of the Acme account-team channel on Accenture, sitting
 * under the "Last week" date divider so the audience reads them
 * as historical context before Agentforce drops the present-day
 * renewal nudge underneath the "Today" divider.
 *
 * Replaces the standard four-message pipeline-recap thread
 * (Northwind opportunity / pipeline-light banter) the
 * productdesign + demo bundles still show — keeps those bundles
 * untouched via the variant gate baked into {@link CONVERSATION}.
 *
 * Each message carries `bucket: 'last-week'` so the new
 * {@link ChannelPosts} divider logic groups them under the
 * "Last week" header.  Authors reuse the existing teammate
 * avatars so the cast reads as a continuous deal-room across
 * both date buckets.
 */
const ACME_LAST_WEEK_TEAMMATE_MESSAGES: ChannelMessage[] = [
  {
    id: 'msg-acme-alex-last-week-1',
    author: {
      kind: 'initials',
      name: 'Alex McKinney',
      initials: 'AM',
      tintClass: 'bg-[#e8edf7] text-teams-brand',
    },
    postedAt: 'Mon 9:14 AM',
    bucket: 'last-week',
    body:
      "Quick recap from last week's Acme exec sync — Janet's team is happy with the platform overall, but procurement flagged they want to renegotiate volume tiers before the renewal lands.",
  },
  {
    id: 'msg-acme-alex-last-week-2',
    author: {
      kind: 'initials',
      name: 'Alex McKinney',
      initials: 'AM',
      tintClass: 'bg-[#e8edf7] text-teams-brand',
    },
    postedAt: 'Mon 9:15 AM',
    bucket: 'last-week',
    body:
      'I shared a draft of the new pricing structure with their CFO — looks like we have room to discount in exchange for a multi-year extension.',
  },
  {
    id: 'msg-acme-brian-last-week',
    author: {
      kind: 'initials',
      name: 'Brian Wright',
      initials: 'BW',
      tintClass: 'bg-amber-100 text-amber-700',
    },
    postedAt: 'Mon 9:16 AM',
    bucket: 'last-week',
    body:
      "Nice. Did Janet confirm whether they're still expanding the field service org? Last we heard they wanted to add 200 users in EMEA.",
  },
  {
    id: 'msg-acme-ashley-last-week',
    author: {
      kind: 'initials',
      name: 'Ashley McCarthy',
      initials: 'AM',
      tintClass: 'bg-pink-100 text-pink-700',
    },
    postedAt: 'Mon 9:16 AM',
    bucket: 'last-week',
    body:
      "She did — but they're holding the headcount decision until renewal terms are locked. Worth keeping an eye on so we don't lose the upsell.",
  },
]

/**
 * Accenture-only "Julie Sweet's Sweet Day" Scene 2 — Agentforce
 * surfaces a self-contained Account renewal card for Acme
 * Enterprises.  The chat bubble carries the
 * {@link AcmeRenewalAccountCard} only (no surrounding prose);
 * the card's gray header reads "Account up for renewal in 90
 * days", a one-line description identifies the contract +
 * renewal date, the embedded {@link SalesforceAccountUnfurlCard}
 * shows the record details, and a Quick Actions row pairs the
 * canonical 7-item dropdown with an inline "Draft Email"
 * primary CTA that fires
 * {@link runAgentforceDraftFollowupEmailFlow}.  Spliced into
 * {@link CONVERSATION} as the closing "Today" bubble underneath
 * the {@link ACME_LAST_WEEK_TEAMMATE_MESSAGES} historical thread.
 * `bucket: 'today'` makes it the only message under the "Today"
 * divider on initial channel arrival, so the audience reads
 * "Last week the team flagged the Acme renewal → today
 * Agentforce surfaced the next steps".  Lives above
 * `CONVERSATION` so the reference inside the seed's conditional
 * spread resolves at module-load time.
 */
const ACME_RENEWAL_NUDGE_MESSAGE: ChannelMessage = {
  id: 'msg-agentforce-acme-renewal-nudge',
  author: { kind: 'sf', name: 'Agentforce' },
  postedAt: '9:42 AM',
  bucket: 'today',
  /*
   * Bubble layout mirrors the {@link AgentforceEmailDraftCard}
   * message ("Here's a draft — review, tweak as needed, and Send
   * when ready." → embedded card):  one standalone `<p>` of
   * Agentforce copy followed by the embedded record card.  Copy
   * is two paragraphs joined by `\n\n` — the first restores the
   * "Acme Enterprises is up for renewal in 90 days" framing the
   * pre-Jun 24 nudge carried so the audience reads *why*
   * Agentforce is surfacing this account, and the second drops
   * the email-draft CTA onto its own line so the question reads
   * as a follow-up, not a buried clause.  The renderer at the
   * `acmeRenewalAccountCard` branch applies `whitespace-pre-line`
   * so the `\n\n` collapses to a single paragraph break.
   */
  body:
    "Acme Enterprises is up for renewal in 90 days — their contract ends Sep 23, 2026.\n\nWould you like me to draft an email to schedule a meeting?",
  acmeRenewalAccountCard: {
    account: ACME_ACCOUNT,
    quickActions: ACME_ACCOUNT_QUICK_ACTIONS,
  },
}

/**
 * Standard 4-message channel seed used by the MVP
 * `Agentforce Chat • In Channel` demo flow and every plain landing
 * on the NW Sales Team channel on the productdesign + demo
 * bundles.  The channel reads as a clean team thread until the
 * user invokes Agentforce via the @-mention typewriter — so no
 * Agentforce card is rendered at seed time.
 *
 * The same teammates still drive the post-Time Lapse story —
 * `runTimeLapseAWeekLaterFlow` appends four chronologically-spaced
 * progress bubbles + the closed-won celebration when the Time
 * Lapse pill fires.
 */
const STANDARD_CONVERSATION: ChannelMessage[] = [
  {
    id: 'msg-alex-1',
    author: {
      kind: 'initials',
      name: 'Alex McKinney',
      initials: 'AM',
      tintClass: 'bg-[#e8edf7] text-teams-brand',
    },
    postedAt: '9:05 AM',
    body:
      'Just updated the Salesforce opportunity — moved it to Proposal/Price Quote. Looking like a solid Q2 close.',
  },
  {
    id: 'msg-alex-2',
    author: {
      kind: 'initials',
      name: 'Alex McKinney',
      initials: 'AM',
      tintClass: 'bg-[#e8edf7] text-teams-brand',
    },
    postedAt: '9:05 AM',
    body:
      'All key fields are filled in — $185K, targeting end of month. Next step is proposal review + finance alignment.',
  },
  {
    id: 'msg-brian',
    author: {
      kind: 'initials',
      name: 'Brian Wright',
      initials: 'BW',
      tintClass: 'bg-amber-100 text-amber-700',
    },
    postedAt: '9:05 AM',
    body: '👍 Good progress. Are we still light on pipeline this quarter though?',
  },
  {
    id: 'msg-ashley',
    author: {
      kind: 'initials',
      name: 'Ashley McCarthy',
      initials: 'AM',
      tintClass: 'bg-pink-100 text-pink-700',
    },
    postedAt: '9:05 AM',
    body: 'Yeah, we could use more coverage. Prospecting has been a bit slow this week.',
  },
]

/**
 * Variant-aware channel seed.  Productdesign + demo bundles
 * render {@link STANDARD_CONVERSATION} verbatim.  (The Acme
 * renewal narrative — {@link ACME_LAST_WEEK_TEAMMATE_MESSAGES} +
 * {@link ACME_RENEWAL_NUDGE_MESSAGE} — is still seeded at runtime
 * when the host arms the Acme renewal scene via Demo Links; see
 * `effectiveMvpConversation` below.)
 */
const CONVERSATION: ChannelMessage[] = STANDARD_CONVERSATION

/**
 * 7-message GA seed surfaced when the user lands on the Omega Inc
 * Team channel via the GA `Agentforce • Top 5 Leads` hand-off
 * (Agentforce assigns leads → Chat-tab badge → user clicks Chat).
 *
 * Extends the MVP 4-message thread with two more individual
 * teammate turns picking up the conversation around the
 * Agentforce prospecting motion, plus a closing 7th message from
 * Agentforce sharing the newly-created `Omega, Inc — Upgrade`
 * Opportunity card — same `OMEGA_OPPORTUNITY` adaptive card
 * payload Time Lapse later rolls forward to its closed-won
 * snapshot.
 *
 * The Accenture variant inherits an Agentforce-authored renewal
 * nudge ({@link ACME_RENEWAL_NUDGE_MESSAGE}) from {@link
 * CONVERSATION} as the 5th message — drives Scene 2 of the
 * "Julie Sweet's Sweet Day" walkthrough.  The gate is build-time
 * so the other variants' seed reads exactly as before.
 *
 * The GA seed reuses the existing `CONVERSATION` rows verbatim so
 * the post-Time Lapse story (which appends to whichever seed was
 * rendered) keeps reading as a single coherent thread regardless
 * of which entry point the user took to reach the channel.
 */
const GA_CONVERSATION: ChannelMessage[] = [
  ...CONVERSATION,
  {
    id: 'msg-brian-2',
    author: {
      kind: 'initials',
      name: 'Brian Wright',
      initials: 'BW',
      tintClass: 'bg-amber-100 text-amber-700',
    },
    postedAt: '9:06 AM',
    body:
      "Quick one — did our prospecting agent surface anything net-new on the Omega side this morning?",
  },
  {
    id: 'msg-ashley-2',
    author: {
      kind: 'initials',
      name: 'Ashley McCarthy',
      initials: 'AM',
      tintClass: 'bg-pink-100 text-pink-700',
    },
    postedAt: '9:06 AM',
    body:
      "Good call — Agentforce has been busy. Let's pull up what came through.",
  },
  /*
   * NOTE — the prior `msg-me-ask-agentforce` user prompt
   * ("@agentforce can you share the newest Opportunity for
   * Omega?") was dropped from the GA seed because the
   * Agentforce card lands as an organic hand-off from the
   * upstream Top 5 Leads flow (Agentforce assigns leads, the
   * Chat-tab badge lights, the user clicks Chat, the channel
   * surfaces the new Opportunity inline).  The seller doesn't
   * have to ask Agentforce for it — Agentforce just delivers
   * it as the closing turn of the deal-team conversation.
   */
  {
    id: 'msg-agentforce-omega-opp',
    author: { kind: 'sf', name: 'Agentforce' },
    postedAt: '9:07 AM',
    body:
      "Here's the new Omega, Inc — Upgrade Opportunity our prospecting agent just generated for the deal team.",
    opportunityCard: {
      heading: 'New Opportunity Created',
      /* `payload` omitted — falls back to OMEGA_OPPORTUNITY (the
       * in-flight Omega upgrade record) via the bubble's default
       * resolution, matching the historical pre-MVP behavior. */
      /*
       * GA hand-off card adopts the approved MVP chrome (no
       * header stage pill, brand-link owner cell, "Open in
       * Salesforce" footer) so it reads as the same component
       * as the click-a-row reveal bubble + Assurity post-write
       * success bubble already rendered in this channel.  Side
       * panel click-through stays enabled (`disableSidePanel`
       * intentionally unset) so the seller can still drill into
       * the record from the GA card.
       */
      mvpChrome: true,
    },
  },
  /*
   * The Accenture renewal nudge previously lived as a tail
   * splice here, but moved up into `CONVERSATION` itself so it
   * always lands as the 5th message (immediately after Ashley's
   * "pipeline is light" turn) on every Omega channel arrival.
   * GA_CONVERSATION inherits it via the `...CONVERSATION` spread
   * at the top of this array, so no extra splice is needed here.
   */
]

/**
 * Hardcoded opportunity payload representing the new pipeline that
 * came out of the Agentforce-engaged top-5 leads. Aligned with the
 * `Claire Mathieu / Unesis` row from `SAMPLE_LEADS` so the demo
 * narrative reads as a cohesive Agentforce → channel → opportunity
 * lifecycle.
 */
const OMEGA_OPPORTUNITY: SalesforceOpportunityCard = {
  id: 'O-OMEGA-UPG-2026',
  /*
   * Canonical record formatting — kept in lock-step with the
   * matching `OD-1001` row in `salesforceSalesData.ts`
   * (`Omega, Inc.` with comma+period, `$1,350,000.00` numeric,
   * `Nov 12, 2026` Mmm-d-yyyy close date, `Commit` forecast).
   * Every Omega upgrade surface in the prototype now renders
   * the same labels regardless of entry point (GA channel
   * seed, MVP reveal-record bubble, right-rail panel,
   * Time Lapse closed-won card).
   */
  name: 'Omega, Inc — Upgrade',
  account: 'Omega, Inc.',
  accountUrl: 'https://salesforce.com/account/A-OMEGA',
  stage: 'Prospecting',
  amount: '$1,350,000.00',
  closeDate: 'Nov 12, 2026',
  type: 'Existing Business — Expansion',
  probability: '20%',
  forecastCategory: 'Commit',
  owner: 'Alex McKinney',
  ownerUrl: 'https://salesforce.com/user/alex-mckinney',
  source: 'Account Plan — Upgrade Path',
  nextStep: 'Proposal review + finance alignment.',
  createdAt: 'Today, 9:05 AM',
  url: 'https://salesforce.com/opportunity/O-OMEGA-UPG-2026',
}

/**
 * Closed-won snapshot of the Omega upgrade opportunity surfaced by
 * the channel's "Time Lapse · A week later" flow. Same record id +
 * url as the in-flight version so any unfurl history wires through;
 * the stage, amount, probability, and forecast category all roll
 * forward to the post-signature state, and `retroItems` is populated
 * with the three deal-team prompts the Retro feature surfaces on
 * both the chat card and the right-rail panel's Retro tab.
 */
const OMEGA_OPPORTUNITY_CLOSED_WON: SalesforceOpportunityCard = {
  ...OMEGA_OPPORTUNITY,
  stage: 'Closed Won',
  /* Keep the closed-won upside lift, but stay on the canonical
   * `$#,###.##` format we just standardized on for OMEGA_OPPORTUNITY
   * — switching mid-thread to `USD 1,420,000` was the lone offender
   * left after the data-formatting alignment pass. */
  amount: '$1,420,000.00',
  closeDate: 'Today',
  probability: '100%',
  forecastCategory: 'Closed',
  nextStep: 'Kickoff scheduled — provisioning + onboarding handoff to CS.',
  createdAt: 'Today, 9:42 AM',
  /*
   * Retro answers intentionally start EMPTY across every surface so
   * the closed-won card lands as a "fresh retro waiting to be
   * filled in" — the seller either pencil-edits each prompt by
   * hand or fires the inline `Pre-fill Retro` pill to typewriter
   * succinct copy into the fields, then Confirm Updates commits
   * the result everywhere via `effectiveOpportunity`. Canonical
   * pre-fill copy now lives in `RETRO_PREFILL_TEXT` (in the
   * channel-level state below) so the source of truth for the
   * suggested text is colocated with the typewriter that uses it.
   */
  retroItems: [
    {
      id: 'omega-retro-why-we-won',
      prompt: 'Why we won',
      answer: '',
    },
    {
      id: 'omega-retro-what-acme-did-well',
      prompt: 'What Acme did well in the sales process',
      answer: '',
    },
    {
      id: 'omega-retro-what-acme-could-have-done-better',
      prompt: 'What Acme could have done better in the sales process',
      answer: '',
    },
  ],
}

/**
 * Omega Inc parent Account record — surfaced by the right-rail
 * `SalesforceAccountDetailPanel` when the user clicks the close-plan
 * card delivered by Agentforce. Kept local because the prototype's
 * Omega channel is the only surface that uses it.
 */
const OMEGA_ACCOUNT: SalesforceAccountCard = {
  id: 'A-OMEGA',
  name: 'Omega Inc',
  industry: 'Software & SaaS',
  website: 'omega.com',
  phone: '+1 (415) 555-9090',
  billingAddress: '600 Mission St, San Francisco, CA 94105',
  annualRevenue: '$620M',
  employees: '2,800',
  owner: 'Alex McKinney',
  ownerUrl: 'https://salesforce.com/user/alex-mckinney',
  createdAt: 'Jun 4, 2018',
  url: 'https://salesforce.com/account/A-OMEGA',
}

/**
 * Close-plan record kept around as the source of truth for the
 * Omega upgrade — historically delivered by an inline Agentforce
 * scripted reply that was dropped from the MVP design, now
 * reachable only through the pinned Close Plan tab, the
 * right-rail Account → Account Plan tab, and any future
 * task-module dialog that needs the same payload.
 *
 * Modeled as a full {@link SalesforceAccountPlanCard} so all
 * those entry points share one canonical record.
 */
const OMEGA_ACCOUNT_PLAN: SalesforceAccountPlanCard = {
  id: 'AP-OMEGA-UPG-2026',
  /*
   * Header title now reflects the Opportunity (not the Account
   * Plan derived from it) — the pinned tab and right-rail Close
   * Plan tab are oriented around winning this specific deal, so
   * the card title carries the Opportunity name verbatim.
   */
  name: 'Omega Inc - Upgrade',
  account: 'Omega Inc',
  accountUrl: 'https://salesforce.com/account/A-OMEGA',
  status: 'In Progress',
  annualRevenue: '$620M',
  employees: '2,800',
  industry: 'Software & SaaS',
  /*
   * Content refocused from account-level strategy to deal-winning
   * strategy. Every narrative section reads as an action set the
   * deal team can execute against to push the Omega upgrade
   * Opportunity to Closed Won, not as account-wide context.
   */
  vision:
    "Win the Omega multi-cloud upgrade before fiscal year-end by anchoring pricing to documented expansion ROI, locking procurement on a tiered discount, and securing CFO sponsorship ahead of the signature window.",
  strategicPriorities: [
    'Book executive review with CFO Amanda Rojas this week — bring the expansion-ROI deck and quantified payback model.',
    'Lock procurement on the tiered discount structure before redlines move to legal Friday.',
    'Loop CS Architect into the Q1 migration timeline so the technical risk story is signed off before contracts.',
  ],
  customerKpis: [
    'Signed MSA by close of fiscal Q4',
    'Procurement-approved discount tier locked before legal review',
    'CFO sponsorship secured prior to executive signature',
  ],
  customerChallenges: [
    'CFO scrutiny on incremental SaaS spend without a documented ROI story',
    'Procurement bias toward a 5% discount baseline — needs exec override for the 8% ask',
    'Competing rip-and-replace pitch from a MarTech vendor needs a deflection memo',
  ],
  industryTrends: [
    'Vendor consolidation pressure across the software & SaaS category',
    'AI-native marketing operations becoming table stakes for the buying committee',
  ],
  strengths: [
    'Strong renewals track record across the existing Sales / Service Cloud footprint',
    'Marketing Ops champion (Alex McKinney) actively driving the upgrade internally',
  ],
  weaknesses: [
    'CFO has not yet been engaged on the strategic-expansion story',
    'No prior multi-cloud purchase precedent at Omega to anchor the deal',
  ],
  opportunities: [
    'Joint executive briefing to anchor the expansion thesis ahead of fiscal year-end',
    'Marketing + Data Cloud bundle pricing window closes EOM — leverage as a forcing function',
  ],
  threats: [
    'Competitor pursuing a rip-and-replace pitch for marketing automation',
    'Q4 budget freeze risk if the macro outlook tightens before signature',
  ],
  owner: 'Alex McKinney',
  ownerUrl: 'https://salesforce.com/user/alex-mckinney',
  createdAt: 'Today, 9:05 AM',
  url: 'https://salesforce.com/accountplan/AP-OMEGA-UPG-2026',
  accountRecord: OMEGA_ACCOUNT,

  /* ------------------------------------------------------------------ */
  /* Deal-cycle close-plan extensions                                   */
  /* ------------------------------------------------------------------ */
  /*
   * The seven sections below populate the new Opportunity-level
   * close-plan fields surfaced by SalesforceAccountPlanUnfurlCard's
   * `opportunityFocused` body.  All values are credible Omega
   * specifics keyed off the existing narrative (CFO Amanda Rojas
   * + Champion Alex McKinney + competing MarTech vendor + fiscal
   * Q4 deadline) so the close plan reads as one continuous deal
   * story rather than a disconnected template.
   */
  painAndRoi: {
    pain: 'Omega is patching a broken marketing-to-sales handoff with spreadsheets and Zapier glue \u2014 leads stall, attribution is incomplete, and ROI is invisible. Marketing Cloud + Data Cloud replaces the glue with a single pipeline: real-time routing, automatic attribution, on-demand reporting.',
    rois: [
      {
        label: 'Pipeline Lift',
        value: '+18%',
        detail: 'Modeled on 24-month win-rate uplift after real-time MQL routing eliminates the 3-day handoff stall.',
      },
      {
        label: 'Ops Time Saved',
        value: '480 hrs/yr',
        detail: 'Marketing ops eliminates weekly campaign-attribution re-keying (~9 hrs/wk × 52).',
      },
      {
        label: 'Time to ROI',
        value: '< 6 months',
        detail: 'Marketing Cloud activated in Q1; payback hit before the Q3 board review.',
      },
      {
        label: 'Reporting Velocity',
        value: '2 weeks \u2192 same-day',
        detail: 'Campaign-attribution dashboards refresh from the Data Cloud feed instead of manual exports.',
      },
    ],
  },
  compellingEvent: {
    headline:
      'Q4 bundle pricing + Omega\u2019s fiscal year-end signature window both close Dec 5. Procurement requires final vendor selection by that date.',
    deadline: 'Sign by Dec 5',
    costOfInaction:
      'Slipping forfeits ~$110K in Q4 bundle discount and pushes implementation past Omega\u2019s H1 product launch \u2014 their executive sponsor\u2019s top OKR.',
  },
  buyingCenter: [
    {
      id: 'bc-amanda-rojas',
      name: 'Amanda Rojas',
      title: 'Chief Financial Officer',
      role: 'Economic Buyer',
      status: 'Skeptical',
      initials: 'AR',
      tintClass: 'bg-purple-100 text-purple-700',
      notes:
        'Approves any SaaS spend > $500K. Has not seen the quantified ROI deck \u2014 booking the executive review this week is the gating move.',
    },
    {
      id: 'bc-alex-mckinney',
      name: 'Alex McKinney',
      title: 'VP Marketing Operations',
      role: 'Champion',
      status: 'Engaged',
      initials: 'AM',
      tintClass: 'bg-emerald-100 text-emerald-700',
      notes:
        'Authored the original upgrade proposal internally. Will co-present the ROI model in the CFO review and is willing to commit to a Q1 implementation timeline publicly.',
    },
    {
      id: 'bc-priya-shah',
      name: 'Priya Shah',
      title: 'VP Sales',
      role: 'Decision Maker',
      status: 'Aligned',
      initials: 'PS',
      tintClass: 'bg-sky-100 text-sky-700',
      notes:
        'Owns the revenue OKR the upgrade targets. Wants the real-time MQL routing demo before final sign-off.',
    },
    {
      id: 'bc-brian-wright',
      name: 'Brian Wright',
      title: 'Director of Procurement',
      role: 'Blocker',
      status: 'Blocker',
      initials: 'BW',
      tintClass: 'bg-amber-100 text-amber-700',
      notes:
        'Anchored on a 5% discount baseline. Needs CFO override on the 8% tiered ask before legal redlines close Friday.',
    },
    {
      id: 'bc-marcus-lee',
      name: 'Marcus Lee',
      title: 'Director, Enterprise IT',
      role: 'Influencer',
      status: 'Aligned',
      initials: 'ML',
      tintClass: 'bg-zinc-100 text-zinc-700',
      notes:
        'Reviewing the Data Cloud security & residency posture. Cassidy delivered the SOC 2 / DPA package on Mon.',
    },
  ],
  mutualActionPlan: [
    {
      id: 'map-1',
      step: 'Technical validation complete (architecture review + SOC 2 / DPA delivered)',
      owner: 'Joint',
      dueDate: 'Mon, Nov 4',
      status: 'Done',
      notes: 'Confirmed by Marcus Lee (Enterprise IT) on the kickoff call.',
    },
    {
      id: 'map-2',
      step: 'Executive ROI review with CFO Amanda Rojas',
      owner: 'Acme',
      dueDate: 'Thu, Nov 14',
      status: 'In Progress',
      notes:
        'Joint deck owned by Alex McKinney + Acme AE. CFO\u2019s EA holding a 45-min slot pending confirmation.',
    },
    {
      id: 'map-3',
      step: 'Procurement discount alignment \u2014 lock the 8% tiered ask',
      owner: 'Joint',
      dueDate: 'Fri, Nov 22',
      status: 'At Risk',
      notes:
        'Brian Wright pushing back on the override. CFO sponsorship from step 2 is the unlock.',
    },
    {
      id: 'map-4',
      step: 'Legal redline pass on MSA + Data Cloud DPA',
      owner: 'Customer',
      dueDate: 'Wed, Nov 27',
      status: 'Upcoming',
    },
    {
      id: 'map-5',
      step: 'Executive signature window',
      owner: 'Customer',
      dueDate: 'Thu, Dec 5',
      status: 'Upcoming',
      notes: 'Hard deadline to preserve Q4 bundle pricing.',
    },
    {
      id: 'map-6',
      step: 'Provisioning + onboarding kickoff with Customer Success',
      owner: 'Joint',
      dueDate: 'Week of Dec 9',
      status: 'Upcoming',
    },
  ],
  competitiveStrategy: {
    competitors: [
      {
        name: 'HubSpot Marketing Hub Enterprise',
        posture: 'Active',
        strengths:
          'Familiar UI for the existing marketing team and a lower headline subscription number for the first year.',
        trapStrategy:
          'Anchor on real-time Data Cloud activation \u2014 HubSpot can\u2019t replicate cross-cloud attribution without a separate data pipeline, so the TCO and time-to-value gaps widen at year 2.',
      },
      {
        name: 'Adobe Marketo Engage + RT-CDP',
        posture: 'Lurking',
        strengths:
          'Adobe\u2019s creative-stack tie-in is attractive to Omega\u2019s brand team, who carry weight with the CMO.',
        trapStrategy:
          'Frame Marketo as a multi-vendor integration tax (separate CDP, separate analytics, separate identity layer) vs. the unified Marketing + Data Cloud bundle.',
      },
      {
        name: 'Status quo (Zapier glue + Hex dashboards)',
        posture: 'Active',
        strengths:
          '"Already paid for" \u2014 procurement\u2019s default fallback if the deal slips past Dec 5.',
        trapStrategy:
          'Quantify the 480 hrs/yr of ops time the current stack burns + the lost H1 attribution opportunity. Compelling event neutralizes "do nothing" once the cost is on paper.',
      },
    ],
  },
  closeRisks: [
    {
      id: 'risk-1',
      risk: 'CFO not yet sponsored on the expansion thesis',
      severity: 'High',
      mitigation:
        'Executive briefing booked for Nov 14 with the quantified ROI deck + payback model co-authored with Alex McKinney.',
      owner: 'Acme AE + Alex McKinney',
    },
    {
      id: 'risk-2',
      risk: 'Procurement discount override stalls before legal redlines',
      severity: 'High',
      mitigation:
        'Pre-brief CFO during Nov 14 review to secure the 8% override commitment, then walk procurement through it Nov 18.',
      owner: 'Acme AE',
    },
    {
      id: 'risk-3',
      risk: 'Competing MarTech vendor introduces a rip-and-replace pitch',
      severity: 'Medium',
      mitigation:
        'Deflection memo + side-by-side TCO model already in champion\u2019s hands. Booking a 30-min technical deep-dive with Priya Shah to neutralize before final sign-off.',
      owner: 'SE + Champion',
    },
    {
      id: 'risk-4',
      risk: 'Q4 budget freeze if macro outlook tightens before signature',
      severity: 'Medium',
      mitigation:
        'Compelling event (Dec 5 bundle expiry) is the forcing function. Reinforce in every weekly touchpoint that the freeze costs them ~$110K in lost discount + H1 attribution.',
      owner: 'Acme AE',
    },
    {
      id: 'risk-5',
      risk: 'Enterprise IT security review uncovers a new requirement',
      severity: 'Low',
      mitigation:
        'SOC 2 + Data Cloud DPA package delivered Nov 4; Marcus Lee confirmed no open items. Standing weekly check-in until contracts close.',
      owner: 'SE',
    },
  ],
  nextAction: {
    description:
      'Confirm CFO Amanda Rojas\u2019 calendar slot for the Nov 14 executive ROI review and circulate the joint deck draft for Alex McKinney\u2019s sign-off.',
    owner: 'Acme AE',
    dueDate: 'Tue, Nov 12',
  },
}

/**
 * Channel header tab identifier.
 *
 * Static-strip ids: `'chat'` and `'shared'` are always rendered in
 * the header.  `'opportunity-view'` and `'agentforce'` keep their
 * body routes so any latent flow that flips `tab` to either id
 * still renders the right body, but neither is surfaced in the
 * default tab strip anymore (the Opportunity view is now a
 * user-added custom tab via the `+` affordance).
 *
 * Custom-tab ids:
 *   - `'custom-account-plan'` renders the pinned Omega Account
 *     Plan record canvas (Details / Close Plan / Retro /
 *     Conversations).
 *   - `'custom-opportunity'` renders the pinned Omega Opportunity
 *     record canvas — committed when the user picks the "Omega,
 *     Inc — Upgrade" hero card from the AddTabModal's "Built for
 *     your org" section.  Same body shape as the legacy
 *     `OpportunityViewTab` so the record's full fact-sheet is what
 *     the user sees on activation.
 */
type ChannelTab =
  | 'chat'
  | 'shared'
  | 'opportunity-view'
  | 'agentforce'
  | 'custom-account-plan'
  | 'custom-opportunity'

/**
 * Static tab strip rendered to the left of the trailing `+` "Add a
 * tab" button. Custom tabs added at runtime live in component state
 * (see `customTabs`) and are concatenated after this list.
 *
 * Tab id / label mapping:
 *   `chat`   → "Posts"   — keeps the legacy id so the body-routing
 *                          switch (`tab === 'chat'`), scripted
 *                          typewriter primer, scroll-anchor effect,
 *                          and `Composer` mount condition all keep
 *                          working without touching every call site.
 *                          Surfaced to the user as the canonical
 *                          Teams "Posts" tab label.
 *   `shared` → "Shared"  — placeholder Teams-style Files / Shared
 *                          surface (empty-state body in the
 *                          prototype; no real share targets wired).
 *
 * The previous `agentforce` and `opportunity-view` static entries
 * have been pulled from the strip — the GA narrative pins the
 * Opportunity record as a *user-added* custom tab via the `+`
 * affordance (the AddTabModal's hero card commits an
 * `omega-opportunity` tab on click), so leaving the static
 * "Opportunity View" entry alongside it would double up the same
 * record in the header.  The Agentforce surface is reachable
 * through the channel's scripted Agentforce bubbles, so it
 * doesn't need a dedicated tab in the default chrome either.
 * The body routes for both ids remain in
 * {@link ChannelTab} so any latent flow that flips `tab` to
 * either id still renders the right body without surfacing the
 * tab in the strip.
 */
const STATIC_CHANNEL_TABS: { id: ChannelTab; label: string }[] = [
  { id: 'chat', label: 'Posts' },
  { id: 'shared', label: 'Shared' },
]

/**
 * Pick which seed transcript renders at the top of the channel.
 *
 *   - `'mvp'` (default) — the 4-message MVP seed used by every
 *     plain landing and the MVP `Agentforce Chat • In Channel`
 *     Demo Links entry.  Keeps the channel reading as a clean
 *     team thread until the user @-mentions Agentforce.
 *   - `'ga'` — the 8-message GA seed surfaced when the user lands
 *     here via the GA `Agentforce • Top 5 Leads` hand-off
 *     (Agentforce assigns leads → Chat-tab badge → user clicks
 *     Chat).  Includes the closing Agentforce bubble sharing the
 *     newly-created Omega upgrade Opportunity card.
 */
type OmegaChannelSeedVariant = 'mvp' | 'ga'

export function OmegaChannelStage({
  seedVariant = 'mvp',
}: {
  seedVariant?: OmegaChannelSeedVariant
} = {}) {
  /*
   * `cardInlineEdit` — `gadesign` always ships the GA scope, so the
   * chat-side {@link SalesforceOpportunityUnfurlCard} is
   * unconditionally inline-editable.
   */
  const cardInlineEdit = true
  /*
   * Effective MVP seed.  Defaults to `CONVERSATION`
   * (`STANDARD_CONVERSATION`).  When the host arms the Acme
   * renewal scene via the Demo Links → "Chat • Draft Email" entry
   * point (see `acmeRenewalScene.ts`), the seed is overridden with
   * the Acme renewal thread so the seller lands on the renewal
   * bubble + Draft Email CTA flow.
   *
   * Consumed inside `useMemo` so the singleton is read on mount
   * exactly once — re-mounts via `omegaChannelResetKey` bumps
   * fire the consume again, intra-mount tab switches do not.
   */
  const effectiveMvpConversation = useMemo<ChannelMessage[]>(() => {
    if (consumeAcmeRenewalScene()) {
      return [...ACME_LAST_WEEK_TEAMMATE_MESSAGES, ACME_RENEWAL_NUDGE_MESSAGE]
    }
    return CONVERSATION
  }, [])
  const [tab, setTab] = useState<ChannelTab>('chat')
  const [draft, setDraft] = useState('')
  /**
   * Custom tabs added at runtime via the trailing `+` "Add a tab"
   * button. Each entry is rendered after the static tab strip and
   * activates the `'custom-account-plan'` body when selected. The
   * prototype only supports adding the Omega Account Plan record,
   * so the array holds at most one entry — duplicate Save attempts
   * keep the existing tab and just re-select it.
   */
  const [customTabs, setCustomTabs] = useState<
    Array<{ id: ChannelTab; label: string; recordId: string; tooltip?: string }>
  >([])
  /**
   * Latches `true` after the user clicks the inline "Simulate Time
   * Lapse" button anchored next to the Agentforce close-plan
   * bubble. Once flipped, the button never re-renders and the
   * scripted celebration messages can't be appended a second time.
   */
  const [timeLapseFired, setTimeLapseFired] = useState(false)
  /**
   * Latches `true` the moment the Agentforce close-plan card is
   * delivered to the channel (end of
   * `runAgentforceDraftClosePlanFlow`).  Passed to the right-rail
   * Opportunity detail panel as `showClosePlan` so the panel's
   * Close Plan tab stays hidden until the card lands — the GA
   * narrative explicitly asks for the tab to materialize only
   * after the seller has prompted Agentforce for the close plan.
   * Reset whenever the channel remounts (via `omegaChannelResetKey`
   * upstream) so a fresh GA landing always starts with the tab
   * hidden again.
   */
  const [closePlanPresented, setClosePlanPresented] = useState(false)
  /**
   * `true` while the `AddTabModal` is mounted. Driven by the trailing
   * `+` button in the channel header; closing the modal (Close /
   * Escape / backdrop click / Save) flips this back to `false`.
   */
  const [addTabModalOpen, setAddTabModalOpen] = useState(false)
  /**
   * Map of `post.id` → applied reaction emoji. Same shape as the
   * Agentforce transcript's reaction map so the parent post and
   * each reply can be reacted to independently.
   */
  const [reactionsByPost, setReactionsByPost] = useState<Record<string, QuickReactionEmoji>>({})
  /**
   * Right-rail Salesforce Opportunity detail panel — populated when
   * the user clicks the inline Opportunity adaptive card embedded in
   * the Agentforce message. Cleared by the panel's Close button. The
   * panel is rendered as a sibling `<aside>` next to the channel
   * `<main>`, mirroring the `MainStage-Chat` layout so the chat
   * column shrinks to make room and the panel chrome (title +
   * dismiss + Details / Conversations tabs) matches every other
   * right-rail Salesforce panel in the app.
   */
  const [opportunityDetail, setOpportunityDetail] =
    useState<SalesforceOpportunityCard | null>(null)
  /*
   * Section the right-rail Opportunity panel (and the pinned
   * Opportunity / Close Plan custom tabs) should scroll into view
   * on mount.  Set by `openOpportunityDetail` /
   * `openOpportunityClosePlanFromCard` based on the deal lifecycle:
   * closed-won opportunities (which carry a `retroItems` payload +
   * render an inline Retro section on the chat card) land on the
   * Retro section; close-plan card click-throughs land on the
   * Close Plan section; everything else leaves the cue `undefined`
   * so the surface scrolls to the top (Record details first).
   *
   * Replaces the deprecated `opportunityDetailInitialTab` —
   * surfaces no longer carry tabs; the cue picks which section to
   * scroll into view, not which tab to select.
   */
  const [opportunityDetailInitialSection, setOpportunityDetailInitialSection] =
    useState<OpportunitySection | undefined>(undefined)
  const closeOpportunityDetail = useCallback(() => setOpportunityDetail(null), [])

  /**
   * Per-field overrides applied to the Omega upgrade opportunity by
   * the side-panel "Confirm changes" sticky footer. Merged on top of
   * the base record (or the closed-won snapshot, if the time-lapse
   * flow already promoted the deal) when computing the
   * `effectiveOpportunity` rendered everywhere in the channel — side
   * panel, pinned Close Plan tab, inline opportunity cards. Keyed by
   * `FieldRow` id (`stage`, `closeDate`, `amount`, …).
   */
  const [opportunityOverrides, setOpportunityOverrides] = useState<
    Partial<SalesforceOpportunityCard>
  >({})

  /**
   * Right-rail Account detail panel (Account Plan tab) — populated
   * when the user clicks the close-plan adaptive card delivered by
   * Agentforce. Mutually exclusive with `opportunityDetail`; opening
   * either side panel clears the other so the right rail always
   * shows at most one record.
   */
  const [accountDetail, setAccountDetail] = useState<{
    account: SalesforceAccountCard
    plan: SalesforceAccountPlanCard
    /**
     * "Last refresh" stamp threaded into the panel's shared Salesforce
     * attribution footer. Sourced from the originating chat message's
     * `postedAt` (e.g. "9:13 AM" for the Agentforce close-plan reply)
     * so the right-rail panel echoes the same timestamp the user just
     * clicked through.
     */
    attributionUpdatedAt?: string
    /**
     * Initial tab the right-rail Account panel should land on.
     *   - `'plan'` (default for close-plan card click-through) — the
     *     historic entry point centers on the deal strategy.
     *   - `'details'` (Account name link click-through from an
     *     Opportunity card) — the seller asked for the Account
     *     record fact-sheet first, so the panel mirrors that intent
     *     instead of bouncing them to the Plan tab.
     */
    initialTabId?: 'details' | 'plan'
  } | null>(null)
  const openAccountPlanDetail = useCallback(
    (plan: SalesforceAccountPlanCard, attributionUpdatedAt?: string) => {
      if (!plan.accountRecord) return
      setOpportunityDetail(null)
      setAccountDetail({
        account: plan.accountRecord,
        plan,
        attributionUpdatedAt,
        initialTabId: 'plan',
      })
    },
    [],
  )
  /**
   * Account-name click-through from an inline Opportunity unfurl
   * card.  Routes the click to the right-rail Account detail panel
   * landed on the Details tab (vs the Account-Plan-tab landing the
   * close-plan flow uses).  Bundles `OMEGA_ACCOUNT_PLAN` as the
   * panel's plan tab payload so the seller can still pivot to the
   * close strategy without re-opening the panel.
   */
  const openOmegaAccountDetail = useCallback(() => {
    setOpportunityDetail(null)
    setAccountDetail({
      account: OMEGA_ACCOUNT,
      plan: OMEGA_ACCOUNT_PLAN,
      attributionUpdatedAt: 'Today, 9:05 AM',
      initialTabId: 'details',
    })
  }, [])
  const closeAccountDetail = useCallback(() => setAccountDetail(null), [])
  const openOpportunityDetail = useCallback((opp: SalesforceOpportunityCard) => {
    setAccountDetail(null)
    /*
     * Closed-won deals carry retro items and render a Retro section
     * inline on the chat card — scrolling the panel to the Retro
     * section on open makes the click feel like an expansion of
     * that section instead of a context switch.  Everything else
     * leaves the focus cue `undefined` so the panel scrolls to the
     * top (Record details first), matching the GA Top 5 Leads →
     * channel Omega card hand-off the demo deck centers on.
     */
    const hasRetro = Boolean(opp.retroItems && opp.retroItems.length > 0)
    setOpportunityDetailInitialSection(hasRetro ? 'retro' : undefined)
    setOpportunityDetail(opp)
  }, [])

  /**
   * Messages appended after the static {@link CONVERSATION} as a
   * result of in-session activity (the @agentforce → call-transcript
   * scripted flow). Kept separate so the seed conversation always
   * paints first and isn't perturbed when the demo flow runs.
   */
  const [appendedMessages, setAppendedMessages] = useState<ChannelMessage[]>([])
  /**
   * Scripted-flow cursor. The composer's `onEmptyEnter` handler
   * (and the GA auto-fire `useEffect` below) uses this to pick
   * which prompt to type next, and `send()` uses it to advance
   * to the next step once a scripted prompt is dispatched.
   *
   * Initial step depends on the `seedVariant` the parent picked:
   *
   *   - GA → `'before-summarize-call'` so the channel auto-primes
   *     the composer with the "@agentforce summarize the most
   *     recent call related to this" prompt the moment the
   *     seller lands here from the Top 5 Leads hand-off.
   *   - MVP → `'before-pull-opportunities'` matches the historic
   *     MVP `Agentforce Chat • In Channel` narrative (pull
   *     pipeline → update Assurity close date → create Acme
   *     extension).
   */
  const [demoStep, setDemoStep] = useState<OmegaDemoStep>(
    seedVariant === 'ga' ? 'before-summarize-call' : 'before-pull-opportunities',
  )
  const composerRef = useRef<HTMLTextAreaElement | null>(null)
  const scrollerRef = useRef<HTMLDivElement | null>(null)
  const pendingTimers = useRef<number[]>([])
  /**
   * Latches each scripted typewriter step once it *completes* — so a
   * re-focus after the prompt has fully played out won't replay it.
   * Interrupted / cancelled typewriters intentionally do not latch,
   * so the user can retry the same prompt by re-focusing the
   * composer.
   */
  const playedScriptStepsRef = useRef<Set<OmegaDemoStep>>(new Set())
  /**
   * Tracks the in-flight typewriter session so manual edits can
   * cancel the script (same pattern as `AgentforceStage`).
   */
  const expectedTypewriterLengthRef = useRef<number | null>(null)
  /**
   * Ref-mirror of `draft` so `setTimeout` callbacks scheduled by
   * the MVP + Pilot auto-fire-on-mount / auto-fire-post-response
   * `useEffect` below can read the LATEST composer contents when
   * the timer fires (not the stale closure value from the render
   * that scheduled the timer).  Assigned imperatively during
   * render (cheap, no `useEffect` overhead) so the ref stays in
   * lock-step with `draft` on every render pass.  Consumed only
   * by the pre-fire guard that skips the auto-fire when the user
   * has started typing manually during the delay window.
   */
  const draftRef = useRef(draft)
  draftRef.current = draft

  useEffect(() => {
    const timers = pendingTimers.current
    return () => {
      timers.forEach((t) => window.clearTimeout(t))
    }
  }, [])

  /**
   * Scroll the chat pane to the bottom whenever the appended-messages
   * array changes — covers user sends, typing-indicator appends, and
   * the typing → agent-reply swap so the most recent activity is
   * always visible.
   */
  useEffect(() => {
    const el = scrollerRef.current
    if (!el) return
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [appendedMessages])

  /*
   * Reset the shared scroller to a sensible position whenever the
   * user switches tabs. The Omega stage uses a single overflow
   * scroller for every tab body, so without this effect the
   * scrollTop "bleeds" between tabs (e.g. Account Plan parks at
   * top → coming back to Chat lands at the top instead of on the
   * most recent message).
   *
   *   - `custom-account-plan` → top, so the full Account Plan body
   *     is visible from the first row.
   *   - `chat` → bottom, so the most recent message (which is the
   *     lowest in the list) is the lowest on screen — matches the
   *     standard Teams chat re-entry behavior. Runs in a microtask
   *     after layout so the just-rendered chat content is measured
   *     correctly before we read `scrollHeight`.
   *
   * Mutates the DOM only — no `setState` inside the effect — so
   * the `react-hooks/set-state-in-effect` lint rule stays quiet.
   */
  useEffect(() => {
    const el = scrollerRef.current
    if (!el) return
    if (tab === 'custom-account-plan' || tab === 'custom-opportunity') {
      el.scrollTo({ top: 0, behavior: 'auto' })
      return
    }
    if (tab === 'chat') {
      /*
       * Defer to the next frame so the Chat tab's DOM has been
       * committed and `scrollHeight` reflects the full message
       * list before we jump.
       */
      requestAnimationFrame(() => {
        const next = scrollerRef.current
        if (!next) return
        next.scrollTo({ top: next.scrollHeight, behavior: 'auto' })
      })
    }
  }, [tab])

  function newMsgId() {
    return `omega-msg-${Math.random().toString(36).slice(2)}`
  }

  function appendMessage(m: ChannelMessage) {
    setAppendedMessages((prev) => [...prev, m])
  }

  function replaceMessage(id: string, next: ChannelMessage) {
    setAppendedMessages((prev) => prev.map((m) => (m.id === id ? next : m)))
  }

  /**
   * Ref-mirror of `appendedMessages` — read synchronously by
   * handlers that need to look up a message's payload by id
   * BEFORE `setAppendedMessages` has been committed on the next
   * render.  Consumed by `confirmAgentforceCloseDateUpdate` /
   * `cancelAgentforceCloseDateUpdate` to route the inline-edit
   * flow's pending-update bubbles (which stash the fully-updated
   * opportunity payload on `pendingUpdateCard.updatedRecord`).
   * Assigned imperatively during render so the ref stays in
   * lock-step with `appendedMessages` on every render pass.
   */
  const appendedMessagesRef = useRef(appendedMessages)
  appendedMessagesRef.current = appendedMessages

  function cancelTypewriter() {
    expectedTypewriterLengthRef.current = null
  }

  function playTypewriter(text: string, onComplete?: () => void) {
    let i = 0
    expectedTypewriterLengthRef.current = 0
    const tick = () => {
      if (expectedTypewriterLengthRef.current === null) return
      i += 1
      const next = text.slice(0, i)
      expectedTypewriterLengthRef.current = next.length
      setDraft(next)
      if (i < text.length) {
        const timer = window.setTimeout(tick, 32)
        pendingTimers.current.push(timer)
      } else {
        expectedTypewriterLengthRef.current = null
        onComplete?.()
      }
    }
    const initial = window.setTimeout(tick, 220)
    pendingTimers.current.push(initial)
  }

  /**
   * Wrap the composer's `setDraft` so any keystroke whose length
   * doesn't match the typewriter's expected next-state is treated as
   * a manual edit and cancels the in-flight script.
   */
  const setDraftFromComposer = useCallback((next: string) => {
    if (
      expectedTypewriterLengthRef.current !== null &&
      next.length !== expectedTypewriterLengthRef.current
    ) {
      cancelTypewriter()
    }
    setDraft(next)
  }, [])

  /**
   * Narrow focus-driven trigger — wired to the composer's `onFocus`
   * so the GA `'before-followup-team'` step's typewriter fires the
   * moment Geeta's cursor lands on the channel composer (matches
   * the user-spec'd "when the User clicks into the composer,
   * simulate the User typing a message to Alex and Ashley"
   * behaviour).  Scoped to that one step on purpose — every other
   * scripted step still requires the empty-Enter gesture so
   * landing the cursor on the composer doesn't commit the demoer
   * to a prompt they didn't intend.
   */
  function maybeStartFollowupTypewriterOnFocus() {
    if (demoStep !== 'before-followup-team') return
    maybeStartScriptedTypewriter()
  }

  /**
   * Triggered solely by `onEmptyEnter` (pressing Enter on an empty
   * composer) so users can kick off whichever scripted prompt is
   * next in the demo sequence. Click-into-composer (`onFocus`)
   * intentionally no longer auto-starts the typewriter — landing
   * the cursor on the composer should not commit the user to a
   * scripted prompt; they have to confirm by pressing Enter.
   * Exception: the GA `'before-followup-team'` step is dispatched
   * by {@link maybeStartFollowupTypewriterOnFocus} so the audience
   * sees Geeta's deal-team note auto-type the second she clicks
   * into the composer (no extra keystroke required).  No-ops once
   * that step's script has played, or while the user has a draft
   * in progress.
   */
  function maybeStartScriptedTypewriter() {
    if (draft.trim() !== '') return
    if (expectedTypewriterLengthRef.current !== null) return

    if (
      demoStep === 'before-summarize-call' &&
      !playedScriptStepsRef.current.has(demoStep)
    ) {
      playTypewriter(AGENTFORCE_SUMMARIZE_CALL_PROMPT, () => {
        playedScriptStepsRef.current.add('before-summarize-call')
      })
    } else if (
      demoStep === 'before-draft-close-plan' &&
      !playedScriptStepsRef.current.has(demoStep)
    ) {
      playTypewriter(AGENTFORCE_DRAFT_CLOSE_PLAN_PROMPT, () => {
        playedScriptStepsRef.current.add('before-draft-close-plan')
      })
    } else if (
      demoStep === 'before-followup-team' &&
      !playedScriptStepsRef.current.has(demoStep)
    ) {
      playTypewriter(AGENTFORCE_FOLLOWUP_TEAM_PROMPT, () => {
        playedScriptStepsRef.current.add('before-followup-team')
      })
    } else if (
      demoStep === 'before-pull-opportunities' &&
      !playedScriptStepsRef.current.has(demoStep)
    ) {
      playTypewriter(AGENTFORCE_PULL_OPPS_PROMPT, () => {
        playedScriptStepsRef.current.add('before-pull-opportunities')
      })
    } else if (
      demoStep === 'before-update-close-date' &&
      !playedScriptStepsRef.current.has(demoStep)
    ) {
      playTypewriter(AGENTFORCE_UPDATE_CLOSE_DATE_PROMPT, () => {
        playedScriptStepsRef.current.add('before-update-close-date')
      })
    } else if (
      demoStep === 'before-create-opportunity' &&
      !playedScriptStepsRef.current.has(demoStep)
    ) {
      playTypewriter(AGENTFORCE_CREATE_OPPORTUNITY_PROMPT, () => {
        playedScriptStepsRef.current.add('before-create-opportunity')
      })
    }
  }

  function send(message?: string) {
    // Block stray Enter / Send presses while a scripted typewriter
    // is mid-stream — otherwise the user can accidentally ship a
    // partial prompt (e.g. just "@agentforce") into the channel and
    // skip the rest of the scripted flow.
    if (message === undefined && expectedTypewriterLengthRef.current !== null) {
      return
    }
    cancelTypewriter()
    const text = (message ?? draft).trim()
    if (!text) return
    setDraft('')

    if (text === AGENTFORCE_SUMMARIZE_CALL_PROMPT) {
      runAgentforceSummarizeCallFlow(text)
      /*
       * Summarize-call is GA's opening scripted turn.  Advance
       * to `'before-draft-close-plan'` so the next empty-Enter
       * primes the close-plan request prompt (the second beat
       * of the GA narrative).
       */
      setDemoStep('before-draft-close-plan')
    } else if (text === AGENTFORCE_DRAFT_CLOSE_PLAN_PROMPT) {
      runAgentforceDraftClosePlanFlow(text)
      /*
       * Once the close-plan card lands, the GA narrative pivots from
       * the Agentforce turn back to a human-to-human follow-up.
       * Advance to `'before-followup-team'` so the next time Geeta's
       * cursor lands on the composer (focus event), the typewriter
       * auto-types her note to Alex + Ashley — pressing Send then
       * dispatches it and auto-fires the chronologically-spaced
       * teammate check-ins via `runTimeLapseAWeekLaterFlow`.
       * Replaces the legacy "snap straight to done + render the
       * Simulate Time Lapse pill" path.
       */
      setDemoStep('before-followup-team')
    } else if (text === AGENTFORCE_FOLLOWUP_TEAM_PROMPT) {
      runAgentforceFollowupAndTimeLapseFlow(text)
      /*
       * Followup is the terminal scripted turn for the GA Top 5
       * Leads → Omega channel narrative.  Snap to `'done'` so
       * subsequent empty-Enters do nothing and any free-form user
       * input is routed through `runGenericMessageFlow`.
       */
      setDemoStep('done')
    } else if (text === AGENTFORCE_PULL_OPPS_PROMPT) {
      runAgentforcePullOppsFlow(text)
      setDemoStep('before-update-close-date')
    } else if (text === AGENTFORCE_UPDATE_CLOSE_DATE_PROMPT) {
      /*
       * Hold the demo step on `before-update-close-date` until
       * the user resolves the pending bubble — the close-date
       * write is two-step now (pending → confirm/cancel) and
       * the next typewriter prompt should fire only once the
       * confirmation gesture lands.  See
       * `confirmAgentforceCloseDateUpdate` /
       * `cancelAgentforceCloseDateUpdate` for the transition.
       */
      runAgentforceUpdateCloseDateFlow(text)
    } else if (text === AGENTFORCE_CREATE_OPPORTUNITY_PROMPT) {
      runAgentforceCreateOpportunityFlow(text)
      /*
       * Create-opportunity is now the terminal scripted step for
       * the MVP `Agentforce Chat • In Channel` flow — the
       * downstream close-plan / Time Lapse / retro / celebration
       * turns were dropped from the MVP design.  Snap straight to
       * `'done'` so the empty-Enter typewriter falls quiet and
       * subsequent user input is treated as a free-form channel
       * message via `runGenericMessageFlow`.
       */
      setDemoStep('done')
    } else {
      runGenericMessageFlow(text)
    }
  }

  /**
   * GA-only opening scripted Agentforce turn — kicks in after the
   * user sends the {@link AGENTFORCE_SUMMARIZE_CALL_PROMPT}.
   * Appends the user prompt (with `@agentforce` mention
   * highlighting), shows the typing indicator for ~2.2s, then
   * swaps in a structured call summary bubble formatted to
   * match the Salesforce-design reference (key topics,
   * customer priorities, concerns / blockers, next steps,
   * overall sentiment, "Let me know if you want me to log
   * additional notes…" trailing line).
   */
  function runAgentforceSummarizeCallFlow(text: string) {
    /*
     * The GA seed ends at 9:07 AM (Agentforce sharing the newest
     * Omega Opportunity card), so the seller's summarize prompt
     * lands at 9:08 AM and the structured reply at 9:09 AM —
     * keeps the channel's chronology monotonic.
     */
    appendMessage({
      id: newMsgId(),
      author: { kind: 'me' },
      postedAt: '9:08 AM',
      body: text,
      highlightMentions: true,
    })

    /*
     * Pilot delay randomization — swap the fixed 2200ms
     * `deliverReply` for a 1000-7000ms uniform-random value on
     * the pilot bundle (see `randomAgentforceThinkDelayMs`).
     * Non-pilot bundles preserve the 2200ms value so historical
     * choreography timing stays deterministic.  Captured to a
     * local so we can offset from the typing-appearance beat.
     */
    const primaryDelayMs = randomAgentforceThinkDelayMs('primary')
    const typingId = newMsgId()
    const showTyping = window.setTimeout(() => {
      appendMessage({
        id: typingId,
        author: { kind: 'sf', name: 'Agentforce' },
        postedAt: '',
        typing: true,
        thinkingLabels: AGENTFORCE_FLOW_LABELS.synthesizeArtifact,
        thinkingSequential: true,
      })
    }, 500)
    pendingTimers.current.push(showTyping)

    const deliverReply = window.setTimeout(() => {
      replaceMessage(typingId, {
        id: typingId,
        author: { kind: 'sf', name: 'Agentforce' },
        postedAt: '9:09 AM',
        bodyNode: <OmegaCallSummary />,
      })
    }, 500 + primaryDelayMs)
    pendingTimers.current.push(deliverReply)
  }

  /**
   * GA-only follow-on scripted Agentforce turn — kicks in after
   * the user sends the {@link AGENTFORCE_DRAFT_CLOSE_PLAN_PROMPT}
   * (typically right after the call-summary reply).
   *
   * Two-beat reply, matching the GA narrative the user requested:
   *
   *   1. Typing indicator for ~1.4s → swap in a short
   *      acknowledgement text bubble at 9:11 AM:
   *      "I can draft a close plan for you. Let me get to work…"
   *      Lets the seller see that Agentforce parsed the question
   *      before the heavyweight card lands.
   *   2. Second typing indicator for ~1.8s → swap in the close-
   *      plan card bubble at 9:12 AM (Agentforce-styled adaptive
   *      wrapper + `SalesforceAccountPlanUnfurlCard` underneath).
   *
   * The card payload sets `opensOpportunityClosePlan: true` so
   * `MessageBubble`'s `accountPlanCard` branch routes the card's
   * click to `onOpenOpportunityClosePlan` (Opportunity panel,
   * `'closePlan'` initial tab) instead of the legacy
   * `onOpenAccountPlanDetail` (Account panel, Account Plan tab).
   *
   * Side effect: flips `closePlanPresented` to `true` the moment
   * the card lands so the right-rail Opportunity panel's Close
   * Plan tab becomes visible (gated by the new `showClosePlan`
   * prop on `SalesforceOpportunityDetailPanel`).
   */
  function runAgentforceDraftClosePlanFlow(text: string) {
    /*
     * Chronology after the 9:09 AM call-summary reply:
     *   prompt           @ 9:10 AM
     *   acknowledgement  @ 9:11 AM (text only)
     *   close-plan card  @ 9:12 AM
     */
    appendMessage({
      id: newMsgId(),
      author: { kind: 'me' },
      postedAt: '9:10 AM',
      body: text,
      highlightMentions: true,
    })

    /*
     * Beat 1 — typing indicator → short acknowledgement bubble.
     * Typing dots appear after a brief 500ms beat and linger for
     * the ack-delay window (500-2000ms randomized on pilot; fixed
     * 1400ms on every other bundle) before the "Let me get to
     * work…" ack lands.  Pilot bundle uses the sequential
     * `synthesizeArtifact` label sequence so this ack beat opens
     * on "Understanding your request…".
     */
    const ackDelayMs = randomAgentforceThinkDelayMs('ack')
    const primaryDelayMs = randomAgentforceThinkDelayMs('primary')
    const ACK_TYPING_APPEAR_AT_MS = 500
    const ACK_DELIVER_AT_MS = ACK_TYPING_APPEAR_AT_MS + ackDelayMs
    const CARD_TYPING_APPEAR_AT_MS = ACK_DELIVER_AT_MS + 500
    const CARD_DELIVER_AT_MS = CARD_TYPING_APPEAR_AT_MS + primaryDelayMs

    const ackTypingId = newMsgId()
    const showAckTyping = window.setTimeout(() => {
      appendMessage({
        id: ackTypingId,
        author: { kind: 'sf', name: 'Agentforce' },
        postedAt: '',
        typing: true,
        thinkingLabels: AGENTFORCE_FLOW_LABELS.synthesizeArtifact,
        thinkingSequential: true,
      })
    }, ACK_TYPING_APPEAR_AT_MS)
    pendingTimers.current.push(showAckTyping)

    const deliverAck = window.setTimeout(() => {
      replaceMessage(ackTypingId, {
        id: ackTypingId,
        author: { kind: 'sf', name: 'Agentforce' },
        postedAt: '9:11 AM',
        body: 'I can draft a close plan for you. Let me get to work…',
      })
    }, ACK_DELIVER_AT_MS)
    pendingTimers.current.push(deliverAck)

    /*
     * Beat 2 — second typing indicator + close-plan card.  Appended
     * *after* the acknowledgement bubble so the typing dots
     * visually resume below the ack rather than replacing it.
     * Both beats are gated `sequential` on the same
     * `synthesizeArtifact` sequence — beat 1's ack sees the early
     * labels, beat 2's card typing rewinds to index 0 and lets
     * the rotation get further into the sequence during the
     * longer primary window.
     */
    const cardTypingId = newMsgId()
    const showCardTyping = window.setTimeout(() => {
      appendMessage({
        id: cardTypingId,
        author: { kind: 'sf', name: 'Agentforce' },
        postedAt: '',
        typing: true,
        thinkingLabels: AGENTFORCE_FLOW_LABELS.synthesizeArtifact,
        thinkingSequential: true,
      })
    }, CARD_TYPING_APPEAR_AT_MS)
    pendingTimers.current.push(showCardTyping)

    const deliverCard = window.setTimeout(() => {
      replaceMessage(cardTypingId, {
        id: cardTypingId,
        author: { kind: 'sf', name: 'Agentforce' },
        postedAt: '9:12 AM',
        /*
         * Bold the Opportunity name inline so the seller scans
         * straight to the record this plan is for.  The second
         * sentence ("Click the card to review …") was dropped —
         * the WinStrategyTeaser + "See More" affordance inside
         * the card body now telegraphs the navigation, so the
         * meta-sentence above just adds noise.  Plain-text
         * `body` is kept as the screen-reader / unfurl fallback.
         */
        body: "Here's a drafted close plan for Omega, Inc — Upgrade",
        bodyNode: (
          <p className="mt-1 text-[13px] leading-[18px] text-teams-text-primary">
            Here&rsquo;s a drafted close plan for{' '}
            <span className="font-semibold">Omega, Inc — Upgrade</span>
          </p>
        ),
        accountPlanCard: {
          /*
           * Bubble heading reads "Opportunity Close Plan" (no
           * bullet) so the chat-side label matches the
           * `ModernPlanHeader` subtitle on the card body below it
           * — keeps the deal-centric framing consistent across the
           * Agentforce announcement bubble + the card it wraps.
           */
          heading: 'Opportunity Close Plan',
          opensOpportunityClosePlan: true,
        },
      })
      setClosePlanPresented(true)
    }, CARD_DELIVER_AT_MS)
    pendingTimers.current.push(deliverCard)
  }

  /**
   * Opening scripted Agentforce turn — kicks in after the user
   * sends the {@link AGENTFORCE_PULL_OPPS_PROMPT}. Appends the user
   * prompt (with `@agentforce` mention highlighting), shows the
   * typing indicator, then swaps in an embedded
   * `AgentforceOpportunitiesListCard` rendering the
   * {@link NW_OPEN_OPPORTUNITIES} 18-row pipeline. Row clicks are
   * intentionally left unwired — the MVP `Agentforce Chat • In
   * Channel` flow keeps the deep-dive side panels reserved for the
   * GA experience.
   */
  function runAgentforcePullOppsFlow(text: string) {
    appendMessage({
      id: newMsgId(),
      author: { kind: 'me' },
      postedAt: '9:06 AM',
      body: text,
      highlightMentions: true,
    })

    const pullOppsPrimaryDelayMs = randomAgentforceThinkDelayMs('primary')
    const typingId = newMsgId()
    const showTyping = window.setTimeout(() => {
      appendMessage({
        id: typingId,
        author: { kind: 'sf', name: 'Agentforce' },
        postedAt: '',
        typing: true,
        thinkingLabels: AGENTFORCE_FLOW_LABELS.pullOpportunities,
        thinkingSequential: true,
      })
    }, 500)
    pendingTimers.current.push(showTyping)

    const deliverReply = window.setTimeout(() => {
      replaceMessage(typingId, {
        id: typingId,
        author: { kind: 'sf', name: 'Agentforce' },
        postedAt: '9:07 AM',
        body:
          "Here are all of your open opportunities. Click any row to dive into the record.",
        opportunitiesListCard: {
          heading: 'Open Opportunities',
          opportunities: NW_OPEN_OPPORTUNITIES,
          attributionUpdatedAt: '9:07 AM',
        },
      })
    }, 500 + pullOppsPrimaryDelayMs)
    pendingTimers.current.push(deliverReply)
  }

  /**
   * Click handler for the embedded
   * {@link AgentforceOpportunitiesListCard}'s Name column —
   * appends a fresh Agentforce bubble below the listview that
   * carries the clicked opportunity's record card.  Matches the
   * "render in a separate message below" pattern the user spec'd
   * for the MVP `Agentforce Chat • In Channel` flow so the
   * right-rail detail panel stays gated to GA.
   *
   * Each reveal lands as a new message (no de-dupe) so the demoer
   * can sequence multiple records — keeps the transcript honest
   * about which row was just inspected.
   *
   * `disableSidePanel: true` strips both the `onOpenDetail`
   * wiring AND the Account hyperlink on the inline card (see
   * `MessageBubble.opportunityCard` branch), consistent with the
   * MVP rule that this surface doesn't advertise click-throughs
   * the demo isn't ready to resolve.
   */
  function revealOpportunityRecord(opp: SalesListOpportunity) {
    const typingId = newMsgId()
    /*
     * `revealOpportunityRecord` is a user-triggered follow-up
     * (row-click on the opportunities list) — the seller expects
     * a snappy response, so we intentionally keep the fixed
     * 1200ms delay rather than routing through
     * `randomAgentforceThinkDelayMs` (which would occasionally
     * roll a 5-7s wait for a click that reads as a direct
     * lookup).  No flow-specific label sequence either — the
     * default random pool paints a fresh label on each row-
     * click, which stays coherent for the ~1.2s window.
     */
    appendMessage({
      id: typingId,
      author: { kind: 'sf', name: 'Agentforce' },
      postedAt: '',
      typing: true,
    })

    const deliverReply = window.setTimeout(() => {
      replaceMessage(typingId, {
        id: typingId,
        author: { kind: 'sf', name: 'Agentforce' },
        postedAt: '9:17 AM',
        bodyNode: (
          <>
            Here are the details for{' '}
            <span className="font-semibold">{opp.name}</span>.
          </>
        ),
        opportunityCard: {
          payload: opp.panel,
          attributionUpdatedAt: '9:17 AM',
          disableSidePanel: true,
        },
      })
    }, 1200)
    pendingTimers.current.push(deliverReply)
  }

  /**
   * Second scripted Agentforce turn — kicks in after the user
   * sends the {@link AGENTFORCE_UPDATE_CLOSE_DATE_PROMPT}.
   *
   * Two-turn confirmation flow (mirrors the matching
   * `SalesforceAppAgentforceChatPanel` flow so the channel and
   * Salesforce-app MVP surfaces stay aligned):
   *
   *   1. User bubble lands (with `@agentforce` mention
   *      highlighting), Agentforce types for ~2.2s, then a bubble
   *      carrying the intro line + a
   *      {@link SalesforcePendingUpdateCard} diffing the single
   *      field about to change (Close Date → Oct 5, 2026) + Cancel
   *      / Confirm Update CTAs replaces the typing indicator.
   *   2. Confirm hands off to
   *      {@link confirmAgentforceCloseDateUpdate} which swaps the
   *      pending bubble for a typing indicator → post-write
   *      success bubble (`Opportunity Updated` heading +
   *      confirmation copy + {@link SalesforceOpportunityUnfurlCard}
   *      with the patched record).  Cancel hands off to
   *      {@link cancelAgentforceCloseDateUpdate} which swaps the
   *      bubble for a brief "no changes made" acknowledgement.
   */
  function runAgentforceUpdateCloseDateFlow(text: string) {
    appendMessage({
      id: newMsgId(),
      author: { kind: 'me' },
      postedAt: '9:08 AM',
      body: text,
      highlightMentions: true,
    })

    const updateClosePrimaryDelayMs = randomAgentforceThinkDelayMs('primary')
    const typingId = newMsgId()
    const showTyping = window.setTimeout(() => {
      appendMessage({
        id: typingId,
        author: { kind: 'sf', name: 'Agentforce' },
        postedAt: '',
        typing: true,
        thinkingLabels: AGENTFORCE_FLOW_LABELS.updateRecord,
        thinkingSequential: true,
      })
    }, 500)
    pendingTimers.current.push(showTyping)

    const deliverPending = window.setTimeout(() => {
      replaceMessage(typingId, {
        id: typingId,
        author: { kind: 'sf', name: 'Agentforce' },
        postedAt: '9:10 AM',
        bodyNode: (
          <>
            I&apos;ll update the following fields on{' '}
            <span className="font-semibold">Assurity - New Business</span>. Please confirm:
          </>
        ),
        pendingUpdateCard: {
          recordName: 'Assurity - New Business',
          recordType: 'Opportunity',
          iconUrl: opportunityIconUrl,
          fields: [{ label: 'Close Date', value: 'Oct 5, 2026' }],
        },
      })
    }, 500 + updateClosePrimaryDelayMs)
    pendingTimers.current.push(deliverPending)
  }

  /**
   * `Confirm Update` handler for the pending close-date bubble —
   * replaces the bubble with a typing indicator and, after a
   * short delay, swaps in the post-write success bubble
   * (`Opportunity Updated` heading + confirmation copy +
   * `SalesforceOpportunityUnfurlCard` re-rendering the Assurity
   * record with the new "Oct 5, 2026" close date).  Re-uses the
   * same `messageId` so the bubble's position in the transcript
   * is preserved — feels like Agentforce is updating in-place.
   */
  function confirmAgentforceCloseDateUpdate(messageId: string) {
    /*
      Look up the pending update BEFORE swapping the bubble for a
      typing indicator — we need `updatedRecord` (when present)
      to route the confirmation.  The scripted close-date flow
      leaves it undefined and we fall back to the hardcoded
      Assurity success below; the June '26 inline-edit flow sets
      it and we render the updated record instead.  Reads
      directly from `appendedMessagesRef` so the lookup is
      synchronous (state-batching-safe).
    */
    const pendingMessage = appendedMessagesRef.current.find((m) => m.id === messageId)
    const updatedRecord = pendingMessage?.pendingUpdateCard?.updatedRecord
    const scriptedRecordName = pendingMessage?.pendingUpdateCard?.recordName

    replaceMessage(messageId, {
      id: messageId,
      author: { kind: 'sf', name: 'Agentforce' },
      postedAt: '',
      typing: true,
      thinkingLabels: AGENTFORCE_FLOW_LABELS.updateRecord,
      thinkingSequential: true,
    })

    const deliverSuccess = window.setTimeout(() => {
      /*
        Two branches — matches the pattern in
        `SalesforceAppAgentforceChatPanel.confirmCloseDateUpdate`
        so both MVP surfaces route the same way:
          - `updatedRecord` set (inline-edit flow) — render the
            passed record straight into an `opportunityCard`
            payload, with the record name spliced into the
            confirmation copy so the success bubble reads
            "Done! I've updated <name>." (matches the
            `June_MVP_Record_Edit_Confirmed` reference).
          - `updatedRecord` unset (legacy scripted close-date
            flow) — fall back to the hardcoded Assurity
            success we've shipped since the MVP prototype.
      */
      if (updatedRecord) {
        replaceMessage(messageId, {
          id: messageId,
          author: { kind: 'sf', name: 'Agentforce' },
          postedAt: '9:11 AM',
          bodyNode: (
            <>
              Done! I&apos;ve updated{' '}
              <span className="font-semibold">
                {scriptedRecordName ?? updatedRecord.name}
              </span>
              . Here&apos;s the updated record:
            </>
          ),
          opportunityCard: {
            payload: updatedRecord,
            attributionUpdatedAt: '9:11 AM',
            disableSidePanel: true,
          },
        })
      } else {
        replaceMessage(messageId, {
          id: messageId,
          author: { kind: 'sf', name: 'Agentforce' },
          postedAt: '9:11 AM',
          /*
            Record name renders inline-bold via `bodyNode` so the
            "Assurity - New Business" reference reads as a strong
            emphasis anchor — same treatment the reveal-record
            flow uses for the clicked Name.
          */
          bodyNode: (
            <>
              Done! I&apos;ve updated{' '}
              <span className="font-semibold">Assurity - New Business</span>. Here&apos;s the updated record:
            </>
          ),
          opportunityCard: {
            payload: ASSURITY_OPPORTUNITY_UPDATED,
            attributionUpdatedAt: '9:11 AM',
            disableSidePanel: true,
          },
        })
        /*
         * Advance the demo step only on the scripted branch —
         * the inline-edit flow is user-initiated so it doesn't
         * own the demo-step machine.
         */
        setDemoStep('before-create-opportunity')
      }
    }, 1600)
    pendingTimers.current.push(deliverSuccess)
  }

  /**
   * `Cancel` handler for the pending close-date bubble — swaps
   * the bubble for a brief acknowledgement so the cancellation
   * is reflected in the transcript without leaving the
   * partial-record card behind as a half-finished affordance.
   * Bumps the demo step forward too so the "Create a new
   * opportunity" prompt still primes — the demoer should be
   * able to keep flowing regardless of which branch they
   * exercise.
   */
  function cancelAgentforceCloseDateUpdate(messageId: string) {
    /*
      Same routing lookup as `confirmAgentforceCloseDateUpdate`
      — the cancellation copy needs the correct record name
      when the pending write came from the inline-edit flow.
      `demoStep` advancement is scripted-only.
    */
    const pendingMessage = appendedMessagesRef.current.find((m) => m.id === messageId)
    const cancelledRecordName =
      pendingMessage?.pendingUpdateCard?.recordName ?? 'Assurity - New Business'
    const isScriptedFlow =
      pendingMessage?.pendingUpdateCard?.updatedRecord === undefined

    replaceMessage(messageId, {
      id: messageId,
      author: { kind: 'sf', name: 'Agentforce' },
      postedAt: '9:11 AM',
      bodyNode: (
        <>
          No problem — I won&apos;t update{' '}
          <span className="font-semibold">{cancelledRecordName}</span>. Let me know if you change your mind.
        </>
      ),
    })
    if (isScriptedFlow) {
      setDemoStep('before-create-opportunity')
    }
  }

  /**
   * Third scripted Agentforce turn — kicks in after the user
   * sends the {@link AGENTFORCE_CREATE_OPPORTUNITY_PROMPT}
   * ("@agentforce create a new opportunity called Acme Corp -
   * Q3 extension, …").
   *
   * Appends the user prompt (with `@agentforce` mention
   * highlighting), shows the typing indicator, then swaps in
   * the post-create success bubble:
   *
   *   - Confirmation line ("Done! I've created **Acme Corp -
   *     Q3 extension**. Here's the new record:") with the
   *     record name rendered inline-bold via `bodyNode`.
   *   - Embedded `SalesforceOpportunityUnfurlCard` rendering
   *     {@link ACME_OPPORTUNITY_CREATED} — `disableSidePanel:
   *     true` triggers the matching MVP chrome (inset header
   *     divider, brand-link owner, open-in-salesforce footer)
   *     so this post-create card reads as a matched pair with
   *     the close-date update success bubble that precedes it.
   *
   * No two-step confirmation here — the user already
   * volunteered every required field inline, so the create is
   * treated as a deterministic commit.
   */
  function runAgentforceCreateOpportunityFlow(text: string) {
    appendMessage({
      id: newMsgId(),
      author: { kind: 'me' },
      postedAt: '9:12 AM',
      body: text,
      highlightMentions: true,
    })

    const createOppPrimaryDelayMs = randomAgentforceThinkDelayMs('primary')
    const typingId = newMsgId()
    const showTyping = window.setTimeout(() => {
      appendMessage({
        id: typingId,
        author: { kind: 'sf', name: 'Agentforce' },
        postedAt: '',
        typing: true,
        thinkingLabels: AGENTFORCE_FLOW_LABELS.createRecord,
        thinkingSequential: true,
      })
    }, 500)
    pendingTimers.current.push(showTyping)

    const deliverReply = window.setTimeout(() => {
      replaceMessage(typingId, {
        id: typingId,
        author: { kind: 'sf', name: 'Agentforce' },
        postedAt: '9:14 AM',
        bodyNode: (
          <>
            Done! I&apos;ve created{' '}
            <span className="font-semibold">Acme Corp - Q3 extension</span>. Here&apos;s the new record:
          </>
        ),
        opportunityCard: {
          payload: ACME_OPPORTUNITY_CREATED,
          attributionUpdatedAt: '9:14 AM',
          disableSidePanel: true,
        },
      })
    }, 500 + createOppPrimaryDelayMs)
    pendingTimers.current.push(deliverReply)
  }

  function runGenericMessageFlow(text: string) {
    appendMessage({
      id: newMsgId(),
      author: { kind: 'me' },
      postedAt: 'Now',
      body: text,
    })
  }

  /**
   * "Time Lapse · A week later" flow — fires when the user clicks the
   * bottom-right Time Lapse button surfaced after the Omega Account
   * Plan tab is pinned. Snaps the active channel tab back to **Chat**
   * (so the new conversation enters the user's field of view) and
   * appends a short narrative of the week's progress on the deal
   * (four back-and-forth bubbles: alignment call → status check →
   * negotiation update → final push) followed by the celebratory
   * Alex McKinney closed-won bubble. The card's Retro section
   * surfaces three deal-team prompts inline; clicking the card body
   * opens the right-rail Opportunity panel with a new "Retro" tab
   * (answers expanded by default).
   */
  /**
   * Composer flow that lands Geeta's note to her deal-team and
   * then auto-fires the chronologically-spaced teammate animation.
   *
   * Replaces the legacy "click Simulate Time Lapse → batch-append
   * five messages" affordance with a more naturalistic two-beat
   * choreography:
   *
   *   1. Geeta's prompt lands as a 9:14 AM user message (with
   *      `@Alex` / `@Ashley` mention highlighting from
   *      `highlightMentions`).
   *   2. After a short dwell (~900ms) `runTimeLapseAWeekLaterFlow`
   *      fires, which now staggers the five teammate messages
   *      across a ~6-second window so the audience watches each
   *      check-in land sequentially instead of dumping the whole
   *      week's transcript in one frame.
   */
  function runAgentforceFollowupAndTimeLapseFlow(text: string) {
    appendMessage({
      id: newMsgId(),
      author: { kind: 'me' },
      postedAt: '9:14 AM',
      body: text,
      highlightMentions: true,
    })
    const kick = window.setTimeout(() => {
      runTimeLapseAWeekLaterFlow()
    }, 900)
    pendingTimers.current.push(kick)
  }

  /**
   * Accenture-only Scene 2 flow — fires when the seller clicks
   * the "Draft Email" primary CTA on the
   * {@link AcmeRenewalAccountCard} embedded in
   * {@link ACME_RENEWAL_NUDGE_MESSAGE}.  Two-beat reply
   * choreography:
   *
   *   1. Show the Agentforce typing indicator for ~1.4s, then
   *      swap in a short acknowledgement text bubble at 9:12 AM:
   *      "On it — drafting the meeting request now."
   *   2. Show a second typing indicator for ~1.8s, then swap in
   *      the email-draft card bubble at 9:13 AM
   *      ({@link AgentforceEmailDraftCard}) pre-populated for
   *      the Acme Enterprises renewal POC (CMO Alex Wieczorek).
   *
   * The pre-Jun 24 implementation also appended a "@agentforce,
   * draft an email…" user prompt at 9:11 AM (driven by the
   * composer typewriter).  That beat is now dropped — the
   * Draft Email button on the renewal card is the entry point,
   * so there's no user-typed prompt to echo back into the
   * transcript.
   *
   * The card itself owns its inline editing + Send / Save as
   * Draft state — the parent channel just mounts it once and
   * forgets about it.
   */
  function runAgentforceDraftFollowupEmailFlow() {
    /*
     * Both beats tagged with the sequential `draftEmail` label
     * sequence.  Beat 1 (ack) uses the ack-delay range
     * (500-2000ms on pilot, 1400ms elsewhere); beat 2 (card)
     * uses the primary range (1000-7000ms on pilot, 2200ms
     * elsewhere).  Total worst case on pilot: 500ms + 2000ms +
     * 500ms + 7000ms = 10s — under the 12s ceiling per the
     * Option A multi-beat policy.
     */
    const emailAckDelayMs = randomAgentforceThinkDelayMs('ack')
    const emailPrimaryDelayMs = randomAgentforceThinkDelayMs('primary')
    const EMAIL_ACK_TYPING_APPEAR_AT_MS = 500
    const EMAIL_ACK_DELIVER_AT_MS = EMAIL_ACK_TYPING_APPEAR_AT_MS + emailAckDelayMs
    const EMAIL_CARD_TYPING_APPEAR_AT_MS = EMAIL_ACK_DELIVER_AT_MS + 500
    const EMAIL_CARD_DELIVER_AT_MS = EMAIL_CARD_TYPING_APPEAR_AT_MS + emailPrimaryDelayMs

    /*
     * Beat 1 — typing → short acknowledgement bubble.
     */
    const ackTypingId = newMsgId()
    const showAckTyping = window.setTimeout(() => {
      appendMessage({
        id: ackTypingId,
        author: { kind: 'sf', name: 'Agentforce' },
        postedAt: '',
        typing: true,
        thinkingLabels: AGENTFORCE_FLOW_LABELS.draftEmail,
        thinkingSequential: true,
      })
    }, EMAIL_ACK_TYPING_APPEAR_AT_MS)
    pendingTimers.current.push(showAckTyping)

    const deliverAck = window.setTimeout(() => {
      replaceMessage(ackTypingId, {
        id: ackTypingId,
        author: { kind: 'sf', name: 'Agentforce' },
        postedAt: '9:12 AM',
        body: 'On it — drafting the meeting request now.',
      })
    }, EMAIL_ACK_DELIVER_AT_MS)
    pendingTimers.current.push(deliverAck)

    /*
     * Beat 2 — second typing → email-draft card.
     */
    const cardTypingId = newMsgId()
    const showCardTyping = window.setTimeout(() => {
      appendMessage({
        id: cardTypingId,
        author: { kind: 'sf', name: 'Agentforce' },
        postedAt: '',
        typing: true,
        thinkingLabels: AGENTFORCE_FLOW_LABELS.draftEmail,
        thinkingSequential: true,
      })
    }, EMAIL_CARD_TYPING_APPEAR_AT_MS)
    pendingTimers.current.push(showCardTyping)

    const deliverCard = window.setTimeout(() => {
      replaceMessage(cardTypingId, {
        id: cardTypingId,
        author: { kind: 'sf', name: 'Agentforce' },
        postedAt: '9:13 AM',
        body: "Here's a draft — review, tweak as needed, and Send when ready.",
        agentforceEmailDraftCard: {
          to: 'Jane Smith <jane.smith@acme-enterprises.com>',
          /*
           * Default Cc — the deal-team teammates already on this
           * channel (Alex / Brian / Ashley) so Send loops the
           * internal account team in alongside the external POC.
           */
          cc: [
            'Alex McKinney <alex.mckinney@accenture.com>',
            'Brian Wright <brian.wright@accenture.com>',
            'Ashley McCarthy <ashley.mccarthy@accenture.com>',
          ].join(', '),
          account: {
            name: 'Acme Enterprises',
          },
          subject: 'Acme Enterprises — Q4 renewal sync',
          body: [
            'Hi Jane,',
            '',
            'Heads up — your Acme Enterprises annual contract is up for renewal in 90 days. I\u2019d like to schedule time with you and the procurement team to align on terms and walk through the upgrade path.',
            '',
            'Would early next week work? I can hold 30 minutes Tuesday or Wednesday afternoon — happy to flex around your team\u2019s calendar.',
            '',
            'Looking forward to it.',
            '',
            'Best,',
            'Julie',
          ].join('\n'),
          relatedOpportunity: {
            name: 'Acme Enterprises - Q4 Expansion',
            id: 'O-70001',
          },
        },
      })
    }, EMAIL_CARD_DELIVER_AT_MS)
    pendingTimers.current.push(deliverCard)
  }

  function runTimeLapseAWeekLaterFlow() {
    if (timeLapseFired) return
    setTimeLapseFired(true)
    setTab('chat')

    /*
     * Author shorthand — the four interim bubbles + the final
     * celebration all reuse the same three teammate avatars that
     * appear in the seed conversation so the deal-room reads as
     * one continuous cast rather than a parade of strangers.
     */
    const ALEX = {
      kind: 'initials' as const,
      name: 'Alex McKinney',
      initials: 'AM',
      tintClass: 'bg-[#e8edf7] text-teams-brand',
    }
    const BRIAN = {
      kind: 'initials' as const,
      name: 'Brian Wright',
      initials: 'BW',
      tintClass: 'bg-amber-100 text-amber-700',
    }
    const ASHLEY = {
      kind: 'initials' as const,
      name: 'Ashley McCarthy',
      initials: 'AM',
      tintClass: 'bg-pink-100 text-pink-700',
    }

    /*
     * Five-message Time Lapse payload — staggered one-by-one (no
     * longer batched) so the audience watches each teammate
     * check-in land sequentially instead of seeing the entire
     * week's transcript appear in a single frame.  Timestamps
     * still step forward across the week so the bubbles read as
     * four chronologically-spaced check-ins followed by the final
     * celebration; the stagger is purely a render cadence concern.
     * The scroll-to-bottom effect (driven by the `appendedMessages`
     * length) follows each append so the viewport tracks the most
     * recent bubble naturally.
     */
    const messages: ChannelMessage[] = [
      /*
       * Opening Ashley acknowledgement — fires immediately after
       * Geeta's "@alex @ashley please keep the wider deal team
       * looped in…" composer message so the channel reads as a
       * natural ack-then-update beat: Ashley confirms receipt,
       * then Alex rolls into the first substantive update from
       * the leadership alignment call.  Stamp matches the day-of
       * cadence ("Mon 10:09 AM" sits just before Alex's
       * "Mon 10:14 AM" entry below).
       */
      {
        id: newMsgId(),
        author: ASHLEY,
        postedAt: 'Mon 10:09 AM',
        body: 'Will do, @geeta',
      },
      {
        id: newMsgId(),
        author: ALEX,
        postedAt: 'Mon 10:14 AM',
        body:
          'Quick update — had a really productive alignment call with the Omega leadership team this morning. They\u2019re bought in on the upgrade scope and the proposed rollout timeline.',
      },
      {
        id: newMsgId(),
        author: BRIAN,
        postedAt: 'Mon 10:31 AM',
        body:
          'Awesome to hear. Anything blocking us from getting the paper out this week?',
      },
      {
        id: newMsgId(),
        author: ASHLEY,
        postedAt: 'Wed 1:48 PM',
        body:
          'Procurement asked for one more pass on the discount structure — Cassidy and I are walking them through it tomorrow. Should be a quick turn.',
      },
      {
        id: newMsgId(),
        author: ALEX,
        postedAt: 'Thu 4:22 PM',
        body:
          'Negotiations are wrapping up nicely. Legal is reviewing the redlined MSA tonight and procurement signed off on pricing. Feeling really good about closing this week.',
      },
      {
        id: newMsgId(),
        author: ALEX,
        postedAt: 'Today 3:12 PM',
        body:
          "Big update — the Omega upgrade just closed! Sharing the updated record with the deal retro so we can spread learnings to the rest of the team.",
        opportunityCard: {
          heading: 'Opportunity closed — Omega Inc',
          payload: OMEGA_OPPORTUNITY_CLOSED_WON,
          /*
           * Card footer uses the bare time so
           * `formatRefreshTimestamp` produces "Last refresh Today,
           * 3:12 PM". The meta line above uses "Today 3:12 PM"
           * verbatim, so the two surfaces stay legible without
           * duplicating the word "Today".
           */
          attributionUpdatedAt: '3:12 PM',
          /*
           * Closed-won card adopts the same MVP chrome as the
           * upstream GA Omega Opportunity hand-off card (no
           * header stage pill, brand-link Owner cell, "Open in
           * Salesforce" footer) so the two Omega cards in this
           * channel read as a matched pair instead of one
           * cleaned-up GA hand-off + one legacy OwnerPill
           * variant.  Side panel click-through stays enabled
           * (`disableSidePanel` intentionally unset) so the
           * seller can still drill into the retro tab.
           */
          mvpChrome: true,
        },
      },
    ]
    /*
     * Stagger the appends.  ~1300ms between bubbles gives the
     * viewport time to scroll, the avatar pip to register, and
     * the audience to read each message before the next one lands.
     * The closed-won celebration (last entry) carries a slightly
     * longer dwell (1600ms) so the four chronologically-spaced
     * teammate check-ins feel like one beat and the celebration
     * lands as the punctuation.
     */
    const STAGGER_MS = 1300
    const CELEBRATION_EXTRA_MS = 300
    messages.forEach((m, idx) => {
      const isLast = idx === messages.length - 1
      const delay = idx * STAGGER_MS + (isLast ? CELEBRATION_EXTRA_MS : 0)
      const t = window.setTimeout(() => {
        appendMessage(m)
      }, delay)
      pendingTimers.current.push(t)
    })
  }

  /*
   * The legacy `simulateTimeLapseAvailable = !timeLapseFired`
   * derivation lived here and was threaded into the inline
   * "Simulate Time Lapse" pill anchored next to the close-plan
   * card.  The pill was retired in favour of the composer-driven
   * followup flow (see `runAgentforceFollowupAndTimeLapseFlow`),
   * so the gate is no longer needed at the parent — the
   * `timeLapseFired` latch still lives below and guards the
   * choreography itself so the teammate animation can't double-
   * fire.  `MessageBubble.showSimulateTimeLapse` still inspects
   * the prop in case it's ever re-introduced.
   */

  /* ------------------------------------------------------------------ */
  /* Retro editor state                                                  */
  /*                                                                     */
  /* `committedRetroAnswers` – confirmed per-item answer overrides that  */
  /*   replace the canonical `OMEGA_OPPORTUNITY_CLOSED_WON.retroItems`   */
  /*   answer text across every surface (chat unfurl card, right-rail   */
  /*   record card, pinned Opportunity Retro tab) via the projection    */
  /*   inside `effectiveOpportunity` below.                              */
  /* `pendingRetroAnswers` – in-flight drafts the seller is composing   */
  /*   in the chat-side retro list (or that the Pre-fill Retro          */
  /*   typewriter is animating into the textareas).                     */
  /* `editingRetroIds`     – which prompts are currently in textarea-   */
  /*   edit mode. The pencil toggles them; the typewriter flips them    */
  /*   open programmatically.                                            */
  /* `prefillRetroFired`   – one-shot latch so the Pre-fill Retro       */
  /*   button disappears after the first click (mirrors the existing    */
  /*   `simulateTimeLapseAvailable` cadence).                            */
  /* ------------------------------------------------------------------ */
  const [committedRetroAnswers, setCommittedRetroAnswers] = useState<
    Record<string, string>
  >({})
  const [pendingRetroAnswers, setPendingRetroAnswers] = useState<
    Record<string, string>
  >({})
  const [editingRetroIds, setEditingRetroIds] = useState<ReadonlySet<string>>(
    () => new Set<string>(),
  )
  const [prefillRetroFired, setPrefillRetroFired] = useState(false)

  /**
   * Succinct pre-fill copy keyed by retro item id. The Pre-fill Retro
   * affordance types each entry into its textarea so the seller sees a
   * compressed version of the canonical answers land verbatim — they
   * still get the final say via the inline Confirm Updates / Cancel
   * footer the editable retro list renders below.
   */
  const RETRO_PREFILL_TEXT: Record<string, string> = {
    'omega-retro-why-we-won': 'Strong ROI story + tight exec engagement.',
    'omega-retro-what-acme-did-well':
      'Disciplined discovery; demo on point.',
    'omega-retro-what-acme-could-have-done-better':
      'Quantify ROI sooner; loop in procurement earlier.',
  }

  /**
   * One-shot Pre-fill Retro driver — flips every retro prompt into
   * edit mode and animates the succinct copy from `RETRO_PREFILL_TEXT`
   * into each textarea, character-by-character, so the seller watches
   * the field auto-populate before clicking Confirm Updates. Each
   * field is typed sequentially so the visual reads as one teammate
   * filling out the retro top-to-bottom.
   *
   * Declared ahead of `retroEditorValue` so the memo can capture it
   * inside `prefillAll` without hitting the temporal-dead-zone error
   * that const declarations enforce.  Idempotent — the
   * `prefillRetroFired` latch makes follow-up invocations no-ops, so
   * callers (RetroPromptItem first-interaction hooks) can fire
   * eagerly without coordinating with each other.
   */
  const runPrefillRetro = useCallback(() => {
    if (prefillRetroFired) return
    setPrefillRetroFired(true)
    const items = OMEGA_OPPORTUNITY_CLOSED_WON.retroItems ?? []
    /*
     * Switch every prompt into edit mode + clear any stale pending
     * drafts so the typewriter starts from an empty textarea (rather
     * than appending behind whatever the user already typed).
     */
    setEditingRetroIds(new Set(items.map((it) => it.id)))
    setPendingRetroAnswers(() => {
      const seeded: Record<string, string> = {}
      for (const it of items) seeded[it.id] = ''
      return seeded
    })
    /*
     * Sequential per-field typewriter — chains setIntervals so field
     * N+1 only starts once field N finishes, giving the visual a
     * coherent "filling out the form" cadence.
     */
    const TYPE_DELAY_MS = 18
    const PAUSE_BETWEEN_FIELDS_MS = 180
    function typeField(index: number) {
      if (index >= items.length) return
      const { id } = items[index]
      const text = RETRO_PREFILL_TEXT[id] ?? ''
      let cursor = 0
      const handle = window.setInterval(() => {
        cursor += 1
        setPendingRetroAnswers((prev) => ({
          ...prev,
          [id]: text.slice(0, cursor),
        }))
        if (cursor >= text.length) {
          window.clearInterval(handle)
          window.setTimeout(() => typeField(index + 1), PAUSE_BETWEEN_FIELDS_MS)
        }
      }, TYPE_DELAY_MS)
    }
    typeField(0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefillRetroFired])

  /**
   * Editor-context API consumed by the chat-side `RetroPromptList`. All
   * mutations land on `pendingRetroAnswers` / `editingRetroIds`; Confirm
   * promotes pending → committed (which the `effectiveOpportunity`
   * projection then surfaces everywhere) and Cancel drops the drafts +
   * collapses every textarea.
   */
  const retroEditorValue = useMemo<RetroEditorContextValue>(
    () => ({
      editingIds: editingRetroIds,
      pendingAnswers: pendingRetroAnswers,
      committedAnswers: committedRetroAnswers,
      hasPending: Object.keys(pendingRetroAnswers).length > 0,
      toggleEdit: (id) =>
        setEditingRetroIds((prev) => {
          const next = new Set(prev)
          if (next.has(id)) {
            next.delete(id)
            /*
             * Closing the editor on an unchanged draft drops the
             * pending entry so the footer doesn't claim a pending
             * change. We compare to the currently surfaced
             * canonical answer (committed override → original).
             */
            const canonical =
              committedRetroAnswers[id] ??
              OMEGA_OPPORTUNITY_CLOSED_WON.retroItems?.find(
                (r) => r.id === id,
              )?.answer ??
              ''
            const draft = pendingRetroAnswers[id]
            if (draft === undefined || draft === canonical) {
              setPendingRetroAnswers((p) => {
                if (!(id in p)) return p
                const np = { ...p }
                delete np[id]
                return np
              })
            }
          } else {
            next.add(id)
          }
          return next
        }),
      setPending: (id, value) =>
        setPendingRetroAnswers((prev) => ({ ...prev, [id]: value })),
      confirm: () => {
        setCommittedRetroAnswers((prev) => ({ ...prev, ...pendingRetroAnswers }))
        setPendingRetroAnswers({})
        setEditingRetroIds(new Set<string>())
      },
      cancel: () => {
        setPendingRetroAnswers({})
        setEditingRetroIds(new Set<string>())
      },
      /*
       * One-shot pre-fill driver exposed on the editor context so
       * `RetroPromptItem` can fire it the first time the seller
       * engages any prompt (pencil click / placeholder click /
       * textarea focus).  The underlying `runPrefillRetro` latches
       * via `prefillRetroFired`, so eager invocation is safe — any
       * call after the first one is a no-op.  Replaces the
       * standalone "Pre-fill Retro" pill that previously anchored
       * the retro card; the typewriter still walks every field
       * sequentially with the same RETRO_PREFILL_TEXT copy.
       */
      prefillAll: runPrefillRetro,
    }),
    [editingRetroIds, pendingRetroAnswers, committedRetroAnswers, runPrefillRetro],
  )

  /**
   * Effective Omega opportunity used by every channel surface — the
   * side panel, the pinned Close Plan tab, the inline Opportunity
   * cards. Composed as:
   *
   *   base    ← `OMEGA_OPPORTUNITY` (initial state)
   *   ⊕ closed-won snapshot if the user simulated the time lapse
   *   ⊕ per-field user edits applied through the side panel
   *   ⊕ per-retro-item committed answer overrides (chat editor)
   *
   * This lets the user-driven "Closed Won" path (edit stage in the
   * side panel + save) propagate to the pinned Close Plan tab the
   * same way the scripted time-lapse path does. Confirmed retro
   * edits flow through the same projection so the chat card, right-
   * rail record card, and pinned Retro tab all render the same
   * updated answers without any per-surface plumbing.
   */
  const effectiveOpportunity = useMemo<SalesforceOpportunityCard>(() => {
    const base: SalesforceOpportunityCard = {
      ...OMEGA_OPPORTUNITY,
      ...(timeLapseFired ? OMEGA_OPPORTUNITY_CLOSED_WON : {}),
      ...opportunityOverrides,
    }
    if (base.retroItems && Object.keys(committedRetroAnswers).length > 0) {
      base.retroItems = base.retroItems.map((it) =>
        committedRetroAnswers[it.id] !== undefined
          ? { ...it, answer: committedRetroAnswers[it.id] }
          : it,
      )
    }
    return base
  }, [timeLapseFired, opportunityOverrides, committedRetroAnswers])

  /**
   * Click handler for the GA close-plan card.  Mirrors
   * `openOpportunityDetail` but scrolls the right-rail panel to
   * its Close Plan section on open so the user lands directly on
   * the close strategy (matching the card's framing) instead of
   * defaulting to the top of the panel.  Plumbed down to
   * `ChannelPosts → MessageRow → MessageBubble` so the bubble can
   * wire the card's click target without re-introducing record-
   * shape coupling between the message and the parent stage.
   */
  const openOpportunityClosePlanFromCard = useCallback(() => {
    setAccountDetail(null)
    setOpportunityDetailInitialSection('closePlan')
    setOpportunityDetail(effectiveOpportunity)
  }, [effectiveOpportunity])
  /**
   * Closed-won propagates true when either the scripted time-lapse
   * flow fired or the user manually edited the opportunity stage to
   * "Closed Won" through the right-rail panel. Drives both the
   * pinned Close Plan tab's Retro tab visibility and the panel's
   * Retro tab visibility.
   */
  const isClosedWon = effectiveOpportunity.stage === 'Closed Won'

  /**
   * Sticky-footer save handler — merges the panel-driven patch into
   * the channel-level overrides map. When the user flips Stage to
   * "Closed Won" we also hydrate `retroItems` from the closed-won
   * snapshot so the pinned Close Plan tab's Retro affordance appears
   * immediately (otherwise it would only show up after time lapse).
   */
  const handleOpportunitySave = useCallback(
    (patch: Record<string, string>) => {
      setOpportunityOverrides((prev) => {
        const next: Partial<SalesforceOpportunityCard> = { ...prev, ...patch }
        if (
          patch.stage === 'Closed Won' &&
          !next.retroItems &&
          OMEGA_OPPORTUNITY_CLOSED_WON.retroItems
        ) {
          next.retroItems = OMEGA_OPPORTUNITY_CLOSED_WON.retroItems
        }
        return next
      })
    },
    [],
  )

  return (
    /*
      Retro editor store is hoisted to wrap the entire channel stage
      so every surface that renders `<RetroPromptList>` — chat unfurl
      card, right-rail `SalesforceOpportunityDetailPanel` Retro tab,
      and the pinned custom Opportunity Retro tab — shares one
      pending / editing / committed store. Editing in any one surface
      mirrors to the others; Confirm Updates commits everywhere.

      Inline-edit scope provider is hoisted to the same scope so every
      embedded `SalesforceOpportunityUnfurlCard` (chat-side cards,
      pinned tab body, etc.) shares one inline-edit policy + live-
      edit firehose without per-bubble prop drilling.  When the
      seller is in the Jun 22 inline-edit scope (every variant except
      `productdesign + mvp`), commits flow into the channel's
      `opportunityOverrides` map so the side panel, pinned Close
      Plan tab, and any other surface reading from
      `effectiveOpportunity` re-render with the new values immediately.
    */
    <RetroEditorProvider value={retroEditorValue}>
    <InlineEditScopeProvider
      value={{
        inlineEditable: cardInlineEdit,
        onLiveEdit: (_recordId, patch) =>
          setOpportunityOverrides((prev) => ({ ...prev, ...patch })),
      }}
    >
    <div
      className="flex min-h-0 min-w-0 flex-1 overflow-hidden"
      data-name="OmegaChannelStage-Wrap"
    >
      <main
        className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white"
        data-name="OmegaChannelStage"
        aria-label="Omega channel"
      >
        <ChannelHeader
          tab={tab}
          onTabChange={setTab}
          customTabs={customTabs}
          onOpenAddTab={() => setAddTabModalOpen(true)}
        />

        <div
          ref={scrollerRef}
          /*
            `scrollbar-gutter: stable` keeps the vertical scrollbar's
            width permanently reserved on the right edge so the
            `mx-auto` content column doesn't shift left/right by
            ~8px when scrolling toggles between short tabs (Retro,
            Conversations) and tall tabs (Details, Close Plan).
            Eliminates the wobble the user reported between sub-tabs
            on `custom-opportunity` / `custom-account-plan`.
          */
          className="flex min-h-0 flex-1 flex-col overflow-y-auto [scrollbar-gutter:stable]"
        >
          {/*
            Custom pinned-record tabs (`custom-opportunity` /
            `custom-account-plan`) render full-bleed inside the
            scroller so the sticky Salesforce-attribution footer
            can span the entire content-area width (per the
            Jun 10 design feedback that the band was being
            constrained to the inner 920px column).  Each tab
            component manages its own max-w-[920px] inner
            wrapper for the header / body / tabs while the
            sticky footer stays full-width.  Chat / shared /
            static tabs keep the canonical 820px conversation
            column.
          */}
          {tab === 'custom-account-plan' ? (
            <CustomAccountPlanTab
              opportunity={effectiveOpportunity}
              isClosedWon={isClosedWon}
              initialFocusSection={opportunityDetailInitialSection}
            />
          ) : tab === 'custom-opportunity' ? (
            <CustomOpportunityTab
              opportunity={effectiveOpportunity}
              isClosedWon={isClosedWon}
              closePlanPresented={closePlanPresented}
              initialFocusSection={opportunityDetailInitialSection}
            />
          ) : (
            <div className="mx-auto w-full max-w-[820px] px-6 pt-6 pb-4">
              {tab === 'chat' ? (
                <ChannelPosts
                  seedMessages={
                    seedVariant === 'ga' ? GA_CONVERSATION : effectiveMvpConversation
                  }
                  appendedMessages={appendedMessages}
                  reactionsByPost={reactionsByPost}
                  onReact={(postId, emoji) =>
                    setReactionsByPost((prev) => ({ ...prev, [postId]: emoji }))
                  }
                  onOpenOpportunityDetail={openOpportunityDetail}
                  onOpenAccountPlanDetail={openAccountPlanDetail}
                  onOpenOpportunityClosePlan={openOpportunityClosePlanFromCard}
                  onOpenOmegaAccountDetail={openOmegaAccountDetail}
                  /*
                   * Inline "Simulate Time Lapse" + "Pre-fill Retro"
                   * pills retired in favour of the composer / retro-
                   * card driven simulations:
                   *  - The close-plan card no longer anchors a
                   *    Simulate Time Lapse button; the teammate
                   *    animation now fires off Geeta's followup
                   *    message (see
                   *    `runAgentforceFollowupAndTimeLapseFlow`).
                   *  - The retro card no longer anchors a Pre-fill
                   *    Retro button; the typewriter now fires when
                   *    the seller clicks into any retro prompt
                   *    (wired via the `RetroEditorContext`
                   *    `prefillAll` capability — `runPrefillRetro`
                   *    is exposed on the editor value).
                   * Both handlers + the `runTimeLapseAWeekLaterFlow`
                   * choreography stay defined so the underlying
                   * animations still run; only the visible button
                   * affordances are dropped.
                   */
                  onSelectListOpportunity={revealOpportunityRecord}
                  onConfirmPendingUpdate={confirmAgentforceCloseDateUpdate}
                  onCancelPendingUpdate={cancelAgentforceCloseDateUpdate}
                  /*
                   * Draft Email primary CTA on the
                   * {@link AcmeRenewalAccountCard} fires the 2-beat
                   * email-draft choreography directly (no composer
                   * round trip).  The card only lands when the Acme
                   * renewal scene is armed at runtime.
                   */
                  onDraftAcmeRenewalEmail={runAgentforceDraftFollowupEmailFlow}
                />
              ) : tab === 'shared' ? (
                <SharedTab />
              ) : tab === 'opportunity-view' ? (
                <OpportunityViewTab />
              ) : tab === 'agentforce' ? (
                <AgentforceTab />
              ) : null}
            </div>
          )}
        </div>

        {tab === 'chat' ? (
          <div className="shrink-0 border-t border-teams-border-subtle bg-white px-5 pt-2 pb-3">
          <TeamsComposerBar
            ref={composerRef}
            draft={draft}
            setDraft={setDraftFromComposer}
            onSend={() => send()}
            onFocus={maybeStartFollowupTypewriterOnFocus}
            onEmptyEnter={maybeStartScriptedTypewriter}
          />
          </div>
        ) : null}
      </main>

      {opportunityDetail ? (
        <SalesforceOpportunityDetailPanel
          opportunity={effectiveOpportunity}
          onClose={closeOpportunityDetail}
          stacked
          attributionUpdatedAt={effectiveOpportunity.createdAt}
          onSaveChanges={handleOpportunitySave}
          closePlan={OMEGA_ACCOUNT_PLAN}
          closePlanIconUrl={opportunityIconUrl}
          closePlanRecordTypeLabel={OMEGA_PLAN_RECORD_TYPE_LABEL}
          initialFocusSection={opportunityDetailInitialSection}
          showClosePlan={closePlanPresented}
        />
      ) : null}

      {accountDetail ? (
        <SalesforceAccountDetailPanel
          /*
           * Key includes the requested initial tab so consecutive
           * opens that target different tabs remount the panel and
           * honour the new `defaultTabId` (which is read once at
           * mount via `useState`).  Plain `account.id` would
           * memoize the tab choice from the first open.
           */
          key={`${accountDetail.account.id}:${accountDetail.initialTabId ?? 'plan'}`}
          account={accountDetail.account}
          accountPlan={accountDetail.plan}
          defaultTabId={accountDetail.initialTabId ?? 'plan'}
          attributionUpdatedAt={accountDetail.attributionUpdatedAt}
          planLabel={OMEGA_PLAN_RECORD_TYPE_LABEL}
          planIconUrl={opportunityIconUrl}
          onClose={closeAccountDetail}
          /*
           * Confirm changes: project the patch back onto the
           * in-flight Account so the panel re-renders with the
           * saved values once `usePanelEdits` clears.  Preserves
           * the bundled `plan` + `attributionUpdatedAt` so the
           * Account Plan tab keeps its existing content.
           */
          onSaveChanges={(patch) =>
            setAccountDetail((prev) =>
              prev
                ? { ...prev, account: applyAccountPatch(prev.account, patch) }
                : prev,
            )
          }
        />
      ) : null}

      {addTabModalOpen ? (
        <AddTabModal
          onClose={() => setAddTabModalOpen(false)}
          onAddTab={(payload) => {
            /*
             * Custom tabs are keyed by `recordId` so re-adding the
             * same record from the modal doesn't create a duplicate
             * header tab — it just re-selects the existing one.
             *
             * recordId → body-route id mapping:
             *   - `'omega-opportunity'`  → `'custom-opportunity'`
             *     (Omega upgrade Opportunity record canvas,
             *     committed by the AddTabModal's hero "Built for
             *     your org" card)
             *   - everything else → `'custom-account-plan'`
             *     (legacy Account-Plan record canvas — covers the
             *     search step's "Omega · Close Plan" and "Omega
             *     Inc" entries)
             */
            const tabId: ChannelTab =
              payload.recordId === 'omega-opportunity'
                ? 'custom-opportunity'
                : 'custom-account-plan'
            /*
             * Hover tooltip surfaced on the tab button explaining
             * the Salesforce↔Teams sync semantics for the pinned
             * record.  Replaces the inline page chrome that
             * previously sat under the record header so the
             * scrolling viewport reclaims that real estate.
             */
            const tooltip =
              tabId === 'custom-opportunity'
                ? 'This Salesforce Opportunity has been pinned to this channel. Updates in Salesforce flow back to this view and updates here flow back to Salesforce.'
                : `This Salesforce ${OMEGA_PLAN_RECORD_TYPE_LABEL} has been pinned to this channel. Updates in Salesforce flow back to this view and updates here flow back to Salesforce.`
            const existing = customTabs.find((t) => t.recordId === payload.recordId)
            if (!existing) {
              setCustomTabs((prev) => [
                ...prev,
                { id: tabId, label: payload.label, recordId: payload.recordId, tooltip },
              ])
            }
            setTab(tabId)
          }}
        />
      ) : null}

    </div>
    </InlineEditScopeProvider>
    </RetroEditorProvider>
  )
}

/* -------------------------------------------------------------------------- */
/* Header                                                                     */
/* -------------------------------------------------------------------------- */

/**
/**
 * Renders the `agentforceNextStepCard` ChannelMessage slot
 * (Scene 2 of the Accenture-only "Julie Sweet's Sweet Day"
 * walkthrough — Agentforce-authored renewal nudge in the Acme
 * account team channel).  Compact card with:
 *   - Bold heading line.
 *   - Supporting body paragraph (re-renders the message's
 *     `body` / `bodyNode` so the bubble flows with the channel
 *     transcript).
 *   - Optional record-summary block (account / opportunity
 *     name / amount / close date) on a 2-column grid.
 *   - Primary `<a>` action button that opens the configured
 *     URL in a new tab.  Anchor (not button) so the navigation
 *     rides the user's click gesture and skips popup-blocker
 *     interception — important for "Draft email" which lands
 *     on a Salesforce Lightning URL the demoer wants the
 *     browser to actually open.
 */
function AgentforceNextStepBubble({
  heading,
  body,
  bodyNode,
  record,
  cta,
}: {
  heading: string
  body?: string
  bodyNode?: ReactNode
  record?: {
    title: string
    iconUrl?: string
    fields: { label: string; value: string }[]
  }
  cta: { label: string; url: string }
}) {
  return (
    <>
      <h4 className="text-[14px] font-semibold leading-5 text-teams-text-primary">
        {heading}
      </h4>
      {bodyNode || body ? (
        <p className="mt-1 text-[13px] leading-[18px] text-teams-text-primary">
          {bodyNode ?? body}
        </p>
      ) : null}
      {record ? (
        <div className="mt-3 rounded-xl border border-[#e0e0e0] bg-white p-3 shadow-[0_1px_2px_rgb(0_0_0/0.06)]">
          <div className="flex items-center gap-2">
            {record.iconUrl ? (
              <img
                src={record.iconUrl}
                alt=""
                aria-hidden
                draggable={false}
                className="size-6 shrink-0 select-none rounded object-contain"
              />
            ) : null}
            <p className="min-w-0 truncate text-[13px] font-semibold leading-[18px] text-teams-text-primary">
              {record.title}
            </p>
          </div>
          <dl className="mt-2 grid grid-cols-[max-content_1fr] gap-x-3 gap-y-1 text-[12px] leading-[16px]">
            {record.fields.map((f) => (
              <Fragment key={f.label}>
                <dt className="text-teams-text-secondary">{f.label}</dt>
                <dd className="min-w-0 text-teams-text-primary">{f.value}</dd>
              </Fragment>
            ))}
          </dl>
        </div>
      ) : null}
      <div className="mt-3 flex items-center justify-end gap-2">
        <a
          href={cta.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-7 items-center justify-center rounded-md bg-teams-brand px-3 text-[12px] font-semibold text-white no-underline transition hover:bg-[#4a4ec4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
        >
          {cta.label}
        </a>
      </div>
    </>
  )
}

/* -------------------------------------------------------------------------- */
/* AcmeRenewalAccountCard                                                     */
/* -------------------------------------------------------------------------- */

/**
 * Accenture-only Scene 2 — Agentforce-authored Acme renewal
 * nudge surfaced as a bare Account record card inside the chat
 * bubble (Jun 24 revision).  All the surrounding notification
 * chrome (gray header + white body wrapper + descriptive prose +
 * gray "Data provided by Salesforce" attribution footer) was
 * dropped in favor of the same layout the
 * {@link AgentforceEmailDraftCard} bubble uses:  a single
 * standalone `<p>` of Agentforce copy ("Would you like me to
 * draft an email to schedule a meeting?") rendered above a
 * bare embedded record card.  That copy lives on the host
 * message's `body` (not inside this component), so this
 * component now only owns the Account card + its embedded
 * Quick Actions + the inline "Draft Email" primary CTA.
 *
 * Account card chrome:
 *   - {@link SalesforceAccountUnfurlCard} `adaptive` variant
 *     rendered with `inlineEditable={true}` so the card body
 *     swaps to the "Record details" sub-card pattern (grey
 *     wrapper → "Record details" eyebrow → inner white
 *     `<article>` with the field grid → "See more" button that
 *     opens the shared {@link RecordSeeAllModal} mounting a
 *     {@link SalesforceAccountDetailPanel} at 560px width).
 *     Matches the close-alert peer's record-detail treatment.
 *   - Quick Actions ride in the card's own footer band; the
 *     primary "Draft Email" CTA mounts as the footer's
 *     `quickActionsTrailing` sibling so it lands flush-right
 *     of the Quick Actions trigger.
 *
 * Pressing Draft Email:
 *   1. Disables the button locally (`drafting === true`) and
 *      swaps the label for "Drafting…" with an inline three-dot
 *      bouncing-dot affordance so the button reads as "kicked
 *      off, waiting on the agent".
 *   2. Invokes the parent-supplied `onDraftEmail` callback,
 *      which fires {@link runAgentforceDraftFollowupEmailFlow}
 *      — Agentforce typing-dots bubble appends below the
 *      card, then the acknowledgement text bubble, then the
 *      pre-populated {@link AgentforceEmailDraftCard}.
 *
 * The button stays disabled for the rest of the session — the
 * choreography is one-shot and re-clicking would queue
 * duplicate typing-dots / ack / email-draft bubbles, which
 * never reads correctly in a demo.
 */
function AcmeRenewalAccountCard({
  account,
  quickActions,
  onDraftEmail,
  emailDrafted,
}: {
  account: SalesforceAccountCard
  quickActions: QuickActionItem[]
  onDraftEmail?: () => void
  /**
   * Parent-supplied flag (Jun 24) — `true` once the
   * downstream {@link AgentforceEmailDraftCard} bubble has
   * landed in the conversation.  When set, the button locks
   * back into the static "Draft Email" disabled state (no
   * bouncing-dot "Drafting…" affordance) so the CTA reads as
   * "already used, don't click again" instead of "still
   * working".  Local `drafting` state covers the in-between
   * window between click and email-draft delivery.
   *
   * Ignored in the Accenture branch (Jun 26): the primary CTA
   * pivoted to a "Go Draft Email" hand-off modal that ends the
   * workflow on dismiss — no email-draft bubble ever lands, so
   * the `emailDrafted` lock is moot for that variant.
   */
  emailDrafted?: boolean
}) {
  /*
   * Inline drafting experience: button reads "Draft Email", click
   * runs `runAgentforceDraftFollowupEmailFlow` via `onDraftEmail`,
   * the downstream `AgentforceEmailDraftCard` bubble lands in the
   * conversation, and `acmeRenewalEmailDrafted` locks the CTA out
   * so it can't double-fire.
   */
  const [drafting, setDrafting] = useState(false)

  const handleDraftClick = useCallback(() => {
    if (drafting || emailDrafted) return
    setDrafting(true)
    onDraftEmail?.()
  }, [drafting, emailDrafted, onDraftEmail])

  /*
   * Three button states:
   *   - Idle (default): label "Draft Email", interactive.
   *   - Drafting (post-click, pre-delivery): label "Drafting…"
   *     with bouncing-dot affordance, disabled.
   *   - Drafted (parent flips `emailDrafted=true` once the
   *     email-draft bubble lands): label "Draft Email",
   *     disabled, no spinner — reads as "already used".
   */
  const showSpinner = drafting && !emailDrafted
  const isDisabled = drafting || Boolean(emailDrafted)

  const draftEmailButton = (
    <button
      type="button"
      onClick={handleDraftClick}
      disabled={isDisabled}
      aria-disabled={isDisabled}
      className={`inline-flex h-9 min-w-0 flex-1 items-center justify-center gap-2 rounded-md bg-teams-brand px-5 text-[13px] font-semibold text-white transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand ${
        isDisabled ? 'cursor-default opacity-60' : 'hover:bg-[#4a4ec4]'
      }`}
    >
      {showSpinner ? (
        <>
          <FluentSpinner />
          <span>Drafting…</span>
        </>
      ) : (
        'Draft Email'
      )}
    </button>
  )

  return (
    <div className="mt-3 min-w-0">
      <SalesforceAccountUnfurlCard
        account={account}
        layout="adaptive"
        embedded
        inlineEditable
        quickActions={quickActions}
        quickActionsTrailing={draftEmailButton}
      />
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* AgentforceEmailDraftCard                                                   */
/* -------------------------------------------------------------------------- */

/*
 * Stub From identity surfaced on the email-draft card.  Reads as
 * the active seller (Julie Sweet) so the draft posts from the
 * persona driving the Accenture walkthrough.
 */
const DRAFT_EMAIL_FROM = 'Julie Sweet <julie.sweet@accenture.com>'

/**
 * Fixed sent-at timestamp surfaced on the read-only sent view
 * of the email card.  Two minutes after the draft posts (9:13
 * AM) so the narrative reads as "Julie reviewed and shipped it
 * a couple minutes later" without leaking real wall-clock time
 * into the demo.
 */
const DRAFT_EMAIL_SENT_AT = '9:15 AM'

/**
 * Fluent 2 in-progress spinner — the canonical
 * `progress`-state affordance for a brand-colored primary
 * button (matches the Fluent UI React `<Spinner size="tiny">`
 * spec: 16×16 SVG, ~1.3s linear rotation, a low-opacity track
 * ring with a high-contrast 25-percent "tail" arc on top).
 *
 * Used by the Accenture Acme renewal nudge's "Draft Email"
 * CTA and the {@link AgentforceEmailDraftCard} "Send" CTA so
 * the in-progress beat on both reads as a peer of the Fluent
 * Teams chrome (the prior bouncing-dot affordance felt iOS-y
 * next to the surrounding Fluent typography).  `currentColor`
 * is used for both strokes so the spinner inherits the
 * button's `text-white` fill on the brand-colored CTAs.
 *
 * Same SVG geometry as the {@link Spinner} helper inside
 * `TeamsAppInstallModal.tsx` — duplicated here to keep this
 * file self-contained; future cleanup can lift both into a
 * shared `FluentSpinner.tsx`.
 */
function FluentSpinner({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden
      className={`size-3.5 animate-spin text-white ${className ?? ''}`}
    >
      <circle
        cx="8"
        cy="8"
        r="6"
        stroke="currentColor"
        strokeOpacity="0.35"
        strokeWidth="2"
      />
      <path
        d="M14 8a6 6 0 0 0-6-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/* Email recipient helpers + chip pickers                                     */
/* -------------------------------------------------------------------------- */

type EmailRecipient = { name: string; email: string }

/**
 * Derive a 2-character avatar label from a person's display name —
 * first letter of the first word + first letter of the last word
 * (uppercased), or the first two letters when the name is a
 * single token.  Matches the {@link SalesforceLogTaskModal} owner
 * picker so the email card's chip styling reads as part of the
 * same Salesforce inline-picker vocabulary.
 */
function emailInitialsOf(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length === 0 || !parts[0]) return ''
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0]! + parts[parts.length - 1]![0]!).toUpperCase()
}

/**
 * Parse a single `Name <email@host>` token into a structured
 * recipient.  Falls back to using the token itself for both
 * fields when no `<…>` block is present.
 */
function parseEmailRecipient(token: string): EmailRecipient {
  const trimmed = token.trim()
  const match = trimmed.match(/^(.*?)\s*<(.+?)>\s*$/)
  if (match && match[1] && match[2]) {
    return { name: match[1].trim(), email: match[2].trim() }
  }
  return { name: trimmed, email: trimmed }
}

/** Split a comma-separated recipients string into structured rows. */
function parseEmailRecipients(input: string): EmailRecipient[] {
  return input
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map(parseEmailRecipient)
}

/** Inverse of {@link parseEmailRecipients}. */
function serializeEmailRecipients(items: EmailRecipient[]): string {
  return items
    .map((r) => (r.email && r.email !== r.name ? `${r.name} <${r.email}>` : r.name))
    .join(', ')
}

/**
 * Inline initials-avatar — the canonical 24px blue circle reused
 * by every email-card person row (From button + Cc chips +
 * dropdown options + To compound-lookup chip).  Mirrors the
 * `ReadOnlyStackedField` person-cell styling on the saved
 * Opportunity unfurl card so the email composer's contact
 * surfaces read as the same Salesforce inline-record vocabulary
 * the rest of the prototype uses (avatar + name, no extra
 * pill chrome).
 */
function EmailPersonAvatar({ name }: { name: string }) {
  return (
    <span
      aria-hidden
      className="grid size-6 shrink-0 place-items-center rounded-full bg-[#1589ee] text-[11px] font-semibold leading-4 text-white"
    >
      {emailInitialsOf(name)}
    </span>
  )
}

/**
 * Single-person "From" picker — restyled to read like a clean
 * person row matching the saved Opportunity unfurl card's
 * `ReadOnlyStackedField` Owner cell (avatar + name + small
 * chevron, no heavy bordered button chrome).  Hover lights a
 * subtle `#f4f6f9` background so the row still telegraphs
 * "this is editable" without painting a Salesforce form-field
 * border around it — feels more like an inline person-card
 * affordance than a form input.  Click reveals a single-option
 * listbox confirming the active identity (selecting closes
 * without actually swapping the From — the chevron is the
 * editable affordance, not the swap commit).
 */
function EmailFromPicker({ value, disabled }: { value: string; disabled?: boolean }) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    if (!open) return
    const handler = (event: MouseEvent) => {
      if (!containerRef.current) return
      if (!containerRef.current.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])
  const recipient = parseEmailRecipient(value)
  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        /*
          Default grey form-control border (Jun 24 design call) —
          mirrors the `border border-[#d8dde6]` treatment on the
          {@link EmailToContactLookup} compound lookup so every
          editable row in the email-draft card reads as a
          tappable input in edit mode (not a borderless
          dropdown button).  Height bumped to `h-9` so the
          bordered From cell vertically aligns with the To +
          Cc + Subject rows underneath.
        */
        className="flex h-9 w-full items-center gap-2 rounded-md border border-[#d8dde6] bg-white px-2 text-left transition-colors hover:bg-[#f4f6f9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-transparent"
      >
        <EmailPersonAvatar name={recipient.name} />
        <span className="min-w-0 flex-1 truncate text-[13px] font-normal leading-5 text-teams-text-primary">
          {recipient.name}
        </span>
        {disabled ? null : (
          <ChevronDown16Regular
            aria-hidden
            className="size-3.5 shrink-0 text-teams-text-secondary"
          />
        )}
      </button>
      {open ? (
        <ul
          role="listbox"
          aria-label="From"
          className="absolute left-0 right-0 top-[calc(100%+4px)] z-40 overflow-hidden rounded-md border border-[#d8dde6] bg-white py-1 shadow-[0_8px_24px_rgb(0_0_0/0.18)]"
        >
          <li>
            <button
              type="button"
              role="option"
              aria-selected
              onClick={() => setOpen(false)}
              className="flex w-full items-center gap-2 bg-[#dceefe] px-3 py-2 text-left text-[13px] leading-5 text-teams-text-primary"
            >
              <EmailPersonAvatar name={recipient.name} />
              <span className="min-w-0 flex-1 truncate">{recipient.name}</span>
            </button>
          </li>
        </ul>
      ) : null}
    </div>
  )
}

/**
 * Multi-recipient chip-style picker for To / Cc rows — bordered
 * container holding one removable initials-chip per recipient
 * plus an inline text input the seller can type new addresses
 * into.  Mirrors the contact-picker affordance on the Salesforce
 * compound-lookup widget so the email composer reads as a peer
 * of the rest of the prototype's record pickers.
 *
 * Each chip carries a × button that splices its recipient out of
 * the comma-separated string state (parent stays as a plain
 * string so it round-trips with the existing scripted payload).
 * Pressing `Enter` or `,` commits the current input as a new
 * chip; `Backspace` on an empty input pops the last chip; blur
 * also commits any pending draft.  `readOnly` collapses the
 * affordance to a static chip strip (used during the sent
 * read-only phase).  `disabled` keeps every chip visible but
 * grays the container + locks the input (used during the
 * `sending` progress phase).
 */
function EmailRecipientPicker({
  value,
  onChange,
  placeholder,
  disabled,
  readOnly,
}: {
  value: string
  onChange: (next: string) => void
  placeholder: string
  disabled?: boolean
  readOnly?: boolean
}) {
  const items = parseEmailRecipients(value)
  const [draft, setDraft] = useState('')
  const inputRef = useRef<HTMLInputElement | null>(null)

  const commitDraft = () => {
    const trimmed = draft.trim().replace(/,$/, '').trim()
    if (!trimmed) {
      setDraft('')
      return
    }
    const next = [...items, ...parseEmailRecipients(trimmed)]
    onChange(serializeEmailRecipients(next))
    setDraft('')
  }

  const removeAt = (index: number) => {
    const next = items.filter((_, i) => i !== index)
    onChange(serializeEmailRecipients(next))
  }

  return (
    /*
      Outer container — Jun 24 design call restored the default
      `border border-[#d8dde6]` form-control chrome (read-only
      mode still drops the border so the sent draft reads as
      plain text).  Matches the `EmailFromPicker` + the
      compound `EmailToContactLookup` so every editable row in
      the email-draft card reads as a tappable input in edit
      mode.  Focus-within keeps the 1px ring on top of the
      border so tabbing into the row is still telegraphed.
    */
    <div
      className={`flex min-h-9 w-full flex-wrap items-center gap-1 rounded-md bg-white px-1 py-0.5 text-[13px] leading-5 text-teams-text-primary ${
        readOnly ? '' : 'border border-[#d8dde6]'
      } ${
        disabled
          ? 'cursor-not-allowed opacity-60'
          : 'focus-within:ring-1 focus-within:ring-teams-brand'
      }`}
      onClick={(event) => {
        if (disabled || readOnly) return
        if (event.target === event.currentTarget) inputRef.current?.focus()
      }}
    >
      {items.map((item, index) => (
        /*
          Recipient chip — matches the EmailFromPicker / saved Opp
          card owner cell vocabulary (avatar + name + small × on
          hover, no heavy pill background).  The chip stays
          interactive on hover (`#f4f6f9` tint) but reads as an
          inline person row rather than a form-control pill.
          Per-chip × button materialises on hover so the rest
          state stays clean (matches the inline-person treatment
          on Salesforce contact-pickers).
        */
        <span
          key={`${item.email}-${index}`}
          className="group/recipient inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[13px] leading-5 text-teams-text-primary transition-colors hover:bg-[#f4f6f9]"
        >
          <EmailPersonAvatar name={item.name} />
          <span className="min-w-0 max-w-[180px] truncate font-normal">{item.name}</span>
          {readOnly || disabled ? null : (
            <button
              type="button"
              aria-label={`Remove ${item.name}`}
              onClick={(event) => {
                event.stopPropagation()
                removeAt(index)
              }}
              className="grid size-4 shrink-0 place-items-center rounded text-teams-text-secondary opacity-0 transition-opacity hover:bg-black/[0.06] hover:text-teams-text-primary focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand group-hover/recipient:opacity-100"
            >
              <Dismiss16Regular className="size-3" />
            </button>
          )}
        </span>
      ))}
      {readOnly ? null : (
        <input
          ref={inputRef}
          type="text"
          disabled={disabled}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ',') {
              event.preventDefault()
              commitDraft()
            } else if (
              event.key === 'Backspace' &&
              draft === '' &&
              items.length > 0
            ) {
              event.preventDefault()
              removeAt(items.length - 1)
            }
          }}
          onBlur={commitDraft}
          placeholder={items.length === 0 ? placeholder : ''}
          className="min-w-[40px] flex-1 border-0 bg-transparent px-1 py-0.5 text-[13px] leading-5 text-teams-text-primary outline-none placeholder:text-teams-text-secondary disabled:cursor-not-allowed"
        />
      )}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* To-field compound lookup                                                   */
/* -------------------------------------------------------------------------- */

const EMAIL_TO_OBJECT_OPTIONS = ['Contacts', 'Leads'] as const
type EmailToObjectType = (typeof EMAIL_TO_OBJECT_OPTIONS)[number]

/**
 * Compound-lookup To field — mirrors the Salesforce
 * "Name" lookup widget on {@link SalesforceLogTaskModal}
 * (object-type selector on the left, search input on the
 * right, share the same outer 1px border).  Replaces the prior
 * multi-recipient chip picker on the To row because the
 * Accenture meeting-request draft is primary-recipient
 * focused (Jane Smith is the primary attendee; the supporting
 * cast lives on Cc) — the compound-lookup chrome makes that
 * primary-recipient role read as a Salesforce contact lookup
 * instead of a generic email-style chip strip.
 *
 * Trigger area flips between two states:
 *   - selected — pre-filled person chip (avatar + name + ×) so
 *                the seller sees "this email is going to Jane".
 *                Clicking × clears the chip and reveals the
 *                Search input below.
 *   - empty    — "Search {Contacts|Leads}…" input + trailing
 *                magnifier glyph.  Stub typeahead (no real
 *                search wired up) — typing here is purely a
 *                signal that the row would let the seller pick
 *                a different recipient in the real product.
 *
 * Object switcher dropdown toggles between Contacts / Leads
 * — the lookup placeholder + leading glyph update in sync, so
 * the chrome reads as the same widget across object types.
 */
function EmailToContactLookup({
  value,
  onChange,
  disabled,
  readOnly,
}: {
  value: string
  onChange: (next: string) => void
  disabled?: boolean
  readOnly?: boolean
}) {
  const recipients = parseEmailRecipients(value)
  const primary = recipients[0] ?? null
  const [objectType, setObjectType] = useState<EmailToObjectType>('Contacts')
  const [search, setSearch] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    if (!menuOpen) return
    const handler = (event: MouseEvent) => {
      if (!containerRef.current) return
      if (!containerRef.current.contains(event.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [menuOpen])

  const leadingGlyph = (
    <span
      aria-hidden
      className="grid size-6 shrink-0 place-items-center rounded-full bg-[#6b2c91] text-white"
    >
      <ContactCard16Regular className="size-3.5" />
    </span>
  )

  return (
    <div ref={containerRef} className="relative">
      <div
        className={`flex h-9 w-full items-stretch overflow-hidden rounded-md border border-[#d8dde6] bg-white ${
          disabled ? 'cursor-not-allowed opacity-60' : ''
        }`}
      >
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={menuOpen}
          aria-label={`Lookup object type (current: ${objectType})`}
          disabled={disabled || readOnly}
          onClick={() => setMenuOpen((prev) => !prev)}
          className="flex items-center gap-1 border-r border-[#d8dde6] px-2 transition-colors hover:bg-[#f4f6f9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-1px] focus-visible:outline-teams-brand disabled:cursor-not-allowed disabled:hover:bg-transparent"
        >
          {leadingGlyph}
          <ChevronDown16Regular
            aria-hidden
            className="size-3.5 text-teams-text-secondary"
          />
        </button>
        {primary ? (
          /*
            Pre-filled person chip on the search side of the
            compound — name + × button to clear.  Clearing the
            chip drops the value back to "" and the search input
            takes over below.
            No avatar: the To row is the Contacts/Leads compound
            lookup, so the primary recipient is an external
            person (Contact or Lead) — those records don't carry
            a Salesforce-user initials avatar the way the
            internal seller (From / Cc) does.  Drop the avatar
            and lead with the name so the chip reads as the
            external POC, not as a Salesforce User.
          */
          <div className="flex flex-1 items-center gap-2 px-3">
            <span className="min-w-0 flex-1 truncate text-[13px] leading-5 text-teams-text-primary">
              {primary.name}
            </span>
            {readOnly || disabled ? null : (
              <button
                type="button"
                aria-label={`Remove ${primary.name}`}
                onClick={() => onChange('')}
                className="grid size-6 shrink-0 place-items-center rounded text-teams-text-secondary transition-colors hover:bg-black/[0.05] hover:text-teams-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
              >
                <Dismiss16Regular className="size-3.5" />
              </button>
            )}
          </div>
        ) : (
          <div className="relative flex-1">
            <input
              type="text"
              value={search}
              disabled={disabled || readOnly}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={`Search ${objectType}...`}
              className="h-full w-full rounded-r-md bg-white px-3 pr-9 text-[13px] leading-5 text-teams-text-primary placeholder:text-teams-text-secondary focus:outline-none disabled:cursor-not-allowed"
            />
            <Search16Regular
              aria-hidden
              className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-teams-text-secondary"
            />
          </div>
        )}
      </div>
      {menuOpen ? (
        <ul
          role="listbox"
          aria-label="Lookup object type"
          className="absolute left-0 top-[calc(100%+4px)] z-40 min-w-[180px] overflow-hidden rounded-md border border-[#d8dde6] bg-white py-1 shadow-[0_8px_24px_rgb(0_0_0/0.18)]"
        >
          {EMAIL_TO_OBJECT_OPTIONS.map((option) => {
            const isCurrent = option === objectType
            return (
              <li key={option}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isCurrent}
                  onClick={() => {
                    setMenuOpen(false)
                    setObjectType(option)
                  }}
                  className={`flex w-full items-center gap-2 px-3 py-2 text-left text-[13px] leading-5 transition-colors hover:bg-[#dceefe] focus-visible:bg-[#dceefe] focus-visible:outline-none ${
                    isCurrent
                      ? 'bg-[#dceefe] font-semibold text-teams-text-primary'
                      : 'text-teams-text-primary'
                  }`}
                >
                  <span
                    aria-hidden
                    className="grid size-6 shrink-0 place-items-center rounded-full bg-[#6b2c91] text-white"
                  >
                    <ContactCard16Regular className="size-3.5" />
                  </span>
                  <span className="min-w-0 flex-1 truncate">{option}</span>
                </button>
              </li>
            )
          })}
        </ul>
      ) : null}
    </div>
  )
}

/**
 * Salesforce-style email composer card embedded in the channel
 * transcript when Agentforce drafts a meeting-request email for
 * the Accenture Scene 2 renewal nudge.
 *
 * Chrome mirrors the unfurled Opportunity record card the seller
 * has already drilled into earlier in the walkthrough — header
 * row reads as "{account.name} • Account" (icon + name + record-
 * type subtitle, no blue accent or window-controls toolbar), so
 * the email card instantly identifies the customer it's headed
 * to.  Body sits inside a grey `bg-teams-surface` container
 * labelled "Email Draft" (parallels the "Record details" eyebrow
 * on the Opportunity card).  Field rows live in a white inner
 * article with stacked From / To / Cc / Subject inputs (Bcc
 * dropped per spec — Julie no longer Bcc's herself).
 *
 * Footer matches the {@link SalesforcePendingUpdateCard} write-
 * confirmation chrome (`bg-[#fafafa]` strip with a thin top
 * divider, right-justified secondary + primary buttons) so the
 * Save-as-Draft / Send pair reads as a peer of the Cancel /
 * Confirm Update pattern used elsewhere in the prototype.  Send
 * is the brand-blue primary CTA, Save as Draft is the white-
 * bordered secondary.
 *
 * Send dispatch is a two-phase state machine driven by the
 * `cardState` ref: `'editing' → 'sending' (3000ms) → 'sent'`.
 * The sending phase keeps the Save as Draft + Send buttons in
 * the footer but disables them, surfaces a "Sending…" chip
 * (bouncing-dot trio + label) next to the "Email Draft" body
 * eyebrow, and locks every input + textarea via the `disabled`
 * attribute so the seller can't tweak the draft mid-send.  The
 * sent phase locks every input into a plain-text read-only
 * readout, swaps the footer for a "Sent · {timestamp}"
 * confirmation strip, and surfaces a dark-tone {@link SaveToast}
 * ("Email Sent") at the viewport bottom.  Save as Draft keeps
 * its simpler one-shot confirmation strip — sellers occasionally
 * want to park a draft without the full sent-state ceremony.
 *
 * From / To / Cc rows render through dedicated chip pickers
 * ({@link EmailFromPicker} for the single-person sender,
 * {@link EmailRecipientPicker} for the multi-recipient To / Cc
 * fields).  Each picker shows initials avatars + names instead
 * of the prior plain `<input>` strings so the row reads as a
 * Salesforce contact-picker peer; the To / Cc inputs let the
 * seller add new addresses inline (Enter / comma commits) and
 * remove existing chips via the per-chip × button.
 */
function AgentforceEmailDraftCard({
  initialTo,
  initialCc,
  initialSubject,
  initialBody,
  accountName,
}: {
  initialTo: string
  initialCc: string
  initialSubject: string
  initialBody: string
  accountName: string
}) {
  const [to, setTo] = useState(initialTo)
  const [cc, setCc] = useState(initialCc)
  const [subject, setSubject] = useState(initialSubject)
  const [body, setBody] = useState(initialBody)
  /*
   * Card lifecycle state machine — `editing` is the default,
   * `sending` is the single 3-second progress phase driven by
   * the Send handler's setTimeout, `sent` is the terminal
   * read-only state, `draft` is the Save-as-Draft confirmation
   * branch.  Send path branches off this enum so the same card
   * surface handles every phase without remounting.
   */
  const [cardState, setCardState] = useState<
    'editing' | 'sending' | 'sent' | 'draft'
  >('editing')
  const [toast, setToast] = useState<SaveToastState | null>(null)
  /*
   * Pending-send timer registry — cleared on unmount so a
   * mid-flight Send doesn't fire setState on an already-detached
   * card (rare in the demo but cheap insurance).
   */
  const sendTimers = useRef<number[]>([])
  useEffect(() => () => {
    sendTimers.current.forEach((id) => window.clearTimeout(id))
    sendTimers.current = []
  }, [])

  /*
   * Single-phase Send dispatch — sending → sent.  Holds the
   * "Sending email…" progress strip in the card footer for a
   * 3-second beat so the audience can read the in-flight
   * status before the read-only sent view + success toast
   * land.
   */
  const handleSend = useCallback(() => {
    setCardState('sending')
    sendTimers.current.push(
      window.setTimeout(() => {
        setCardState('sent')
        setToast({
          id: Date.now(),
          title: 'Email Sent',
          description: `${subject || 'Acme Enterprises — Q4 renewal sync'} · Sent at ${DRAFT_EMAIL_SENT_AT}`,
        })
      }, 3000),
    )
  }, [subject])

  if (cardState === 'draft') {
    return (
      <article className="overflow-hidden rounded-md border border-[#c8cadf] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.06)]">
        <div className="flex items-center gap-3 px-4 py-3">
          <CheckmarkCircle20Filled aria-hidden className="size-5 shrink-0 text-[#3ba55d]" />
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-semibold leading-4 text-teams-text-primary">
              Saved as draft
            </p>
            <p className="mt-0.5 truncate text-[12px] leading-4 text-teams-text-secondary">
              {subject || 'Acme Enterprises — Q4 renewal sync'} · To {to}
            </p>
          </div>
        </div>
      </article>
    )
  }

  const isSending = cardState === 'sending'
  const isSent = cardState === 'sent'

  /**
   * Subject field renderer — switches between an editable input
   * and a plain-text readout based on the card's lifecycle
   * phase.  Read-only sent rendering drops the border + bg so
   * the view reads as a clean text block instead of a greyed-
   * out form control.  Sending phase keeps the input visible
   * but disables it (matches the disabled CTA pattern below).
   */
  const renderSubjectField = (
    value: string,
    onChange: (next: string) => void,
    placeholder: string,
  ) =>
    isSent ? (
      <div className="flex min-h-9 w-full items-center px-1 text-[13px] leading-5 text-teams-text-primary">
        <span className="min-w-0 flex-1 break-words">{value}</span>
      </div>
    ) : (
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={isSending}
        placeholder={placeholder}
        className="h-9 w-full rounded-md border border-[#d8dde6] bg-white px-3 text-[13px] leading-5 text-teams-text-primary placeholder:text-teams-text-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand disabled:cursor-not-allowed disabled:opacity-60"
      />
    )

  return (
    <>
      <article className="overflow-hidden rounded-md border border-[#c8cadf] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.06)]">
        {/*
          Header — mirrors the AdaptiveOpportunityCard header
          chrome (`flex items-center gap-3 px-4 py-3`): Account
          glyph avatar + Account name as the cardTitle + "Account"
          record-type subtitle.  Reads "this email is for Acme
          Enterprises" the moment the card lands.
        */}
        <header className="flex items-center gap-3 px-4 py-3">
          <img
            src={accountIconUrl}
            alt=""
            aria-hidden
            draggable={false}
            className="size-9 shrink-0 select-none"
          />
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-[14px] font-semibold leading-5 text-teams-text-primary">
              {accountName}
            </h3>
            <p className="truncate text-[12px] leading-4 text-teams-text-secondary">
              Account
            </p>
          </div>
        </header>

        {/*
          Grey body container — mirrors the `bg-teams-surface px-4
          py-4` wrapper the Opportunity card uses for Record
          details.  Contains the "Email Draft" eyebrow + a sent-
          state confirmation chip on the same row, plus a white
          inner article with the field rows + body content.
        */}
        <div className="bg-teams-surface px-4 py-4">
          <section className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[13px] font-semibold leading-4 text-teams-text-primary">
                Email Draft
              </p>
              {/*
                Terminal-state status chip on the same row as the
                eyebrow — `sent` only.  The prior in-flight
                "Sending…" chip moved into the {@link FluentSpinner}
                inside the Send button itself (Jun 24 Fluent 2
                redesign) — the progress signal now lives on the
                CTA the seller just clicked, eliminating the
                duplicate "Sending…" copy that used to sit on the
                eyebrow + the disabled footer button at the same
                time.
              */}
              {isSent ? (
                <span className="inline-flex items-center gap-1.5 text-[12px] font-medium leading-4 text-[#3ba55d]">
                  <CheckmarkCircle20Filled aria-hidden className="size-4" />
                  Sent · {DRAFT_EMAIL_SENT_AT}
                </span>
              ) : null}
            </div>
            <article className="overflow-hidden rounded-md border border-[#c8cadf] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.06)]">
              <div className="flex flex-col gap-2 px-4 py-3">
                <EmailFieldRow label="From" required>
                  {isSent ? (
                    <div className="flex min-h-9 w-full items-center px-1 text-[13px] leading-5 text-teams-text-primary">
                      <span className="min-w-0 flex-1 truncate">
                        {DRAFT_EMAIL_FROM}
                      </span>
                    </div>
                  ) : (
                    <EmailFromPicker value={DRAFT_EMAIL_FROM} disabled={isSending} />
                  )}
                </EmailFieldRow>
                <EmailFieldRow label="To">
                  {/*
                    Compound contact lookup — replaces the prior
                    multi-recipient chip picker on the To row.
                    Jane Smith is the primary attendee so the row
                    reads as "this email is for Jane" via the
                    pre-filled contact chip + Contacts object
                    selector (mirrors the Salesforce Name lookup
                    on the Log a Task modal).  Supporting cast
                    still rides the Cc field via the chip picker.

                    Sent-state branch (Jun 24) drops the bordered
                    `h-9` lookup container and renders the primary
                    recipient as a flat chip (same span pattern as
                    {@link EmailRecipientPicker}'s read-only Cc
                    chips, minus the {@link EmailPersonAvatar}
                    since Jane Smith is a Contact, not a Salesforce
                    User).  Reads as a peer of the Cc chips in
                    the sent transcript.
                  */}
                  {isSent ? (
                    <div className="flex min-h-9 w-full flex-wrap items-center gap-1 px-1 py-0.5">
                      {parseEmailRecipients(to).map((recipient, index) => (
                        <span
                          key={`${recipient.email}-${index}`}
                          className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[13px] leading-5 text-teams-text-primary"
                        >
                          <span className="min-w-0 max-w-[180px] truncate font-normal">
                            {recipient.name}
                          </span>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <EmailToContactLookup
                      value={to}
                      onChange={setTo}
                      disabled={isSending}
                      readOnly={isSent}
                    />
                  )}
                </EmailFieldRow>
                <EmailFieldRow label="Cc">
                  <EmailRecipientPicker
                    value={cc}
                    onChange={setCc}
                    placeholder="Add Cc recipients"
                    disabled={isSending}
                    readOnly={isSent}
                  />
                </EmailFieldRow>
                <EmailFieldRow label="Subject">
                  {renderSubjectField(subject, setSubject, 'Enter Subject…')}
                </EmailFieldRow>
              </div>

              {/* Plain-text body — editable textarea while drafting
                  or sending (disabled during sending so the seller
                  can't tweak copy mid-send), flattened to a `<pre>`
                  block in the read-only sent view so the message
                  reads as a clean transcript. */}
              <div className="px-4 pb-3">
                {isSent ? (
                  <pre className="whitespace-pre-wrap break-words px-1 text-[13px] leading-5 text-teams-text-primary [font-family:inherit]">
                    {body}
                  </pre>
                ) : (
                  <textarea
                    value={body}
                    onChange={(event) => setBody(event.target.value)}
                    disabled={isSending}
                    rows={8}
                    placeholder="Compose your message…"
                    className="block w-full resize-y rounded-md border border-[#d8dde6] bg-white px-3 py-2 text-[13px] leading-5 text-teams-text-primary placeholder:text-teams-text-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand disabled:cursor-not-allowed disabled:opacity-60"
                  />
                )}
              </div>
            </article>
          </section>
        </div>

        {/*
          Footer — always renders the Save as Draft + Send CTAs,
          regardless of `cardState`:
            • editing — both buttons interactive.
            • sending — Save as Draft disabled; Send disabled with
              an inline {@link FluentSpinner} + "Sending…" label
              (Fluent 2 in-progress pattern).  Progress signal
              lives on the button the seller just clicked.
            • sent (Jun 24) — both buttons stay rendered but
              disabled with their pre-send labels (Save as Draft /
              Send).  Replaces the prior "Sent to {To} at
              {timestamp}" confirmation strip — the sent-state
              indicator already lives on the body-eyebrow
              checkmark chip above (`Sent · {timestamp}`), so the
              footer reads as a frozen snapshot of the action
              bar instead of a terminal status banner.  Reads as
              a peer of the {@link SalesforcePendingUpdateCard}
              post-confirm footer where the original buttons stay
              visible but inert.
        */}
        <footer className="flex items-center justify-end gap-2 border-t border-[#e0e0e0] bg-[#fafafa] px-4 py-3">
          <button
            type="button"
            onClick={() => setCardState('draft')}
            disabled={isSending || isSent}
            aria-disabled={isSending || isSent}
            className="h-8 rounded-md border border-[#d1d1d1] bg-white px-4 text-[13px] font-medium text-teams-text-primary transition-colors hover:bg-black/[0.04] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-white"
          >
            Save as Draft
          </button>
          <button
            type="button"
            onClick={handleSend}
            disabled={isSending || isSent}
            aria-disabled={isSending || isSent}
            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md bg-teams-brand px-4 text-[13px] font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:opacity-60"
          >
            {isSending ? (
              <>
                <FluentSpinner />
                <span>Sending…</span>
              </>
            ) : (
              'Send'
            )}
          </button>
        </footer>
      </article>
      <SaveToast toast={toast} onDismiss={() => setToast(null)} tone="dark" />
    </>
  )
}

/**
 * Shared row layout for the email composer fields — fixed-width
 * label column (eyebrow style) + flexible value column +
 * optional trailing affordance (e.g. the "Cc" toggle on the
 * To row).  Matches the Salesforce Lightning composer's
 * left-label / right-input rhythm.
 */
function EmailFieldRow({
  label,
  required,
  trailing,
  children,
}: {
  label: string
  required?: boolean
  trailing?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="flex items-center gap-3">
      <label className="w-12 shrink-0 text-[13px] font-normal leading-5 text-teams-text-primary">
        {required ? (
          <span aria-hidden className="text-[#c23934]">
            *{' '}
          </span>
        ) : null}
        {label}
      </label>
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <div className="min-w-0 flex-1">{children}</div>
        {trailing}
      </div>
    </div>
  )
}

/**
 * Microsoft Teams channel header — single-row layout matching the
 * reference screenshot (Decisions channel):
 *
 *   [avatar] Title   Tab1  Tab2  Tab3 …        [search] [⋯ more]
 *
 * The avatar + channel title sit on the left, the tabs run inline
 * beside the title (active tab gets a brand-purple underline that
 * touches the header's bottom border), and the right cluster holds
 * the icon-only Search button and a more-options overflow.
 */
function ChannelHeader({
  tab,
  onTabChange,
  customTabs,
  onOpenAddTab,
}: {
  tab: ChannelTab
  onTabChange: (t: ChannelTab) => void
  /**
   * User-added tabs appended after the static tab strip. Driven by
   * the trailing `+` button → `AddTabModal` → `onAddTab` callback in
   * the parent. Each entry exposes its display `label`, a stable
   * `id`, and an optional `tooltip` string surfaced as the tab's
   * Fluent hover tooltip — used by the pinned-record tabs to
   * explain the Salesforce↔Teams sync semantics ("This Salesforce
   * Opportunity has been pinned to this channel…") without
   * eating page real estate.
   */
  customTabs: Array<{ id: ChannelTab; label: string; tooltip?: string }>
  /** Triggered by the trailing `+` "Add a tab" button. */
  onOpenAddTab: () => void
}) {
  return (
    <header
      className="flex h-[52px] shrink-0 items-stretch border-b border-teams-border-subtle px-4"
      aria-label="Channel header"
    >
      <div className="flex shrink-0 items-center gap-2 pr-4">
        {/*
          Channel avatar (Jun 25) — company-initial tile ("O" on
          slate for Omega).  Mirrors the matching rail-row avatar
          (`PrimaryRail.tsx → CHANNELS[OMEGA_CHANNEL_ID]`) so the
          channel identity reads as a customer brand rather than
          the generic Salesforce-connector cloud tile the chat
          surface used to ship before the Jun 25 cleanup.
        */}
        <span
          aria-hidden
          className="flex size-7 shrink-0 items-center justify-center rounded bg-slate-200 text-[12px] font-semibold leading-none text-slate-700"
        >
          O
        </span>
        <h1 className="truncate text-[14px] font-bold leading-5 text-[#242424]">
          {CHANNEL_DISPLAY_TITLE}
        </h1>
      </div>

      <nav role="tablist" aria-label="Channel tabs" className="flex shrink-0 items-stretch gap-5">
        {STATIC_CHANNEL_TABS.map((t) => (
          <ChannelTabBtn
            key={t.id}
            label={t.label}
            active={tab === t.id}
            onClick={() => onTabChange(t.id)}
          />
        ))}
        {customTabs.map((t) => (
          <ChannelTabBtn
            key={t.id}
            label={t.label}
            active={tab === t.id}
            onClick={() => onTabChange(t.id)}
            tooltip={t.tooltip}
          />
        ))}
        <AddTabButton onClick={onOpenAddTab} />
      </nav>

      <div className="min-w-0 flex-1" aria-hidden />

      <div className="flex shrink-0 items-center gap-0.5 self-center">
        <ChannelHeaderIconBtn aria-label="Search">
          <Search20Regular className="size-5" aria-hidden />
        </ChannelHeaderIconBtn>
        <ChannelHeaderIconBtn aria-label="More channel options">
          <MoreHorizontal20Regular className="size-5" aria-hidden />
        </ChannelHeaderIconBtn>
      </div>
    </header>
  )
}

function ChannelTabBtn({
  label,
  active,
  onClick,
  tooltip,
}: {
  label: string
  active: boolean
  onClick: () => void
  /**
   * Optional Fluent tooltip surfaced on hover / focus. Used by the
   * pinned-record tabs to explain the Salesforce↔Teams sync
   * semantics that previously lived as inline page chrome
   * underneath the record header.
   */
  tooltip?: string
}) {
  const button = (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`relative flex items-center text-[14px] leading-5 outline-none transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teams-brand ${
        active
          ? 'font-semibold text-teams-brand'
          : 'font-normal text-teams-text-secondary hover:text-teams-text-primary'
      }`}
    >
      <span className="whitespace-nowrap">{label}</span>
      {active ? (
        <span
          className="absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-teams-brand"
          aria-hidden
        />
      ) : null}
    </button>
  )
  if (tooltip) {
    return (
      <Tooltip content={tooltip} relationship="description" withArrow positioning="below">
        {button}
      </Tooltip>
    )
  }
  return button
}

function ChannelHeaderIconBtn({
  children,
  'aria-label': ariaLabel,
}: {
  children: ReactNode
  'aria-label': string
}) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      className="flex size-8 items-center justify-center rounded-md text-teams-icon hover:bg-black/[0.05] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
    >
      {children}
    </button>
  )
}

/* -------------------------------------------------------------------------- */
/* Chat pane                                                                  */
/*                                                                            */
/* Teams-channel chat feed — a flat list of bubbles where outgoing            */
/* messages ("me") are right-aligned in the brand-tint bubble and             */
/* incoming messages render with the author avatar on the left + a            */
/* name/time meta line above the bubble. The Agentforce closing               */
/* message wraps the embedded Opportunity adaptive card.                      */
/* -------------------------------------------------------------------------- */

function ChannelPosts({
  seedMessages,
  appendedMessages,
  reactionsByPost,
  onReact,
  onOpenOpportunityDetail,
  onOpenAccountPlanDetail,
  onOpenOpportunityClosePlan,
  onOpenOmegaAccountDetail,
  onSimulateTimeLapse,
  simulateTimeLapseAvailable,
  onPrefillRetro,
  prefillRetroAvailable,
  onSelectListOpportunity,
  onConfirmPendingUpdate,
  onCancelPendingUpdate,
  onDraftAcmeRenewalEmail,
}: {
  /**
   * Static seed transcript rendered at the top of the channel —
   * picked by the parent based on the active entry point
   * (`CONVERSATION` for MVP, `GA_CONVERSATION` for the GA
   * `Agentforce • Top 5 Leads` hand-off).
   */
  seedMessages: ChannelMessage[]
  appendedMessages: ChannelMessage[]
  reactionsByPost: Record<string, QuickReactionEmoji>
  onReact: (postId: string, emoji: QuickReactionEmoji) => void
  /**
   * Click handler invoked when the user clicks the inline Opportunity
   * adaptive card embedded in an Agentforce message. Wired by the
   * `OmegaChannelStage` to open the right-rail
   * `SalesforceOpportunityDetailPanel`.
   */
  onOpenOpportunityDetail?: (opp: SalesforceOpportunityCard) => void
  /**
   * Click handler invoked when the user clicks the inline Account
   * Plan adaptive card delivered by the close-plan flow. Wired to
   * open the right-rail `SalesforceAccountDetailPanel` on the
   * Account Plan tab.
   */
  onOpenAccountPlanDetail?: (plan: SalesforceAccountPlanCard, attributionUpdatedAt?: string) => void
  /**
   * Alternate click handler used by the GA close-plan card
   * (`accountPlanCard.opensOpportunityClosePlan === true`).
   * Routes the click to the Opportunity panel with its
   * `'closePlan'` tab pre-selected, instead of the legacy
   * Account-panel destination.
   */
  onOpenOpportunityClosePlan?: () => void
  /**
   * Click handler invoked when the user clicks the Account-name
   * hyperlink embedded in an Opportunity unfurl card.  Wired by
   * the `OmegaChannelStage` to open the right-rail
   * `SalesforceAccountDetailPanel` for the Omega Inc account
   * landed on its Details tab — so the account-name click flows
   * to the Account record sheet instead of bouncing the user
   * out to Salesforce in a new tab.
   */
  onOpenOmegaAccountDetail?: () => void
  /**
   * Click handler for the inline "Simulate Time Lapse" pill rendered
   * next to the Agentforce close-plan bubble. Only invoked from the
   * `accountPlanCard` `MessageBubble` branch.
   */
  onSimulateTimeLapse?: () => void
  /**
   * Gates the inline "Simulate Time Lapse" pill — `false` after the
   * one-shot flow has fired, hiding the button for the rest of the
   * session.
   */
  simulateTimeLapseAvailable?: boolean
  /**
   * Click handler for the inline "Pre-fill Retro" pill rendered next
   * to the closed-won deal-retro bubble. One-shot — the parent flips
   * `prefillRetroAvailable` to `false` after firing so the pill hides
   * for the remainder of the session.
   */
  onPrefillRetro?: () => void
  /**
   * Gates the inline "Pre-fill Retro" pill — `false` after the one-
   * shot typewriter has run, hiding the button for the rest of the
   * session.
   */
  prefillRetroAvailable?: boolean
  /**
   * Click handler for the Name column of the embedded
   * `AgentforceOpportunitiesListCard`.  When set, the Name renders
   * as a hyperlink and clicking it tells the parent to append a
   * follow-up Agentforce bubble carrying the clicked record's
   * adaptive card — the MVP "reveal a record as a new message
   * below" pattern (no right-rail side panel).
   */
  onSelectListOpportunity?: (opp: SalesListOpportunity) => void
  /**
   * `Confirm Update` / `Cancel` handlers for the two-step
   * write-confirmation bubble.  Confirm swaps the pending bubble
   * for a typing indicator → post-write success bubble; Cancel
   * replaces it with a brief "no changes made" acknowledgement.
   * Wired by the parent `OmegaChannelStage`.
   */
  onConfirmPendingUpdate?: (messageId: string) => void
  onCancelPendingUpdate?: (messageId: string) => void
  /**
   * Click handler for the Acme renewal-nudge card's primary
   * "Draft Email" CTA.  Wired by the parent
   * `OmegaChannelStage` to `runAgentforceDraftFollowupEmailFlow`
   * — disables the button locally (handled inside
   * {@link AcmeRenewalAccountCard}) and appends the typing-dots
   * → ack → email-draft-card choreography below the bubble.
   */
  onDraftAcmeRenewalEmail?: () => void
}) {
  const allMessages: ChannelMessage[] = [...seedMessages, ...appendedMessages]
  /*
   * Split the transcript into "Last week" + "Today" buckets so the
   * Accenture variant can open with the historical Acme teammate
   * recap under one divider and the present-day Agentforce
   * renewal nudge (+ any downstream demo-flow appends) under
   * another.  Every message without an explicit `bucket` falls
   * through to `'today'` so the productdesign / demo bundles
   * keep their original single-divider rendering with no visual
   * change (their seeds never set `bucket`).
   */
  const lastWeekMessages = allMessages.filter((m) => m.bucket === 'last-week')
  const todayMessages = allMessages.filter((m) => m.bucket !== 'last-week')
  /*
   * `acmeRenewalEmailDrafted` flips on the moment the downstream
   * `AgentforceEmailDraftCard` bubble lands in the conversation
   * (the second beat of {@link runAgentforceDraftFollowupEmailFlow}).
   * Threaded into the renewal-nudge card so its "Draft Email" CTA
   * leaves the transient "Drafting…" state and locks into a
   * static disabled treatment once the draft is delivered — the
   * choreography is one-shot, re-clicking would queue duplicate
   * bubbles, so the CTA reads as "already used".
   */
  const acmeRenewalEmailDrafted = allMessages.some((m) =>
    Boolean(m.agentforceEmailDraftCard),
  )
  const renderMessage = (m: ChannelMessage) => (
    <li key={m.id}>
      <MessageRow
        message={m}
        reaction={reactionsByPost[m.id]}
        onReact={(emoji) => onReact(m.id, emoji)}
        onOpenOpportunityDetail={onOpenOpportunityDetail}
        onOpenAccountPlanDetail={onOpenAccountPlanDetail}
        onOpenOpportunityClosePlan={onOpenOpportunityClosePlan}
        onOpenOmegaAccountDetail={onOpenOmegaAccountDetail}
        onSimulateTimeLapse={onSimulateTimeLapse}
        simulateTimeLapseAvailable={simulateTimeLapseAvailable}
        onPrefillRetro={onPrefillRetro}
        prefillRetroAvailable={prefillRetroAvailable}
        onSelectListOpportunity={onSelectListOpportunity}
        onConfirmPendingUpdate={onConfirmPendingUpdate}
        onCancelPendingUpdate={onCancelPendingUpdate}
        onDraftAcmeRenewalEmail={onDraftAcmeRenewalEmail}
        acmeRenewalEmailDrafted={acmeRenewalEmailDrafted}
      />
    </li>
  )
  return (
    <section aria-label="Chat" className="flex flex-col gap-3">
      {lastWeekMessages.length > 0 ? (
        <>
          <DateDivider label="Last week" />
          <ul role="list" className="flex flex-col gap-3">
            {lastWeekMessages.map(renderMessage)}
          </ul>
        </>
      ) : null}
      <DateDivider label="Today" />
      <ul role="list" className="flex flex-col gap-3">
        {todayMessages.map(renderMessage)}
      </ul>
    </section>
  )
}

function MessageRow({
  message,
  reaction,
  onReact,
  onOpenOpportunityDetail,
  onOpenAccountPlanDetail,
  onOpenOpportunityClosePlan,
  onOpenOmegaAccountDetail,
  onSimulateTimeLapse,
  simulateTimeLapseAvailable,
  onPrefillRetro,
  prefillRetroAvailable,
  onSelectListOpportunity,
  onConfirmPendingUpdate,
  onCancelPendingUpdate,
  onDraftAcmeRenewalEmail,
  acmeRenewalEmailDrafted,
}: {
  message: ChannelMessage
  reaction?: QuickReactionEmoji
  onReact: (emoji: QuickReactionEmoji) => void
  onOpenOpportunityDetail?: (opp: SalesforceOpportunityCard) => void
  onOpenAccountPlanDetail?: (plan: SalesforceAccountPlanCard, attributionUpdatedAt?: string) => void
  onOpenOpportunityClosePlan?: () => void
  onOpenOmegaAccountDetail?: () => void
  onSimulateTimeLapse?: () => void
  simulateTimeLapseAvailable?: boolean
  onPrefillRetro?: () => void
  prefillRetroAvailable?: boolean
  onSelectListOpportunity?: (opp: SalesListOpportunity) => void
  onConfirmPendingUpdate?: (messageId: string) => void
  onCancelPendingUpdate?: (messageId: string) => void
  onDraftAcmeRenewalEmail?: () => void
  acmeRenewalEmailDrafted?: boolean
}) {
  const mine = message.author.kind === 'me'

  /*
   * "Agentforce is thinking" swap — when this row is a
   * Salesforce-authored typing row AND we're on a variant that
   * opts into the branded thinking indicator (`pilot` +
   * `gadesign` + `productdesign` as of row 62), we upgrade the
   * neutral chrome (`mt-1` avatar + no meta line + three-dot
   * bubble) to a full Agentforce message row (`mt-5` avatar +
   * `Agentforce · <timestamp>` header + shimmering label +
   * sparkles bubble) so the beat reads as "Agentforce is
   * preparing a response" rather than "someone is typing".
   * See {@link isAgentforceThinkingRow} for the shared predicate
   * and {@link AgentforceThinkingBubble} for the bubble content.
   */
  const showAgentforceThinking = isAgentforceThinkingRow(message)

  /*
   * Avatar top-margin: align the avatar's top with the bubble's top.
   * The `MessageMeta` row (sender name + timestamp) sits above the
   * bubble at 20px tall (text-[13px] leading-4 + mb-1), so non-typing
   * rows push the avatar down by `mt-5`. Neutral typing rows hide
   * the meta line entirely so the avatar falls back to `mt-1`; the
   * Agentforce thinking row keeps the meta line visible so it stays
   * on `mt-5` alongside a resting Agentforce message.
   */
  const avatarTopClass =
    message.typing && !showAgentforceThinking ? 'mt-1' : 'mt-5'

  return (
    <div className={`flex min-w-0 gap-3 ${mine ? 'flex-row-reverse' : ''}`}>
      {/*
       * Avatar is incoming-only. "Mine" rows skip both the avatar
       * and the placeholder spacer — the bubble's right-bias plus
       * the rose bubble fill already establish authorship, so the
       * extra column was just dead pixels and broke parity with
       * MainStage / AgentforceStage.
       */}
      {mine ? null : (
        <MessageAvatar author={message.author} topClass={avatarTopClass} />
      )}

      <div className={`min-w-0 flex-1 ${mine ? 'flex flex-col items-end' : ''}`}>
        {message.typing && !showAgentforceThinking ? null : (
          <MessageMeta author={message.author} postedAt={message.postedAt} />
        )}
        <MessageBubble
          message={message}
          reaction={reaction}
          onReact={onReact}
          onOpenOpportunityDetail={onOpenOpportunityDetail}
          onOpenAccountPlanDetail={onOpenAccountPlanDetail}
          onOpenOpportunityClosePlan={onOpenOpportunityClosePlan}
          onOpenOmegaAccountDetail={onOpenOmegaAccountDetail}
          onSimulateTimeLapse={onSimulateTimeLapse}
          simulateTimeLapseAvailable={simulateTimeLapseAvailable}
          onPrefillRetro={onPrefillRetro}
          prefillRetroAvailable={prefillRetroAvailable}
          onSelectListOpportunity={onSelectListOpportunity}
          onConfirmPendingUpdate={onConfirmPendingUpdate}
          onCancelPendingUpdate={onCancelPendingUpdate}
          onDraftAcmeRenewalEmail={onDraftAcmeRenewalEmail}
          acmeRenewalEmailDrafted={acmeRenewalEmailDrafted}
        />
      </div>
    </div>
  )
}

function MessageMeta({
  author,
  postedAt,
}: {
  author: ChannelMessageAuthor
  postedAt: string
}) {
  /*
   * Skip the timestamp span when `postedAt` is empty.  Scripted
   * typing rows carry `postedAt: ''` (see the flow runners around
   * lines 2200-2900), and the Agentforce thinking swap keeps the
   * meta line visible on those rows — without this gate the
   * `Agentforce` name would render with a zero-width phantom span
   * next to it that trips baseline alignment on inspection.
   */
  if (author.kind === 'me') {
    return (
      <div className="mb-1 flex items-baseline gap-2">
        {postedAt ? (
          <span className="text-[11px] leading-4 text-teams-text-secondary">{postedAt}</span>
        ) : null}
      </div>
    )
  }
  return (
    <div className="mb-1 flex items-baseline gap-2">
      <span className="truncate text-[13px] font-semibold leading-4 text-teams-text-primary">
        {author.name}
      </span>
      {postedAt ? (
        <span className="text-[11px] leading-4 text-teams-text-secondary">{postedAt}</span>
      ) : null}
    </div>
  )
}

/**
 * Message bubble. For the Agentforce row that carries an Opportunity
 * card, the bubble renders an `agentforce-style` heading + description
 * followed by the embedded card. The card uses the same prop signature
 * as the Cassidy modal chat (`layout="adaptive"`, `stackedFields`,
 * `attributionUpdatedAt`), so the rendered Opportunity card is
 * pixel-equivalent to the Northwind card in that chat.
 */
function MessageBubble({
  message,
  reaction,
  onReact,
  onOpenOpportunityDetail,
  onOpenAccountPlanDetail,
  onOpenOpportunityClosePlan,
  onOpenOmegaAccountDetail,
  onSimulateTimeLapse,
  simulateTimeLapseAvailable,
  onPrefillRetro,
  prefillRetroAvailable,
  onSelectListOpportunity,
  onConfirmPendingUpdate,
  onCancelPendingUpdate,
  onDraftAcmeRenewalEmail,
  acmeRenewalEmailDrafted,
}: {
  message: ChannelMessage
  reaction?: QuickReactionEmoji
  onReact: (emoji: QuickReactionEmoji) => void
  onOpenOpportunityDetail?: (opp: SalesforceOpportunityCard) => void
  onOpenAccountPlanDetail?: (plan: SalesforceAccountPlanCard, attributionUpdatedAt?: string) => void
  onOpenOpportunityClosePlan?: () => void
  onOpenOmegaAccountDetail?: () => void
  onSimulateTimeLapse?: () => void
  simulateTimeLapseAvailable?: boolean
  onPrefillRetro?: () => void
  prefillRetroAvailable?: boolean
  onSelectListOpportunity?: (opp: SalesListOpportunity) => void
  onConfirmPendingUpdate?: (messageId: string) => void
  onCancelPendingUpdate?: (messageId: string) => void
  /**
   * Click handler for the Acme renewal-nudge card's primary
   * "Draft Email" CTA.  Wired by the parent
   * `OmegaChannelStage` to {@link runAgentforceDraftFollowupEmailFlow},
   * which appends the typing-dots → ack → email-draft-card
   * choreography below this bubble.
   */
  onDraftAcmeRenewalEmail?: () => void
  /**
   * `true` once the downstream
   * {@link AgentforceEmailDraftCard} bubble has been delivered
   * to the conversation — drives the renewal-nudge card's
   * "Draft Email" CTA into its static disabled treatment.  See
   * the {@link ChannelPosts} computation that derives this from
   * the live message list.
   */
  acmeRenewalEmailDrafted?: boolean
}) {
  const mine = message.author.kind === 'me'
  /*
   * Jun 22 design call — every chat-side {@link
   * SalesforceOpportunityUnfurlCard} in this channel reads its
   * inline-edit policy from the {@link InlineEditScopeProvider}
   * hoisted at the {@link OmegaChannelStage} root.  Pulled here so
   * the per-card branch below can wire `inlineEditable` +
   * `onLiveEdit` without per-bubble prop drilling from the parent.
   */
  const inlineEditScope = useInlineEditScope()

  if (message.typing) {
    /*
     * Pilot-only branch — Salesforce-authored typing rows on
     * this channel render the shimmering Agentforce label +
     * sparkles indicator instead of the neutral three-dot pill.
     * See {@link AgentforceThinkingBubble} for the composition
     * spec and {@link isAgentforceThinkingRow} for the
     * predicate that keeps this in sync with the
     * `MessageMeta` + avatar `mt-*` adjustments in
     * `ChannelPostRow`.  Every other variant + peer/me typing
     * rows fall through to the shared neutral `TypingBubble`.
     */
    if (isAgentforceThinkingRow(message)) {
      /*
       * Forward per-typing-row overrides threaded from the
       * scripted flow runners (`thinkingLabels` /
       * `thinkingSequential` — see the `ChannelMessage` type
       * definition around line 289 and `AGENTFORCE_FLOW_LABELS`
       * around line 6205).  Undefined on typing rows that don't
       * specify a flow → `AgentforceThinkingBubble` falls back to
       * the default 10-entry random pool with a randomized
       * starting index.
       */
      return (
        <AgentforceThinkingBubble
          labels={message.thinkingLabels}
          sequential={message.thinkingSequential}
        />
      )
    }
    return <TypingBubble />
  }

  const tone = mine
    ? 'rounded-br-sm bg-teams-bubble-mine text-teams-text-primary'
    : 'rounded-bl-sm bg-teams-surface text-teams-text-primary shadow-[0_1px_2px_rgb(0_0_0/0.06)]'

  /*
   * Whether to anchor the inline "Simulate Time Lapse" pill next to
   * this bubble. The pill is exclusively wired to the Agentforce
   * close-plan bubble (the one carrying `accountPlanCard`) and the
   * parent gates it with `simulateTimeLapseAvailable` — a one-shot
   * flag that flips to `false` after the user fires the flow.
   */
  const showSimulateTimeLapse = Boolean(
    message.accountPlanCard && simulateTimeLapseAvailable && onSimulateTimeLapse,
  )

  /*
   * Whether to anchor the inline "Pre-fill Retro" pill next to this
   * bubble. The pill replaces the Simulate Time Lapse affordance on
   * the closed-won deal-retro card (the opportunity bubble whose
   * payload carries `retroItems`) and is gated by a one-shot
   * `prefillRetroAvailable` flag the parent owns so it disappears
   * after the typewriter pre-fill fires.
   */
  const retroPayload = message.opportunityCard?.payload
  const showPrefillRetro = Boolean(
    retroPayload &&
      retroPayload.retroItems &&
      retroPayload.retroItems.length > 0 &&
      prefillRetroAvailable &&
      onPrefillRetro,
  )

  /*
   * Bubble width cap: the opportunities-list adaptive card has its
   * own internal `max-w-[640px]` chrome, so the bubble needs to
   * grow past the canonical 600px ceiling (plus padding) to render
   * the card without horizontal clipping. Other branches keep the
   * standard chat-bubble width.
   */
  const bubbleMaxWidthClass = message.opportunitiesListCard
    ? 'max-w-[min(95%,680px)]'
    : 'max-w-[min(95%,600px)]'

  const bubble = (
    <div
      className={`group/msgwrap relative min-w-0 ${bubbleMaxWidthClass} ${
        mine ? 'self-end' : 'self-start'
      }`}
    >
      <MessageHoverReactions onReact={onReact} />
      {reaction ? <MessageReactionBadge emoji={reaction} /> : null}
      <div className={`rounded-lg px-4 py-3 ${tone}`}>
        {message.opportunityCard ? (
          <>
            {message.opportunityCard.heading ? (
              <h4 className="text-[14px] font-semibold leading-5 text-teams-text-primary">
                {message.opportunityCard.heading}
              </h4>
            ) : null}
            <p
              className={`${message.opportunityCard.heading ? 'mt-1' : ''} text-[13px] leading-[18px] text-teams-text-primary`}
            >
              {message.bodyNode ?? message.body}
            </p>
            <div className="mt-3 min-w-0 border-t border-teams-border-subtle pt-3">
              {(() => {
                /*
                 * `payload` overrides the default in-flight Opportunity
                 * — used by the Time Lapse flow to render the closed-
                 * won snapshot with `retroItems` instead of the
                 * Prospecting/Proposal payload that the rest of the
                 * scripted conversation surfaces.
                 *
                 * `attributionUpdatedAt` lets the message decouple
                 * the card's "Last refresh" stamp from the meta
                 * line's `postedAt` — needed when the meta uses
                 * relative wording ("Today 3:12 PM") that wouldn't
                 * read sensibly when prefixed with "Today, ".
                 */
                const opp = message.opportunityCard.payload ?? OMEGA_OPPORTUNITY
                const attribution =
                  message.opportunityCard.attributionUpdatedAt ?? message.postedAt
                /*
                 * `disableSidePanel` (Assurity update flow) skips
                 * the `onOpenDetail` wiring so the card renders
                 * inline-only — MVP rule that side panels stay
                 * reserved for the GA experience. Default behavior
                 * (no flag) still opens the right-rail Opportunity
                 * panel, used by the close-plan flow + Time Lapse
                 * celebration bubble.
                 */
                const sidePanelEnabled =
                  Boolean(onOpenOpportunityDetail) &&
                  !message.opportunityCard?.disableSidePanel &&
                  /*
                   * Jun 22 design call — every variant scope OTHER
                   * than `productdesign + mvp` drops the side-panel
                   * click-through on chat-side unfurled cards and
                   * activates inline editing on the card body
                   * instead.  The MVP path keeps its existing
                   * disable-side-panel flag for backward compat.
                   * Read from the `InlineEditScopeProvider`
                   * hoisted at the {@link OmegaChannelStage} root
                   * so the policy lives in a single place.
                   */
                  !inlineEditScope.inlineEditable
                /*
                 * Account hyperlink is auto-scoped off the same
                 * `disableSidePanel` flag the MVP "Agentforce Chat
                 * • In Channel" flow sets on its opportunity-card
                 * messages.  When the side panel is disabled, the
                 * Account field also renders as plain text — the
                 * MVP rule is that this surface doesn't advertise
                 * click-throughs the demo isn't ready to resolve
                 * (no right-rail panel, no external Account
                 * record).  GA close-plan + Time Lapse flows keep
                 * the canonical hyperlink because the side panel
                 * is wired there.
                 */
                const accountLinkDisabled = !sidePanelEnabled
                /*
                 * `mvpChrome` defaults to whatever
                 * `disableSidePanel` says (backward-compat with
                 * the MVP Assurity close-date post-write success
                 * + click-a-row reveal bubbles, which both want
                 * the cleaner chrome AND the side panel
                 * disabled).  Callers that want one without the
                 * other — e.g. the GA Top 5 Leads → channel
                 * Omega Opportunity card, which wants the cleaner
                 * chrome but keeps the side-panel click-through —
                 * pass `mvpChrome` explicitly to opt in
                 * independently.  Comparing to `undefined` so
                 * an explicit `mvpChrome: false` correctly
                 * suppresses the chrome even when
                 * `disableSidePanel` is true.
                 */
                const mvpChrome =
                  message.opportunityCard?.mvpChrome !== undefined
                    ? message.opportunityCard.mvpChrome
                    : Boolean(message.opportunityCard?.disableSidePanel)
                return (
                  <SalesforceOpportunityUnfurlCard
                    opportunity={opp}
                    layout="adaptive"
                    stackedFields
                    disableAccountLink={accountLinkDisabled}
                    mvpChrome={mvpChrome}
                    /*
                     * Force the `HeaderMoreMenu` kebab on the chat
                     * Omega Opportunity unfurl even though it
                     * adopts the MVP chrome — the close-plan card
                     * directly below carries the kebab and the
                     * design wants the two adjacent cards to share
                     * that affordance.  MVP success / locked
                     * surfaces elsewhere keep the original
                     * `mvpChrome`-only suppression because they
                     * don't pass this flag.
                     */
                    forceHeaderMoreMenu
                    attributionUpdatedAt={attribution}
                    onOpenDetail={
                      sidePanelEnabled
                        ? () => onOpenOpportunityDetail!(opp)
                        : undefined
                    }
                    /*
                     * Account-name click-through.  Only wired when
                     * the side panel is enabled for this card
                     * (mirrors `onOpenDetail`'s gating).  Routes to
                     * the parent's `openOmegaAccountDetail`, which
                     * opens the right-rail `Account` panel on its
                     * Details tab — the seller stays inside Teams
                     * instead of bouncing out to Salesforce.com.
                     * MVP surfaces with `disableSidePanel`
                     * suppress the click-through automatically
                     * because `accountLinkDisabled` falls back to
                     * plain-text rendering there.
                     */
                    onOpenAccount={
                      sidePanelEnabled && onOpenOmegaAccountDetail
                        ? onOpenOmegaAccountDetail
                        : undefined
                    }
                    /*
                     * Inline-edit scope (Jun 22 design call) — when
                     * the host channel is in the inline-edit scope
                     * (every variant except `productdesign + mvp`),
                     * the chat-side card becomes the edit surface
                     * itself.  `sidePanelEnabled` is already
                     * suppressed for this scope above, so the
                     * combination here is "no whole-card click +
                     * per-field click-to-edit".  `onLiveEdit`
                     * forwards every commit to the channel-level
                     * `opportunityOverrides` map so sibling
                     * surfaces (side panel, pinned tabs) re-render
                     * with the new values immediately.
                     */
                    inlineEditable={inlineEditScope.inlineEditable}
                    onLiveEdit={
                      inlineEditScope.onLiveEdit
                        ? (patch) =>
                            inlineEditScope.onLiveEdit!(opp.id, patch)
                        : undefined
                    }
                  />
                )
              })()}
            </div>
          </>
        ) : message.accountPlanCard ? (
          <>
            <h4 className="text-[14px] font-semibold leading-5 text-teams-text-primary">
              {message.accountPlanCard.heading}
            </h4>
            <p className="mt-1 text-[13px] leading-[18px] text-teams-text-primary">
              {message.body}
            </p>
            <div className="mt-3 min-w-0 border-t border-teams-border-subtle pt-3">
              {/*
                Click-target routing for the embedded close-plan
                card:
                  - GA close-plan flow (the
                    `opensOpportunityClosePlan` flag) routes the
                    click to `onOpenOpportunityClosePlan` so the
                    right-rail opens the Opportunity detail panel
                    with its `'closePlan'` tab pre-selected — the
                    GA narrative centers on the Opportunity record
                    so its close strategy belongs there.
                  - Every other close-plan card (e.g. the existing
                    MVP flow that surfaces Omega's parent Account
                    Plan) falls back to the legacy
                    `onOpenAccountPlanDetail` path which opens the
                    Account panel on the Account Plan tab.
              */}
              <SalesforceAccountPlanUnfurlCard
                plan={OMEGA_ACCOUNT_PLAN}
                layout="stacked"
                attributionUpdatedAt={message.postedAt}
                /*
                 * Chat-side close-plan card reads as
                 * `Opportunity Close Plan` (single noun phrase, no
                 * bullet) so the subtitle self-identifies as the
                 * Opportunity's close-plan artifact and stays in
                 * sync with the `accountPlanCard.heading` set on
                 * the bubble itself.  Bullet was dropped per
                 * Jun 12 feedback that the duplicated bullet (one
                 * from the subtitle, one from the new "• Last
                 * Updated …" chip) read as visual noise.
                 */
                recordTypeLabel={`Opportunity ${OMEGA_PLAN_RECORD_TYPE_LABEL}`}
                iconUrl={opportunityIconUrl}
                /*
                  Chat-side close-plan bubble drops the
                  status-emphasis pill ("IN PROGRESS") — the
                  surrounding Agentforce bubble already names the
                  artifact ("Close Plan"), so the pill reads as
                  redundant chrome in this context.  Other
                  surfaces (right-rail panel, pinned channel tab)
                  keep the pill via the default.
                */
                hideStatusPill
                onOpenDetail={
                  message.accountPlanCard.opensOpportunityClosePlan && onOpenOpportunityClosePlan
                    ? onOpenOpportunityClosePlan
                    : onOpenAccountPlanDetail
                      ? () => onOpenAccountPlanDetail(OMEGA_ACCOUNT_PLAN, message.postedAt)
                      : undefined
                }
              />
            </div>
          </>
        ) : message.opportunitiesListCard ? (
          <>
            <h4 className="text-[14px] font-semibold leading-5 text-teams-text-primary">
              {message.opportunitiesListCard.heading}
            </h4>
            <p className="mt-1 text-[13px] leading-[18px] text-teams-text-primary">
              {message.bodyNode ?? message.body}
            </p>
            <div className="mt-3 min-w-0 border-t border-teams-border-subtle pt-3">
              {/*
                Row clicks (Name column) call the parent-supplied
                reveal handler, which appends a follow-up Agentforce
                bubble carrying the clicked record's adaptive card —
                replacing the GA right-rail side-panel pattern with a
                chat-native "render in a separate message below"
                reveal.  The column-header chrome is simplified via
                `compactHeader` to match the Teams record-listview
                reference for the MVP Agentforce-chat flows.
              */}
              <AgentforceOpportunitiesListCard
                opportunities={message.opportunitiesListCard.opportunities}
                attributionUpdatedAt={
                  message.opportunitiesListCard.attributionUpdatedAt ?? message.postedAt
                }
                onSelectOpportunity={onSelectListOpportunity}
                compactHeader
              />
            </div>
          </>
        ) : message.pendingUpdateCard ? (
          <>
            <p className="text-[13px] leading-[18px] text-teams-text-primary">
              {message.bodyNode ?? message.body}
            </p>
            <div className="mt-3 min-w-0">
              {/*
                Cancel / Confirm Update CTAs hand off to the
                parent stage which (a) swaps the bubble for a
                typing indicator → post-write success message
                (Confirm) or (b) replaces it with a brief "no
                changes made" acknowledgement (Cancel).
              */}
              <SalesforcePendingUpdateCard
                recordName={message.pendingUpdateCard.recordName}
                recordType={message.pendingUpdateCard.recordType}
                iconUrl={message.pendingUpdateCard.iconUrl}
                fields={message.pendingUpdateCard.fields}
                onConfirm={() => onConfirmPendingUpdate?.(message.id)}
                onCancel={() => onCancelPendingUpdate?.(message.id)}
              />
            </div>
          </>
        ) : message.agentforceNextStepCard ? (
          <AgentforceNextStepBubble
            heading={message.agentforceNextStepCard.heading}
            body={message.body}
            bodyNode={message.bodyNode}
            record={message.agentforceNextStepCard.record}
            cta={message.agentforceNextStepCard.cta}
          />
        ) : message.acmeRenewalAccountCard ? (
          <>
            {/*
              Bubble layout mirrors the agentforceEmailDraftCard
              branch immediately below — `message.body` renders as
              a single standalone `<p>` with `whitespace-pre-line`
              so the Jun 25 two-paragraph copy (renewal context
              line + email-draft question on its own line, joined
              by `\n\n` in the seed) collapses to a single
              paragraph break.  No surrounding notification
              chrome (no gray header / white wrapper / attribution
              footer) — the unfurl is the entire payload on this
              surface.
            */}
            {message.body ? (
              <p className="whitespace-pre-line text-[13px] leading-[18px] text-teams-text-primary">
                {message.body}
              </p>
            ) : null}
            <AcmeRenewalAccountCard
              account={message.acmeRenewalAccountCard.account}
              quickActions={message.acmeRenewalAccountCard.quickActions}
              onDraftEmail={onDraftAcmeRenewalEmail}
              emailDrafted={acmeRenewalEmailDrafted}
            />
          </>
        ) : message.agentforceEmailDraftCard ? (
          <>
            {message.body ? (
              <p className="text-[13px] leading-[18px] text-teams-text-primary">
                {message.body}
              </p>
            ) : null}
            <div className="mt-3 min-w-0">
              <AgentforceEmailDraftCard
                initialTo={message.agentforceEmailDraftCard.to}
                initialCc={message.agentforceEmailDraftCard.cc}
                initialSubject={message.agentforceEmailDraftCard.subject}
                initialBody={message.agentforceEmailDraftCard.body}
                accountName={message.agentforceEmailDraftCard.account.name}
              />
            </div>
          </>
        ) : (
          <p className="text-[13px] leading-[18px] text-teams-text-primary">
            {message.bodyNode
              ? message.bodyNode
              : message.highlightMentions && message.body
                ? renderWithMentions(message.body)
                : message.body}
          </p>
        )}
      </div>
    </div>
  )

  /*
   * When the inline "Simulate Time Lapse" pill is eligible (the
   * close-plan card is being rendered AND the flow hasn't fired
   * yet), stack the bubble + button vertically.  The button row
   * spans the FULL message column width (not the bubble's
   * `bubbleMaxWidthClass`), so `justify-end` lands the pill on
   * the far right edge of the chat content area rather than
   * directly under the bubble's right corner.  Earlier draft
   * tied the button to the bubble's max-width which clamped it
   * tight against the bubble; the wider anchor here reads as a
   * standalone "next action" pinned to the column gutter.
   */
  if (showSimulateTimeLapse) {
    return (
      <div className="flex min-w-0 flex-col items-stretch gap-2">
        {bubble}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onSimulateTimeLapse}
            aria-label="Simulate Time Lapse"
            className="shrink-0 inline-flex items-center gap-1.5 rounded-full border border-[#c7d2fe] bg-[#eef2ff] px-4 py-2 text-xs font-semibold text-[#4338ca] hover:bg-[#e0e7ff]"
          >
            <svg viewBox="0 0 16 16" className="size-3.5" fill="none" aria-hidden>
              <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.4" />
              <path d="M8 4.5V8l2.2 1.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
            <span>Simulate Time Lapse</span>
          </button>
        </div>
      </div>
    )
  }

  if (showPrefillRetro) {
    /*
     * Same column-wide right-anchored pill chrome the Simulate Time
     * Lapse affordance uses — keeps the post-close-plan and post-
     * retro pills feeling like one continuous flow. Clicking the
     * pill fires the parent's typewriter pre-fill, which seeds the
     * retro list's textareas with succinct copy and surfaces the
     * inline Confirm Updates / Cancel footer for the seller to sign
     * off on.
     */
    return (
      <div className="flex min-w-0 flex-col items-stretch gap-2">
        {bubble}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onPrefillRetro}
            aria-label="Pre-fill Retro"
            className="shrink-0 inline-flex items-center gap-1.5 rounded-full border border-[#c7d2fe] bg-[#eef2ff] px-4 py-2 text-xs font-semibold text-[#4338ca] hover:bg-[#e0e7ff]"
          >
            <svg viewBox="0 0 16 16" className="size-3.5" fill="none" aria-hidden>
              {/* Quill / "auto-write" icon — mirrors the time-lapse
                  clock glyph in weight + stroke style so the two
                  pills read as siblings. */}
              <path
                d="M11.5 2.5l2 2L6 12H4v-2L11.5 2.5z"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinejoin="round"
                fill="none"
              />
              <path d="M3 14h10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
            <span>Pre-fill Retro</span>
          </button>
        </div>
      </div>
    )
  }

  return bubble
}

/**
 * Splits `body` on the `@agentforce` token and re-emits the string
 * with the token wrapped in a brand-color span. Used by the user's
 * scripted "@agentforce, what was discussed…" prompt so the mention
 * reads as a Teams @-mention (purple-tinted, weight 600).
 */
function renderWithMentions(body: string): ReactNode {
  const parts = body.split(/(@agentforce)/gi)
  return parts.map((part, idx) =>
    /^@agentforce$/i.test(part) ? (
      <span key={idx} className="font-semibold text-teams-brand">
        {part}
      </span>
    ) : (
      <span key={idx}>{part}</span>
    ),
  )
}

/**
 * Three-dot typing indicator pill — same chrome as a peer message
 * bubble but with a row of bouncing dots. Mirrors the
 * `AgentforceStage.TypingBubble` so the simulated typing reads
 * consistently across the Agentforce tab and the Omega channel.
 *
 * Kept as the fallback for every non-opted-in variant on this
 * channel (`mvpdesign` / `accenture` / `demo`) — see
 * {@link isAgentforceThinkingRow} for the swap that upgrades
 * Salesforce-authored typing rows to the shimmering
 * {@link AgentforceThinkingBubble} on `pilot` + `gadesign` +
 * `productdesign` (see row 62 in VARIANT_DIVERGENCES.md).
 */
function TypingBubble() {
  return (
    <div
      className="inline-flex items-center gap-1 self-start rounded-lg rounded-bl-sm bg-teams-surface px-4 py-3 shadow-[0_1px_2px_rgb(0_0_0/0.06)]"
      role="status"
      aria-label="Agentforce is typing"
    >
      <span className="size-1.5 animate-bounce rounded-full bg-[#9b9b9b] [animation-delay:-0.3s]" />
      <span className="size-1.5 animate-bounce rounded-full bg-[#9b9b9b] [animation-delay:-0.15s]" />
      <span className="size-1.5 animate-bounce rounded-full bg-[#9b9b9b]" />
    </div>
  )
}

/**
 * Local wrapper around {@link shouldRenderAgentforceThinking} —
 * the surface-specific predicate that decides whether the
 * `AgentforceThinkingBubble` should replace the neutral three-dot
 * {@link TypingBubble} on a given row.
 *
 * Called from both {@link ChannelPostRow} (to keep the
 * `MessageMeta` header + `mt-5` avatar on typing rows so the row
 * reads like a resting Agentforce message rather than a bare
 * typing pill) and {@link MessageBubble} (to swap the three-dot
 * pill for the shimmering label + sparkles).  Kept as a shared
 * predicate so the two branches can't drift out of sync.
 *
 * Delegates to the shared module for the variant + typing check
 * (opt-in variants = `pilot` + `gadesign` + `productdesign` as of
 * row 62 — see `AGENTFORCE_THINKING_VARIANTS` in
 * `./agentforceThinking` for the current membership); the only
 * surface-specific bit here is the `author.kind === 'sf'`
 * literal (this channel uses `'sf'` for Agentforce authorship —
 * `CopilotStage` uses `'copilot'`, `AgentforceStage` uses
 * `'agent'`, and `SalesforceAppAgentforceChatPanel` uses `'sf'`
 * too).
 */
function isAgentforceThinkingRow(message: ChannelMessage): boolean {
  return shouldRenderAgentforceThinking(
    Boolean(message.typing),
    message.author.kind === 'sf',
  )
}

function DateDivider({ label }: { label: string }) {
  return (
    <div role="separator" aria-label={label} className="flex items-center gap-3 py-1">
      <span className="h-px flex-1 bg-teams-border-subtle" aria-hidden />
      <span className="rounded-full border border-teams-border-subtle bg-white px-2.5 py-0.5 text-[11px] font-medium leading-4 text-teams-text-secondary">
        {label}
      </span>
      <span className="h-px flex-1 bg-teams-border-subtle" aria-hidden />
    </div>
  )
}

function MessageAvatar({
  author,
  topClass = 'mt-5',
}: {
  author: ChannelMessageAuthor
  /**
   * Top-margin class applied to the avatar so it lines up with the
   * top of the message bubble. Defaults to `mt-5` (20px) — the
   * height of the `MessageMeta` row (text-[13px] + leading-4 +
   * mb-1) — so when sender name + timestamp sit above the bubble,
   * the avatar's top edge aligns with the bubble's top edge.
   * Callers pass `mt-1` for typing rows (no meta line) so the
   * avatar tracks the typing indicator instead.
   */
  topClass?: string
}) {
  if (author.kind === 'sf') {
    return (
      <img
        src={sfConnectorAppIcon}
        alt=""
        aria-hidden
        draggable={false}
        className={`${topClass} size-9 shrink-0 select-none rounded-full object-contain`}
      />
    )
  }
  if (author.kind === 'me') return null
  return (
    <div
      className={`${topClass} flex size-9 shrink-0 items-center justify-center rounded-full ${author.tintClass} text-[12px] font-semibold leading-4`}
      aria-hidden
    >
      {author.initials}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Shared tab — placeholder Teams-style Files / Shared empty state            */
/* -------------------------------------------------------------------------- */

/**
 * Body for the new "Shared" channel tab inserted between Posts
 * and the Salesforce-themed tabs.  Mirrors Microsoft Teams's
 * canonical Files / Shared surface — channel-scoped document
 * landing area with an empty-state hero — but stays purely
 * decorative in the prototype: no real share targets are wired,
 * no upload / link / picker affordances actually persist
 * anything.  Keeping the surface present (rather than no-op'ing
 * the tab to a blank panel) gives the demo a believable
 * Teams-native "Shared" affordance to gesture at when narrating
 * how the channel fits the rest of the Teams chrome.
 */
function SharedTab() {
  return (
    <section
      aria-label="Shared files for this channel"
      className="flex flex-col gap-4 py-2"
    >
      <div>
        <h2 className="text-[16px] font-semibold leading-5 text-teams-text-primary">
          Shared
        </h2>
        <p className="mt-1 text-[12px] leading-[18px] text-teams-text-secondary">
          Files, links, and recordings shared in this channel show up here.
        </p>
      </div>
      <div className="flex flex-col items-center gap-2 rounded-md border border-dashed border-teams-border-subtle bg-[#fafafa] px-6 py-12 text-center">
        <p className="text-[14px] font-semibold leading-5 text-teams-text-primary">
          Nothing shared yet
        </p>
        <p className="max-w-[360px] text-[12px] leading-[18px] text-teams-text-secondary">
          Drop a file in the composer or paste a link to start a shared library for the channel.
        </p>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* Opportunity View tab — surface the embedded Salesforce record card        */
/* -------------------------------------------------------------------------- */

function OpportunityViewTab() {
  return (
    <section aria-label="Opportunity View" className="flex flex-col gap-4 py-2">
      <div>
        <h2 className="text-[16px] font-semibold leading-5 text-teams-text-primary">
          Opportunity View
        </h2>
        <p className="mt-1 text-[12px] leading-[18px] text-teams-text-secondary">
          Pinned Salesforce record for this channel. Updates in Salesforce flow back to this view.
        </p>
      </div>
      <SalesforceOpportunityUnfurlCard
        opportunity={OMEGA_OPPORTUNITY}
        layout="adaptive"
        forceExpanded
      />
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* Custom Opportunity tab — added via the `+` "Add a tab" affordance          */
/* -------------------------------------------------------------------------- */

/**
 * Body for the user-added "Omega, Inc — Upgrade" Opportunity tab.
 * Committed when the user picks the Omega Opportunity hero card
 * from the {@link AddTabModal}'s "Built for your org" section.
 *
 * Renders the channel's in-flight `effectiveOpportunity`
 * (overrides + time-lapse state applied) as a full record canvas
 * that visually mirrors the right-rail
 * `SalesforceOpportunityDetailPanel` — same tab set, same body
 * components, same stage-driven conditional rendering — so the
 * pinned tab effectively reads as an "expanded side panel"
 * inlined in the channel chrome.
 *
 *   - Record details  (always)        → `RecordDetailsCard` wrapping
 *                                       `SalesforceOpportunityDetailBody`
 *   - Close Plan (when                → `ClosePlanSection` (compact
 *     `closePlanPresented`)             card by default, expands to
 *                                       the full
 *                                       `SalesforceAccountPlanUnfurlCard`
 *                                       layout="full" `opportunityFocused`
 *                                       body)
 *   - Retro     (closed-won)         → `RetroSection`
 *
 * Each section ships from `SalesforceOpportunityDetailPanel` so the
 * panel + pinned-tab surfaces share one implementation.  No
 * sub-tabs — the surface is a single continuous scroll, identical
 * pattern to the right-rail panel.  Sticky chrome on top
 * (record header + kebab) and bottom (Salesforce attribution
 * footer) is kept since this surface is a full-bleed channel tab,
 * not a 420px side panel.
 */
function CustomOpportunityTab({
  opportunity,
  isClosedWon,
  closePlanPresented,
  initialFocusSection,
}: {
  opportunity: SalesforceOpportunityCard
  isClosedWon: boolean
  closePlanPresented: boolean
  /**
   * Chat-card → pinned-tab routing cue.  When set, the pinned tab
   * scrolls the matching section into view on mount — same
   * mechanism the right-rail panel uses, so a single routing
   * decision in the parent surfaces either way the user opened
   * the deal.
   */
  initialFocusSection?: OpportunitySection
}) {
  const typography = useTeamsTypography()
  const showRetro =
    isClosedWon && Boolean(opportunity.retroItems && opportunity.retroItems.length > 0)
  const showClosePlanSection = closePlanPresented
  /*
   * Header chrome stays anchored to the Opportunity record now
   * that there are no sub-tabs to switch the kebab target.  The
   * kebab always points to the Opportunity URL; the embedded
   * Close Plan section carries its own deep-links inside the
   * expanded plan body if the seller needs to jump to the plan.
   * Same simplification for the attribution footer stamp.
   */
  const headerIconUrl = opportunityIconUrl
  const headerRecordTypeLabel = 'Opportunity'
  const headerRecordUrl = opportunity.url
  const footerUpdatedAt = 'Today, 9:05 AM'
  const footerRecordTypeLabel = 'Opportunity'
  /*
   * Section refs + focus hook — wired identically to the right-rail
   * panel so a single `initialFocusSection` prop scrolls either
   * surface to the matching section on mount.
   */
  const closePlanRef = useRef<HTMLElement | null>(null)
  const retroRef = useRef<HTMLElement | null>(null)
  useFocusOpportunitySection(closePlanRef, initialFocusSection, 'closePlan')
  useFocusOpportunitySection(retroRef, initialFocusSection, 'retro')
  return (
    <section
      aria-label={`${opportunity.name} Opportunity`}
      /*
        Section spans the full scroller width so both the sticky
        record-header band (top) and the sticky Salesforce-
        attribution footer band (bottom) render as full-bleed
        chrome.  `min-h-full` keeps the section at least as tall
        as the scroller's visible viewport so the sticky bottom
        band stays pinned even when the active sub-tab's body
        content is shorter than the viewport.
      */
      className="flex min-h-full flex-col"
    >
      {/*
        Sticky record header band — pinned to the top of the
        channel scroller so the record-card chrome (icon + name +
        record type + kebab) stays visible while the body content
        scrolls beneath.  Full-bleed background mask so scrolling
        cards slide cleanly under the band; subtle drop-shadow
        gives a visual cue that there's more content scrolled
        above.  Inner column centers on max-w-[920px] to match
        the body.
      */}
      <div className="sticky top-0 z-10 border-b border-teams-border-subtle bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
        <div className="mx-auto flex w-full max-w-[920px] flex-col gap-4 px-6 pt-6 pb-3">
          <header className="flex items-center gap-3">
            <img
              src={headerIconUrl}
              alt=""
              aria-hidden
              className="size-9 shrink-0 select-none"
              draggable={false}
            />
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-center gap-2">
                <h2 className={`min-w-0 truncate text-teams-text-primary ${typography.cardTitle}`}>
                  {opportunity.name}
                </h2>
              </div>
              <p className="truncate text-[13px] font-normal leading-4 text-teams-text-secondary">
                {headerRecordTypeLabel}
              </p>
            </div>
            <HeaderMoreMenu
              name={opportunity.name}
              url={headerRecordUrl}
              cloneSource={{
                recordTypeLabel: headerRecordTypeLabel,
                iconUrl: headerIconUrl,
              }}
            />
          </header>
          {/*
            The legacy "Pinned Salesforce Opportunity for this
            channel…" lede has moved to a Fluent tooltip on the
            channel tab button itself — see `ChannelTabBtn`'s
            `tooltip` prop and the `customTabs` payload in the
            parent OmegaChannelStage.  This reclaims the
            vertical real estate the lede was eating in the
            sticky header band.
          */}
        </div>
      </div>
      {/*
        Scrolling body column — stacks the same Record details /
        Close Plan / Retro sections the right-rail panel uses,
        just rendered full-width at max-w-[920px] instead of the
        narrow 420px side panel.  The compact-default + "See plan
        details" toggle on `ClosePlanSection` keeps this surface
        scannable even with all sections present; sellers who
        want the full close plan one click away can expand the
        section in place.  `space-y-4` matches the panel's
        between-section rhythm so both surfaces look like one
        design system.

        `scroll-mt-*` on each section (set inside the section
        components themselves) compensates for the sticky header
        band above so `useFocusOpportunitySection`'s
        `scrollIntoView` lands the requested section flush below
        the header.  The 100px offset chosen via testing matches
        the rendered header height (~72px) + a small breathing
        gap.
      */}
      <div className="mx-auto flex w-full max-w-[920px] flex-col gap-4 px-6 py-4 [&_section]:scroll-mt-[100px]">
        <section className="space-y-2" aria-label="Record details">
          <h3 className="text-[13px] font-semibold leading-4 text-teams-text-primary">
            Record details
          </h3>
          <RecordDetailsCard
            iconUrl={opportunityIconUrl}
            name={opportunity.name}
            recordTypeLabel="Opportunity"
            url={opportunity.url}
            hideHeader
            hideFooter
          >
            <SalesforceOpportunityDetailBody opportunity={opportunity} />
          </RecordDetailsCard>
        </section>
        {/*
          Recent activity + Opportunity team mirror the right-rail
          panel's section rhythm so the pinned-tab view stays
          consistent with the side-panel surface — same seeded
          payload (re-exported from `SalesforceOpportunityDetailPanel`)
          so a single edit updates both.
        */}
        <RecentActivitySection items={OPPORTUNITY_RECENT_ACTIVITY} />
        <OpportunityTeamSection members={OPPORTUNITY_TEAM} />
        {showClosePlanSection ? (
          <ClosePlanSection
            plan={OMEGA_ACCOUNT_PLAN}
            iconUrl={opportunityIconUrl}
            recordTypeLabel={OMEGA_PLAN_RECORD_TYPE_LABEL}
            sectionRef={closePlanRef}
            /*
              Auto-expand the Close Plan body on first paint
              when the pinned-tab is opened from the channel
              close-plan chat card.  Mirrors the side-panel
              behaviour so both surfaces land on the same beat.
            */
            defaultExpanded={initialFocusSection === 'closePlan'}
          />
        ) : null}
        {showRetro ? (
          <RetroSection items={opportunity.retroItems!} sectionRef={retroRef} />
        ) : null}
        <RelatedListsSection items={OPPORTUNITY_RELATED_LISTS} />
      </div>
      {/*
        Full-width sticky Salesforce attribution footer — pinned
        to the bottom of the channel scroller as a band that
        spans the entire content-area width (matching the band
        treatment used elsewhere in Teams chrome).  The outer
        wrapper carries the band background / border-top /
        drop-shadow; the inner div centers the actual footer
        text rows so the readable content lines up with the
        article boundaries above.

        Inner padding strategy: the column wrapper above uses
        `mx-auto max-w-[920px] px-6` which gives the article a
        872px-wide max plus a 24px column gutter on each side.
        To keep the footer text aligned with the article edges
        (and not the wider 920px / 888px combos the embedded
        footer was producing) we drop `embedded` so the footer's
        natural `px-6` matches the column gutter exactly — the
        result is text bounds that coincide with the article
        left / right edges.
      */}
      <div className="sticky bottom-0 z-10 mt-auto border-t border-teams-border-subtle bg-[#fafafa] shadow-[0_-1px_2px_rgb(0_0_0/0.04)]">
        <div className="mx-auto w-full max-w-[920px]">
          <RecordCardSalesforceFooter
            recordTypeLabel={footerRecordTypeLabel}
            recordName={opportunity.name}
            updatedAt={footerUpdatedAt}
          />
        </div>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* Custom Account Plan tab — added via the `+` "Add a tab" affordance         */
/* -------------------------------------------------------------------------- */

/**
 * Body for the user-added "Omega · Account Plan" tab. Renders the
 * pinned Opportunity as a four-tab record canvas — Details, Close
 * Plan, optional Retro (only when the deal has reached Closed Won),
 * and Conversations — so the channel-pinned record reads the same
 * way the right-rail Opportunity panel does. Defaults to the Close
 * Plan tab because the pin's primary purpose is to keep the
 * deal-winning strategy in front of the channel.
 *
 * - `Details` re-uses `SalesforceOpportunityUnfurlCard` in its
 *   adaptive / always-expanded form so the field set matches what
 *   the right-rail panel surfaces.
 * - `Close Plan` re-uses `SalesforceAccountPlanUnfurlCard layout="full"`
 *   with `opportunityFocused` enabled so the section titles read in
 *   deal-strategy vocabulary.
 * - `Retro` (closed-won only) re-uses `RetroPromptList` so the
 *   pinned tab and the panel's Retro tab share one source of truth.
 * - `Conversations` keeps a placeholder empty-state section as
 *   the terminal section of the scroll until the prototype wires
 *   real activity in.
 *
 * Sub-tabs were removed in the Jun 18 redesign — the pinned tab
 * now scrolls Record details → Close Plan → (Retro) →
 * Conversations as a single continuous column, matching the
 * `SalesforceOpportunityDetailPanel` rhythm.
 */
function CustomAccountPlanTab({
  opportunity,
  isClosedWon,
  initialFocusSection,
}: {
  opportunity: SalesforceOpportunityCard
  isClosedWon: boolean
  /**
   * Chat-card → pinned-tab routing cue.  When omitted, defaults
   * to `'closePlan'` because this pin's primary intent has
   * always been the deal-winning strategy — the section the
   * user opened the pin to see is the one we scroll to.
   */
  initialFocusSection?: OpportunitySection
}) {
  const showRetro =
    isClosedWon && Boolean(opportunity.retroItems && opportunity.retroItems.length > 0)
  const typography = useTeamsTypography()
  /*
   * Header chrome stays anchored to the Close Plan record now
   * that there are no sub-tabs.  The kebab URL points at the
   * Close Plan record (this pin's primary intent); the embedded
   * Record details section carries the Opportunity URL inline
   * via its own field links if the seller needs to jump back
   * to the deal record.  Sticky attribution footer matches the
   * primary record (Close Plan) for the same reason.
   */
  const headerRecordTypeLabel = OMEGA_PLAN_RECORD_TYPE_LABEL
  const headerRecordUrl = OMEGA_ACCOUNT_PLAN.url
  const footerUpdatedAt = 'Today, 9:13 AM'
  const footerRecordTypeLabel = OMEGA_PLAN_RECORD_TYPE_LABEL
  /*
   * Default scroll target — preserve the prior "land the user on
   * Close Plan" intent the legacy tab strip enforced via
   * `useState('closePlan')`.  Caller's `initialFocusSection`
   * (when set) wins so the chat-card → retro routing still
   * works.
   */
  const focusSection: OpportunitySection = initialFocusSection ?? 'closePlan'
  const closePlanRef = useRef<HTMLElement | null>(null)
  const retroRef = useRef<HTMLElement | null>(null)
  useFocusOpportunitySection(closePlanRef, focusSection, 'closePlan')
  useFocusOpportunitySection(retroRef, focusSection, 'retro')
  return (
    <section
      aria-label={OMEGA_PLAN_RECORD_TYPE_LABEL}
      /* Section spans full scroller width — see CustomOpportunityTab. */
      className="flex min-h-full flex-col"
    >
      {/* Sticky record header band — see CustomOpportunityTab. */}
      <div className="sticky top-0 z-10 border-b border-teams-border-subtle bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
        <div className="mx-auto flex w-full max-w-[920px] flex-col gap-4 px-6 pt-6 pb-3">
          <header className="flex items-center gap-3">
            <img
              src={opportunityIconUrl}
              alt=""
              aria-hidden
              className="size-9 shrink-0 select-none"
              draggable={false}
            />
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-center gap-2">
                <h2 className={`min-w-0 truncate text-teams-text-primary ${typography.cardTitle}`}>
                  {opportunity.name}
                </h2>
              </div>
              <p className="truncate text-[13px] font-normal leading-4 text-teams-text-secondary">
                {headerRecordTypeLabel}
              </p>
            </div>
            <HeaderMoreMenu
              name={opportunity.name}
              url={headerRecordUrl}
              cloneSource={{
                recordTypeLabel: headerRecordTypeLabel,
                iconUrl: opportunityIconUrl,
              }}
            />
          </header>
          {/* Lede moved to channel-tab tooltip — see CustomOpportunityTab. */}
        </div>
      </div>
      {/*
        Scrolling body column — Record details → Close Plan →
        (Retro) → Conversations stacked sections.  `space-y-4` +
        `scroll-mt-[100px]` carry the same rhythm the
        `CustomOpportunityTab` body uses.
      */}
      <div className="mx-auto flex w-full max-w-[920px] flex-col gap-4 px-6 py-4 [&_section]:scroll-mt-[100px]">
        <section className="space-y-2" aria-label="Record details">
          <h3 className="text-[13px] font-semibold leading-4 text-teams-text-primary">
            Record details
          </h3>
          <RecordDetailsCard
            iconUrl={opportunityIconUrl}
            name={opportunity.name}
            recordTypeLabel="Opportunity"
            url={opportunity.url}
            hideHeader
            hideFooter
          >
            <SalesforceOpportunityDetailBody opportunity={opportunity} />
          </RecordDetailsCard>
        </section>
        {/*
          Same Recent activity + Opportunity team sections the
          side panel + `CustomOpportunityTab` render, slotted
          between Record details and the deal-strategy sections
          (Close Plan / Retro).  Keeps the pinned Close-Plan
          tab visually aligned with the rest of the Opportunity
          surface family.
        */}
        <RecentActivitySection items={OPPORTUNITY_RECENT_ACTIVITY} />
        <OpportunityTeamSection members={OPPORTUNITY_TEAM} />
        <ClosePlanSection
          plan={OMEGA_ACCOUNT_PLAN}
          iconUrl={opportunityIconUrl}
          recordTypeLabel={OMEGA_PLAN_RECORD_TYPE_LABEL}
          /*
            This pin's primary intent is the close plan itself;
            land sellers on the expanded plan by default so the
            full strategy is the first substantive thing they
            read once Record details is acknowledged.
          */
          defaultExpanded
          sectionRef={closePlanRef}
        />
        {showRetro ? (
          <RetroSection items={opportunity.retroItems!} sectionRef={retroRef} />
        ) : null}
        {/*
          Related lists is the terminal section — same anchor the
          side panel + `CustomOpportunityTab` use, so all three
          Opportunity surfaces end with the same row.  The
          empty-state Conversations placeholder that used to live
          here was retired with the Jun 18 unification pass —
          activity now lives in the seeded `Recent activity`
          section above.
        */}
        <RelatedListsSection items={OPPORTUNITY_RELATED_LISTS} />
      </div>
      {/* Full-width sticky Salesforce attribution footer — see CustomOpportunityTab. */}
      <div className="sticky bottom-0 z-10 mt-auto border-t border-teams-border-subtle bg-[#fafafa] shadow-[0_-1px_2px_rgb(0_0_0/0.04)]">
        <div className="mx-auto w-full max-w-[920px]">
          <RecordCardSalesforceFooter
            recordTypeLabel={footerRecordTypeLabel}
            recordName={opportunity.name}
            updatedAt={footerUpdatedAt}
          />
        </div>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* Agentforce tab — channel-level orchestration snapshot                     */
/* -------------------------------------------------------------------------- */

function AgentforceTab() {
  return (
    <section
      aria-label="Agentforce"
      className="flex min-h-[260px] flex-col items-center justify-center gap-2 rounded-md border border-dashed border-teams-border-subtle bg-[#fafafa] px-6 py-10 text-center"
    >
      <img
        src={sfConnectorAppIcon}
        alt=""
        aria-hidden
        draggable={false}
        className="size-12 select-none rounded object-contain"
      />
      <h2 className="text-[15px] font-semibold leading-5 text-teams-text-primary">
        Agentforce for Salesforce Account
      </h2>
      <p className="max-w-[420px] text-[12px] leading-[18px] text-teams-text-secondary">
        Channel-scoped orchestration agent. Pin prompts, track agent runs, and review the
        engagement-agent history for the Unesis opportunity right inside the channel.
      </p>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* Agentforce call-summary bubble                                             */
/* -------------------------------------------------------------------------- */

/**
 * Structured "most recent call summary" rendered by the GA
 * `@agentforce summarize the most recent call related to this`
 * scripted reply.  Formatted to match the Salesforce-design
 * reference: lead-in line, five bold-labeled sections (Key
 * topics discussed, Customer priorities, Concerns / blockers,
 * Next steps, Overall sentiment), and a closing CTA line
 * inviting the seller to log notes or update the stage.
 *
 * Lives at the file scope (rather than inline inside
 * `runAgentforceSummarizeCallFlow`) so the JSX stays scannable
 * and the body-styling tokens (`text-[13px] leading-[18px]`)
 * stay in lock-step with the rest of the channel's
 * Agentforce bubbles.
 */
function OmegaCallSummary() {
  return (
    <div className="text-[13px] leading-[18px] text-teams-text-primary">
      <p>
        Here&rsquo;s a quick summary of the most recent call for the opportunity{' '}
        {/*
          Opportunity reference rendered as plain bold text — the
          chat surface here lacks a target the link could
          meaningfully resolve to, so the bold treatment carries
          the "this is the record" emphasis without promising a
          navigation the prototype can't deliver.
        */}
        <span className="font-semibold">{OMEGA_OPPORTUNITY.name}</span>
        :
      </p>
      <ul className="mt-3 flex flex-col gap-3">
        <li>
          <p className="font-semibold">Key topics discussed:</p>
          <p className="mt-1 pl-3">
            The customer is evaluating an expansion of their current Salesforce
            footprint, specifically looking at adding Marketing Cloud and improving
            their reporting capabilities.
          </p>
        </li>
        <li>
          <p className="font-semibold">Customer priorities:</p>
          <ul className="mt-1 ml-5 flex list-disc flex-col gap-1">
            <li>Better visibility into campaign ROI</li>
            <li>Streamlining lead handoff between marketing and sales</li>
            <li>Reducing manual reporting work for their ops team</li>
          </ul>
        </li>
        <li>
          <p className="font-semibold">Concerns / blockers:</p>
          <ul className="mt-1 ml-5 flex list-disc flex-col gap-1">
            <li>Budget approval is still pending for this quarter</li>
            <li>They want a clearer implementation timeline and expected time-to-value</li>
          </ul>
        </li>
        <li>
          <p className="font-semibold">Next steps:</p>
          <ul className="mt-1 ml-5 flex list-disc flex-col gap-1">
            <li>
              We&rsquo;re scheduled to deliver a tailored demo focused on Marketing
              Cloud use cases next week
            </li>
            <li>Proposal draft to be shared ahead of that session</li>
            <li>Follow-up with their finance stakeholder after demo</li>
          </ul>
        </li>
        <li>
          <p className="font-semibold">Overall sentiment:</p>
          <p className="mt-1 pl-3">
            Positive. They&rsquo;re engaged and see value, but timing depends on budget
            alignment.
          </p>
        </li>
      </ul>
      <p className="mt-3">
        Let me know if you want me to log additional notes or update the opportunity
        stage.
      </p>
    </div>
  )
}
