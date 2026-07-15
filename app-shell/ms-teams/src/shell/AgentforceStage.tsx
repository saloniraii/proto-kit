import { useCallback, useEffect, useRef, useState } from 'react'
import { CheckmarkCircle20Filled } from '@fluentui/react-icons'
import agentforceHero from '../assets/salesforce/agentforce-hero.png'
import opportunityIconUrl from '../assets/salesforce/opportunity.png'
import { SaveToast, type SaveToastState } from './SaveToast'
import sfConnectorAppIcon from '../assets/salesforce/sf-connector-app-icon.png'
import type { SalesforceLeadCard, SalesforceOpportunityCard } from './chatTypes'
import {
  AGENTFORCE_FLOW_LABELS,
  AgentforceThinkingBubble,
  randomAgentforceThinkDelayMs,
  shouldRenderAgentforceThinking,
} from './agentforceThinking'
import { AgentforceLeadsContactedCard } from './AgentforceLeadsContactedCard'
import { AgentforceLeadsListCard } from './AgentforceLeadsListCard'
import { AgentforceOpportunitiesListCard } from './AgentforceOpportunitiesListCard'
import {
  MessageHoverReactions,
  MessageReactionBadge,
  type QuickReactionEmoji,
} from './MessageHoverReactions'
import {
  DEMO_OPEN_OPPORTUNITIES,
  SAMPLE_LEADS,
  type SalesListLead,
  type SalesListOpportunity,
} from './salesforceSalesData'
import { SalesforceLeadDetailPanel } from './SalesforceLeadDetailPanel'
import { SalesforceOpportunityDetailPanel } from './SalesforceOpportunityDetailPanel'
import { SalesforceOpportunityUnfurlCard } from './SalesforceOpportunityUnfurlCard'
import { TeamsComposerBar } from './TeamsComposerBar'
import { applyLeadPatch } from './recordPatchMergers'
/**
 * Agentforce sub-tab stage.
 *
 * Empty conversation state for the orchestration agent embedded
 * inside the Salesforce app, plus a scripted multi-turn demo:
 *
 *   Step 0 (idle)
 *     - Centered hero (avatar + welcome copy + suggested prompts)
 *     - Sticky bottom Teams-style composer
 *
 *   Step 1 (after-leads)  — triggered by clicking "Show my top 5 leads"
 *     - User bubble + typing → Agentforce bubble with the Top 5
 *       Leads adaptive card and an intro line
 *     - Clicking into the composer auto-types
 *       "Assign the new leads to Agentforce engagement agent for
 *        outreach." (cancellable by typing manually)
 *
 *   Step 2 (after-confirm-prompt) — triggered by sending the
 *   "Assign the new leads…" message
 *     - User bubble + typing → Agentforce text reply
 *       ("Of course, the agent can immediately reach out…")
 *     - Clicking into the composer auto-types
 *       "Yes, those look great. Go for it."
 *
 *   Step 3 (done) — triggered by sending the "Yes, those look great…"
 *   message
 *     - User bubble + typing → Agentforce bubble whose body is the
 *       Contacted-leads adaptive card with the
 *       "OK! The prospecting agent has reached out to each lead.
 *        I've updated status to 'Contacted'." preamble
 *
 * Free-form prompts at any step still go through the generic
 * "Working on it…" stub flow so the surface stays interactive.
 */

const TOP_5_LEADS_PROMPT = 'Show my top 5 leads'
const TOP_5_LEADS_REPLY =
  'Here are your top 5 leads. Would you like more information about any of these leads?'

const ASSIGN_PROMPT = 'Assign the new leads to Agentforce engagement agent for outreach.'
const ASSIGN_REPLY =
  'Of course, the agent can immediately reach out to each of them. Before the agent reaches out, do these all look correct?'

const CONFIRM_PROMPT = 'Yes, those look great. Go for it.'
const CONFIRM_REPLY = 'OK! The prospecting agent has reached out to each lead. I\u2019ve updated status to \u201cContacted\u201d.'

const OPEN_OPPORTUNITIES_PROMPT = 'Pull all of my open opportunities'
const OPEN_OPPORTUNITIES_REPLY =
  'Here are all of your open opportunities. Click any row to dive into the record.'

/*
 * "Julie Sweet's Sweet Day" — Scene 3 / Scene 4 prompts.
 * ----------------------------------------------
 * Reworked on Jun 23 (Accenture variant) so the prompts read
 * like something a seller would actually type in mid-flow
 * rather than a copybook help-desk query.  The new cadence:
 *
 *   1. Seller clicks the Agentforce tab → composer arms the
 *      `SUMMARIZE_JANE_PROMPT` typewriter.
 *   2. Seller clicks the composer → typewriter renders the
 *      lower-case "give me a summary..." prompt; seller hits
 *      Enter to send.
 *   3. Agentforce takes a 2-second beat (typing indicator),
 *      then lands the bulleted recap (`SUMMARIZE_JANE_REPLY`).
 *   4. Composer silently arms `CREATE_OPP_JANE_PROMPT` ("Yes,
 *      please draft it.") on the seller's next click — seller
 *      hits Enter, Agentforce ack's with "On it, drafting
 *      opportunity…", then lands the
 *      `opportunity-pending-confirm` card.  (The previous
 *      "Do you want me to create an Opportunity record for
 *      this?" follow-up bubble was removed Jun 25 — Scenes
 *      3 → 4 now chain via the armed typewriter alone.)
 *
 * Reply is a text-only recap — no adaptive card — so the
 * surface matches the narrative beat ("Agentforce summarises
 * the latest call + outlines the deal shape").  Multi-line
 * body uses the same `body` field as the standard text reply
 * path; the agent bubble already respects `\n` for paragraph
 * breaks (`whitespace-pre-line`).
 */
/*
 * Jun 25 — reworded from the old "give me a summary of Jane
 * Smith's latest call and their business needs" cold framing
 * to the meeting-prep framing the seller actually uses in the
 * Accenture demo ("I'm about to meet with Jane…").  Both
 * `SUMMARIZE_JANE_PROMPT` (armed by the Accenture Salesforce
 * → Agentforce tab landing — see `TeamsChrome.handleSalesforce
 * TabChange`) and {@link MEETING_PREP_JANE_PROMPT} (armed by
 * the "3.1 • Meeting prep" Demo Link) collapse onto the same
 * wording on purpose so the seller-side chat bubble reads the
 * same regardless of which entry point fires the autoflow.
 * The `send()` routing still checks both constants explicitly
 * — the OR is redundant once they're identical, but keeps the
 * two entry points discoverable in source.
 */
const SUMMARIZE_JANE_PROMPT =
  "I'm about to meet with Jane Smith from Pinnacle... provide me w a summary on their most recent actions to prep for our meeting here shortly"
/*
 * "Meeting prep" sibling of `SUMMARIZE_JANE_PROMPT` — same
 * Jane Smith recap on the back end (routes through
 * `runSummarizeJaneFlow`), but framed as the seller asking
 * Agentforce to brief them on Pinnacle's recent activity *before*
 * they walk into the meeting.  Drives the Accenture Demo Links
 * "3.1 • Meeting prep" drop-in scene: lands the seller on the
 * Salesforce → Agentforce surface with this prompt auto-typing
 * in the composer.  The agent's recap reply is intentionally
 * the same one Scene 3 ("summarize-jane") delivers so the demo
 * narrative ("Agentforce surfaces the latest Pinnacle context
 * the moment you ask for prep") stays consistent across both
 * entry points.
 */
const MEETING_PREP_JANE_PROMPT =
  "I'm about to meet with Jane Smith from Pinnacle... provide me w a summary on their most recent actions to prep for our meeting here shortly"
/*
 * Recap of the most recent Jane Smith call — framed around
 * "latest call + business needs" (mirrors the prompt wording)
 * rather than the prior "snapshot of Jane Smith" cold-start
 * framing.  Five bullets so the audience reads outcome →
 * needs → ask → deal shape in a single sweep.
 */
const SUMMARIZE_JANE_REPLY = [
  "Here's a recap of your most recent call with Jane Smith on Jun 12.",
  '',
  "• Outcome — Jane confirmed she's the economic buyer for Omega's field-service platform expansion and pulled two architects into the discovery.",
  '• Business needs — reduce custom integration cost for field service, hit a hard cutover deadline tied to fiscal-year close, and de-risk a competing pitch from a niche vendor.',
  '• Open ask — a second-week-of-July working session with our solutions team and a one-pager on Agentforce for Service.',
  '• Opportunity shape — ~$180K New Business in Qualification, close target Oct 31. High-fit deal given Jane is the EB and there\u2019s clear urgency around fiscal-year cutover.',
].join('\n')
/*
 * Jun 25 — `SUMMARIZE_JANE_FOLLOWUP` ("Do you want me to create
 * an Opportunity record for this?") removed.  The recap reply
 * is now a single Agentforce bubble; the create-opp prompt is
 * armed silently by `runSummarizeJaneFlow`'s `onComplete` so
 * the typewriter starts typing `CREATE_OPP_JANE_PROMPT` the
 * moment the seller clicks back into the composer.
 */

/*
 * Scene 4 — armed for the seller's next composer click after
 * the Scene 3 follow-up question lands.  Slightly longer than
 * a bare "yes" so the send-routing matches the exact string
 * (`text === CREATE_OPP_JANE_PROMPT`) without risking a
 * plain "yes" typed elsewhere mis-routing into the create-opp
 * flow.  Reply shape is the `opportunity-pending-confirm`
 * ChatTurn variant rendered by
 * `OpportunityPendingConfirmBubble` — a record-summary card
 * with Save + Cancel actions; Save promotes the synthetic opp
 * to the shared opportunities list AND advances the
 * walkthrough cursor to Scene 5.  Defined as its own variant
 * rather than reusing the existing `opportunities-card`
 * because the visual is a SINGLE record preview with an
 * action footer, not a listview.
 */
const CREATE_OPP_JANE_PROMPT = 'Yes, please draft it.'
/*
 * Single-line ack rendered above the typing indicator that
 * precedes the pending-Opportunity card.  Used as the body of
 * the interim text bubble fired by `runCreateOppJaneFlow`
 * BEFORE the card lands so the audience reads "on it,
 * drafting" as Agentforce committing to the action before the
 * draft itself materialises.  Kept short — the card below
 * carries the substance.
 */
const CREATE_OPP_JANE_ACK = 'On it, drafting opportunity\u2026'
/*
 * Two-line reply rendered above the pending-Opportunity card.
 * Joined with `\n\n` and rendered with `whitespace-pre-line` (see
 * the `OpportunityPendingConfirmBubble` body `<p>`) so the second
 * sentence drops to its own row — telegraphs "review the draft
 * above, then Save to commit" without front-loading the prompt
 * with a wall of text.
 */
const CREATE_OPP_JANE_REPLY = [
  "Got it — here's a draft of Jane's Opportunity record. How does it look?",
  'Save to add it to your Omega, Inc. pipeline.',
].join('\n\n')

/**
 * Synthetic Opportunity record Agentforce drafts on Scene 4 of
 * the "Julie Sweet's Sweet Day" walkthrough.  Materialized when
 * the demoer clicks Confirm on the
 * `opportunity-pending-confirm` bubble: the host promotes this
 * record into the shared `extraNewOpportunities` source so it
 * appears at the top of every Opportunities listview, and the
 * walkthrough cursor auto-advances to Scene 5 (the Lists tab
 * landing).
 *
 * Account / contact references line up with the Jane Smith
 * summary in {@link SUMMARIZE_JANE_REPLY} so the audience reads
 * the two scenes as a continuous thread (Scene 3 establishes
 * Jane / Acme Q4 ERP context → Scene 4 turns it into a deal
 * draft → Scene 5 reviews it inside the listview).  Owner =
 * Julie Sweet (the Accenture variant's avatar persona — see
 * `TeamsChrome.tsx` for the variant-gated swap), so the
 * promoted row passes the My Opportunities scope filter on the
 * Accenture variant where the walkthrough fires.
 *
 * Reuses the standard "$###,###.00" amount formatting so the
 * cross-rendered "Amount" column lines up with the rest of the
 * sample data; the Phase 1a numeric `sortValue` accessor reads
 * it correctly without special-casing.
 */
const PENDING_JANE_OPPORTUNITY_PREVIEW: SalesforceOpportunityCard = {
  id: 'O-JANE-NEW',
  name: 'Omega, Inc. — Field Service Platform Expansion',
  account: 'Omega, Inc.',
  accountUrl: 'https://salesforce.com/account/A-OMEGA',
  stage: 'Qualification',
  amount: '$180,000.00',
  closeDate: 'Oct 31, 2026',
  type: 'New Business',
  probability: '20%',
  forecastCategory: 'Pipeline',
  owner: 'Julie Sweet',
  source: 'Customer Conversation',
  nextStep: 'Schedule working session with solutions team (week of Jul 14).',
  createdAt: 'Jun 19, 2026',
  url: 'https://salesforce.com/opportunity/O-JANE-NEW',
}

/*
 * Standalone "Opportunity Creation" Demo Links flow (Jun 25 —
 * reachable via the GA-lens "Agentforce • Opportunity Creation"
 * row in the Demo Links menu).  Intentionally distinct from the
 * Jane Smith Scene 4 prompt above (`CREATE_OPP_JANE_PROMPT`)
 * because this entry is its own demo beat — no upstream Scene 3
 * recap context — so the prompt must be a *complete* sentence
 * (the agent has nothing else to anchor against) and the
 * resulting opportunity is keyed to a different account so the
 * audience reads "Agentforce can spin up an Opp from a single
 * prompt" rather than "Agentforce is still talking about Jane".
 * Northwind Foods is the GA-lens account of choice — it's
 * already a known channel/account in the prototype
 * (`channel-northwind`) and the emerald brand colour pairs
 * cleanly with the SalesforceOpportunityUnfurlCard chrome.
 *
 * Both the ack and the post-card reply lean on the same
 * `whitespace-pre-line`-safe two-line shape as the Jane flow so
 * the rendering pipeline can be reused as-is.
 */
const CREATE_OPP_FLOW_PROMPT = 'Draft a new opportunity for Northwind Foods.'
const CREATE_OPP_FLOW_ACK = 'On it, drafting opportunity\u2026'
const CREATE_OPP_FLOW_REPLY = [
  "Got it — here's a draft of the Northwind Foods Opportunity. How does it look?",
  'Save to add it to your pipeline.',
].join('\n\n')

/**
 * Synthetic Opportunity record Agentforce drafts when the seller
 * hits the GA-lens "Agentforce • Opportunity Creation" Demo
 * Links entry.  Mirrors the shape of
 * {@link PENDING_JANE_OPPORTUNITY_PREVIEW} but keyed to the
 * Northwind Foods account so the new row is visually + narrative-
 * distinct from the Jane Smith / Acme draft used by Scene 4 of
 * the Accenture walkthrough.  Promoted into the shared
 * `extraNewOpportunities` source on Confirm so the new row shows
 * up at the top of every Opportunities listview (same host
 * plumbing as the Jane flow — no walkthrough cursor advancement
 * here because this entry isn't part of any guided sequence).
 */
const PENDING_OPP_FLOW_PREVIEW: SalesforceOpportunityCard = {
  id: 'O-NW-COLDSTORAGE',
  name: 'Northwind Foods — Cold Storage Expansion',
  account: 'Northwind Foods',
  accountUrl: 'https://salesforce.com/account/A-NORTHWIND',
  stage: 'Qualification',
  amount: '$245,000.00',
  closeDate: 'Nov 30, 2026',
  type: 'New Business',
  probability: '20%',
  forecastCategory: 'Pipeline',
  owner: 'Julie Sweet',
  source: 'Inbound — Sales Plays',
  nextStep: 'Schedule discovery call with Northwind ops team.',
  createdAt: 'Jun 25, 2026',
  url: 'https://salesforce.com/opportunity/O-NW-COLDSTORAGE',
}

const SUGGESTIONS: string[] = [
  'Summarize my top priorities',
  TOP_5_LEADS_PROMPT,
  'Analyze my sales performance',
  'Help me schedule a meeting',
]

type DemoStep = 'idle' | 'after-leads' | 'after-confirm-prompt' | 'done'

type ChatTurn =
  | { id: string; author: 'you'; kind: 'text'; body: string; sentAt: number }
  | { id: string; author: 'agent'; kind: 'text'; body: string; sentAt: number }
  | {
      id: string
      author: 'agent'
      kind: 'typing'
      sentAt: number
      /**
       * Agentforce thinking indicator overrides — threads
       * per-typing-turn label sequences into the shared
       * `AgentforceThinkingBubble` (`./agentforceThinking`) so
       * the scripted flow runners can narrate what Agentforce is
       * doing (rather than falling back to the default 10-entry
       * random pool).  Both fields are optional so historical
       * typing turns keep the default randomized behavior
       * without a per-callsite update.  No-op on every non-
       * opted-in variant — the swap gate lives in
       * `shouldRenderAgentforceThinking`
       * (opts-in = `pilot` + `gadesign` + `productdesign`).
       */
      thinkingLabels?: readonly string[]
      thinkingSequential?: boolean
    }
  | {
      id: string
      author: 'agent'
      kind: 'leads-card'
      body?: string
      leads: SalesListLead[]
      sentAt: number
    }
  | {
      id: string
      author: 'agent'
      kind: 'leads-contacted-card'
      body?: string
      sentAt: number
    }
  | {
      id: string
      author: 'agent'
      kind: 'opportunities-card'
      body?: string
      opportunities: SalesListOpportunity[]
      sentAt: number
    }
  /*
   * "Julie Sweet's Sweet Day" Scene 4 — pending-confirmation
   * record preview.  Agentforce drafted a new Opportunity from
   * the Jane Smith conversation; the bubble renders a single
   * record-summary preview (name / account / stage / amount /
   * close date) with a Confirm + Cancel action footer.  On
   * Confirm the bubble swaps to a `text` follow-up and the host
   * promotes the preview into the shared opportunities list +
   * advances the walkthrough cursor.  See the
   * `OpportunityPendingConfirmBubble` renderer below for the
   * UI; payload carries the full `SalesforceOpportunityCard`
   * so the same data round-trips into the listview without a
   * separate lookup.
   */
  | {
      id: string
      author: 'agent'
      kind: 'opportunity-pending-confirm'
      body?: string
      preview: SalesforceOpportunityCard
      /**
       * Set to true once the user clicks Confirm or Cancel so the
       * renderer can collapse the action footer and visually
       * "lock" the card.  The runner replaces the turn entirely
       * on Confirm to drop in the success-text follow-up, so this
       * flag is mostly belt-and-suspenders for the no-op Cancel
       * path (which simply hides the footer without mutating
       * downstream state).
       */
      resolved?: 'confirmed' | 'cancelled'
      sentAt: number
    }

function newId() {
  return globalThis.crypto?.randomUUID?.() ?? `t-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function formatChatTime(ts: number) {
  return new Date(ts).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

/**
 * Identifies which scripted Agentforce demo flow should be auto-fired
 * the moment the surface mounts (or whenever the value changes from
 * the parent). `null` means "no auto-flow — show the empty hero".
 *
 * Currently three flows are auto-firable:
 *   - `'open-opportunities'` → simulates the user typing "Pull all of
 *     my open opportunities" + pressing Enter; Agentforce replies
 *     with the 25-row Opportunities adaptive card.
 *   - `'top-leads-notify'` → simulates the user typing "Show my top 5
 *     leads", auto-sends, and once Agentforce delivers the Top 5 Leads
 *     reply schedules `onAgentforceFlowComplete` so the AppRail Chat
 *     badge lights up (mirrors the post-thumbs-up state from the
 *     manual GA Top 5 Leads workflow without requiring the demoer to
 *     click through every beat).  Powers the GA Demo Links
 *     "Chat notification • New Opportunity" entry below
 *     "Agentforce • Top 5 Leads".
 *
 * The bare "Top 5 Leads" entry above is intentionally left as a
 * manual suggestion chip so users can compare the empty + suggestion
 * experience side by side with the auto-fired variants from the demo
 * menu.
 */
export type AgentforceAutoFlow =
  | 'open-opportunities'
  | 'top-leads-notify'
  /*
   * "Julie Sweet's Sweet Day" — Accenture-only walkthrough
   * autoflows (Phase 1b + 1c).  Scene 3 / Scene 4 of the
   * cursor, respectively.  Reusing the existing
   * `pendingAutoFlow` plumbing keeps the Jane Smith turns
   * inside the same Agentforce chat surface (no separate
   * stage swap) so the create-opp turn reads as a follow-up
   * in-conversation rather than a fresh thread.
   *
   * Both scenes arm the composer typewriter and wait for the
   * seller to click into the input — no headless delivery.
   * Reverted from the Jun 23 9:27 AM PST headless attempt:
   *
   *   - `summarize-jane`  → Arms SUMMARIZE_JANE_PROMPT for the
   *                          seller's next composer focus; the
   *                          typewriter lays the prompt down,
   *                          seller presses Enter to send.
   *                          `runSummarizeJaneFlow` then
   *                          delivers the two-bubble recap +
   *                          follow-up question, and arms
   *                          CREATE_OPP_JANE_PROMPT for the
   *                          seller's next click so Scene 3 →
   *                          Scene 4 reads as one continuous
   *                          thread without a second
   *                          walkthrough-menu trip.
   *   - `create-opp-jane` → Standalone Scene 4 entry (when the
   *                          seller jumps straight here from
   *                          the walkthrough menu without
   *                          replaying the summary).  Arms
   *                          CREATE_OPP_JANE_PROMPT for the
   *                          next composer focus; seller hits
   *                          Enter to send.  Routes through
   *                          `runCreateOppJaneFlow` which acks
   *                          with "On it, drafting
   *                          opportunity\u2026" then lands the
   *                          record-summary preview + Save /
   *                          Cancel footer
   *                          (`opportunity-pending-confirm`
   *                          ChatTurn variant); Save pushes
   *                          the new opp into the listview +
   *                          auto-advances the walkthrough
   *                          cursor to Scene 5.
   */
  | 'summarize-jane'
  /*
   * Accenture Chat-tab-click sibling of `'summarize-jane'` (Jul 7
   * late-evening — mirrors the seller ask that the Chat tab
   * click should prepopulate the composer immediately AND
   * auto-play the create-opp follow-up once the recap lands,
   * instead of gating each turn on a manual composer click).
   *
   * Differences from the plain `'summarize-jane'` autoflow:
   *   - Immediately plays SUMMARIZE_JANE_PROMPT into the composer
   *     via `playTypewriter` on arrival (no `armedComposerPromptRef`
   *     click-gate), matching the `meeting-prep-jane` /
   *     `open-opportunities` autoflow pattern.
   *   - Sets `autoChainCreateOppRef.current = true` so when the
   *     seller sends the summary prompt and `runSummarizeJaneFlow`
   *     finishes delivering the recap reply, the create-opp
   *     follow-up ALSO auto-plays via `playTypewriter` instead of
   *     arming for a click.  The ref auto-clears after the second
   *     typewriter fires so a subsequent manual re-focus doesn't
   *     replay it.
   *
   * The plain `'summarize-jane'` autoflow variant is preserved
   * for the Julie Sweet walkthrough Scene 3 entry (which
   * intentionally keeps the "click composer → typewriter →
   * Enter" cadence so the audience reads each turn's beat).
   */
  | 'summarize-jane-autoplay'
  | 'create-opp-jane'
  /*
   * Accenture-only "Meeting prep" drop-in (Jun 25) — wired
   * from the Demo Links "3.1 • Meeting prep" entry.  Unlike
   * the Scene 3/4 armed-ref pattern, this autoflow plays the
   * typewriter immediately on landing so the demoer's audience
   * watches the prompt being typed without an extra composer
   * click.  When the seller presses Enter on the typed prompt,
   * `send()` routes the text into `runSummarizeJaneFlow` —
   * same recap reply as Scene 3, just reframed as "I'm about
   * to meet with Jane Smith from Pinnacle — give me prep
   * context" rather than "summarize her latest call".
   */
  | 'meeting-prep-jane'
  /*
   * Standalone "Opportunity Creation" autoflow (Jun 25) — wired
   * from the GA-lens "Agentforce • Opportunity Creation" Demo
   * Links entry.  Plays the typewriter immediately on landing
   * (matching the `open-opportunities` / `meeting-prep-jane`
   * pattern) so the demo audience watches "Draft a new
   * opportunity for Northwind Foods." land in the composer
   * without an extra click.  When the seller presses Enter,
   * `send()` routes the text into `runCreateOppFlow` — same
   * ack → typing-indicator → `opportunity-pending-confirm`
   * card cadence as Scene 4 of the Accenture walkthrough,
   * but the drafted opportunity is keyed to Northwind Foods
   * instead of the Jane Smith / Acme record so this beat
   * reads as its own GA-lens story rather than a continuation
   * of the walkthrough.
   */
  | 'create-opp-flow'

type Props = {
  /**
   * Fires automatically 4 seconds after the agent delivers the
   * ASSIGN_REPLY ("…do these all look correct?"). Used by
   * `TeamsChrome` to badge the Activity + Chat rails and stage
   * the Omega channel hand-off so the seller sees the cross-
   * surface handoff land while still dwelling on the assign
   * step — they can click into Chat at any point from there to
   * land on the new Omega message without walking the optional
   * downstream "Yes, those look great" confirm round-trip.
   * Idempotent — wired to fire at most once per session.
   */
  onAgentforceFlowComplete?: () => void
  /**
   * When set, the stage auto-fires the named demo flow on mount /
   * value-change. The parent should call `onAutoFlowConsumed()` once
   * it's safe to clear the request so subsequent re-renders don't
   * re-trigger.
   */
  pendingAutoFlow?: AgentforceAutoFlow | null
  /** Called after the stage starts the auto-flow so the parent can clear `pendingAutoFlow`. */
  onAutoFlowConsumed?: () => void
  /**
   * Invoked when the user picks `Add Lead` or `Add Opportunity`
   * from one of the Agentforce listview cards' overflow `…` menu.
   * The parent (typically `SalesforceAppStage`) opens the shared
   * `NewRecordModal` with the matching object pre-selected.
   */
  onRequestAddRecord?: (object: 'lead' | 'opportunity') => void
  /**
   * New Opportunities saved via the shared `NewRecordModal`.  The
   * stage prepends these onto every rendered
   * `opportunities-card` so the just-saved record lands at the
   * top of the Pull-open-opportunities listview without needing
   * to re-script the chat turn or mutate the seed dataset.
   */
  extraNewOpportunities?: SalesListOpportunity[]
  /**
   * Mirrors the brief "list view is refreshing" affordance from
   * Salesforce Lightning.  When true, the opportunities listview
   * card renders a translucent overlay + spinner; the parent
   * flips it back to false right before the new row appears.
   */
  isOpportunityListReloading?: boolean
  /**
   * "Julie Sweet's Sweet Day" Scene 4 — fires when the user
   * clicks Confirm on the `opportunity-pending-confirm` bubble.
   * The host promotes the bubble's `preview` into the shared
   * `extraNewOpportunities` source (so the new row appears at
   * the top of every Opportunities listview) and advances the
   * walkthrough cursor to Scene 5 (the Lists tab landing).
   * Optional — when omitted, the bubble's Confirm button still
   * collapses the action footer locally but no downstream
   * state changes, so the surface degrades gracefully outside
   * the walkthrough.  Payload is the synthetic record itself,
   * not the turn — keeps the host from needing to know about
   * `ChatTurn` internals.
   */
  onConfirmPendingOpportunity?: (preview: SalesforceOpportunityCard) => void
}

export function AgentforceStage({
  onAgentforceFlowComplete,
  pendingAutoFlow,
  onAutoFlowConsumed,
  onRequestAddRecord,
  extraNewOpportunities,
  isOpportunityListReloading,
  onConfirmPendingOpportunity,
}: Props = {}) {
  const [draft, setDraft] = useState('')
  const [transcript, setTranscript] = useState<ChatTurn[]>([])
  const [demoStep, setDemoStep] = useState<DemoStep>('idle')
  const [leadDetail, setLeadDetail] = useState<SalesforceLeadCard | null>(null)
  const [opportunityDetail, setOpportunityDetail] =
    useState<SalesforceOpportunityCard | null>(null)
  /**
   * Per-Opportunity edit overrides accumulated by the side-panel
   * "Confirm changes" button. Keyed by Opportunity id; the value is
   * a sparse partial of the underlying card. Both the chat-side
   * listview rows AND the open detail-panel record merge from this
   * map on every render so a saved edit (e.g. Close Date Sep 22 →
   * Oct 5 on the Assurity opportunity) reflects everywhere instantly.
   */
  const [opportunityPatches, setOpportunityPatches] = useState<
    Record<string, Partial<SalesforceOpportunityCard>>
  >({})
  const closeLeadDetail = useCallback(() => setLeadDetail(null), [])
  const closeOpportunityDetail = useCallback(() => setOpportunityDetail(null), [])

  /**
   * Apply any accumulated edit patches to a single listview row.
   * Updates both the top-level row fields the table renders directly
   * (name / accountName / stage / amount / closeDate) AND the
   * nested `panel` payload that opens when the row is clicked, so
   * the panel re-opens with the saved values intact.
   */
  function mergeOpportunityPatch(row: SalesListOpportunity): SalesListOpportunity {
    const patch = opportunityPatches[row.id]
    if (!patch) return row
    return {
      ...row,
      name: patch.name ?? row.name,
      accountName: patch.account ?? row.accountName,
      stage: (patch.stage as SalesListOpportunity['stage']) ?? row.stage,
      amount: patch.amount ?? row.amount,
      closeDate: patch.closeDate ?? row.closeDate,
      panel: { ...row.panel, ...patch },
    }
  }

  /**
   * Persist a "Confirm changes" submission from the Opportunity
   * detail panel. Merges the patch into `opportunityPatches` AND
   * updates the currently-open `opportunityDetail` record so the
   * panel keeps showing the new values after the local edits map
   * resets.
   */
  const handleOpportunityPanelSave = useCallback(
    (id: string, patch: Record<string, string>) => {
      const typedPatch = patch as Partial<SalesforceOpportunityCard>
      setOpportunityPatches((prev) => ({
        ...prev,
        [id]: { ...(prev[id] ?? {}), ...typedPatch },
      }))
      setOpportunityDetail((prev) =>
        prev && prev.id === id ? ({ ...prev, ...typedPatch } as SalesforceOpportunityCard) : prev,
      )
    },
    [],
  )
  /**
   * Map of `turn.id` → applied reaction emoji. Renders a Teams-style
   * persistent reaction badge hanging off the bottom-right corner of
   * the matching bubble. Multi-emoji per message isn't modeled in
   * the demo flow — last reaction wins.
   */
  const [reactionsByTurn, setReactionsByTurn] = useState<Record<string, QuickReactionEmoji>>({})
  /**
   * Latch so the post-flow Activity/Chat hand-off badge only fires
   * once even if the contacted-leads card is delivered more than
   * once (e.g. via a generic-reply re-run during the demo).
   */
  const flowCompleteFiredRef = useRef(false)
  /**
   * Latch keyed by `pendingAutoFlow` value so each auto-flow only
   * fires once per parent-set request. Resets when the parent clears
   * the prop (e.g. `null` → next non-null fires again).
   */
  const consumedAutoFlowRef = useRef<AgentforceAutoFlow | null>(null)
  const taRef = useRef<HTMLTextAreaElement>(null)
  const transcriptEndRef = useRef<HTMLDivElement>(null)
  const pendingTimers = useRef<number[]>([])

  /**
   * Tracks the current demo-step's auto-type session so the
   * typewriter can be cancelled the moment the user starts
   * editing manually.
   *   - `playedSteps` — set of demo steps whose script has already
   *     been auto-typed; prevents replays on re-focus.
   *   - `expectedLength` — length of the draft that the typewriter
   *     last set; if `setDraft` is called with a different length
   *     it must be the user typing, so we cancel the script.
   */
  const playedScriptStepsRef = useRef<Set<DemoStep>>(new Set())
  const expectedTypewriterLengthRef = useRef<number | null>(null)
  /**
   * "Julie Sweet's Sweet Day" Scenes 3 / 4 — primed prompt that
   * the next composer focus (or empty-Enter) should auto-type
   * into the input.  Set by:
   *   - The `summarize-jane` auto-flow branch (arms
   *     SUMMARIZE_JANE_PROMPT on arrival — Scene 3 entry).
   *   - The `create-opp-jane` auto-flow branch (arms
   *     CREATE_OPP_JANE_PROMPT on arrival — Scene 4 standalone
   *     entry).
   *   - Inside `runSummarizeJaneFlow`'s `deliverSummaryReply`
   *     `onComplete` (re-arms CREATE_OPP_JANE_PROMPT once
   *     Agentforce finishes delivering the recap + follow-up
   *     bubbles, so the seller walks Scenes 3 → 4 in one
   *     continuous thread without a second menu trip).
   *
   * Consumed by `maybeStartScriptedTypewriter` (clears the ref
   * before firing the typewriter) so each arming primes a
   * single typewriter run — re-focusing the composer after the
   * prompt has already typed in doesn't replay it.  Takes
   * precedence over the transcript-derived fallback inside
   * `maybeStartScriptedTypewriter` so the walkthrough's primed
   * prompt always wins over the inferred-from-history default
   * (matters for Scene 4 standalone, where the transcript is
   * empty but the seller's primed prompt is the create-opp one,
   * not the summary one).
   */
  const armedComposerPromptRef = useRef<string | null>(null)

  /**
   * Accenture Chat-tab-click auto-chain flag (Jul 7 late-evening) —
   * flipped `true` by the `'summarize-jane-autoplay'` autoflow
   * branch below, consumed inside `runSummarizeJaneFlow`'s
   * `deliverSummaryReply` `onComplete` callback.
   *
   * When set, the create-opp follow-up `CREATE_OPP_JANE_PROMPT`
   * is `playTypewriter`d directly into the composer once the
   * recap reply lands — matches the seller ask that the accenture
   * Chat tab click drive both prompts (recap + create-opp)
   * without any manual composer clicks in between.
   *
   * When unset (walkthrough Scene 3 / manual entry), the
   * previous `armedComposerPromptRef` behavior is preserved:
   * the follow-up is armed for the next composer focus so the
   * seller still owns the click-in cadence.
   *
   * Auto-clears the moment it fires so a re-focus after the
   * auto-play typewriter completes doesn't replay the prompt.
   */
  const autoChainCreateOppRef = useRef(false)

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [transcript])

  useEffect(() => {
    return () => {
      pendingTimers.current.forEach((id) => window.clearTimeout(id))
      pendingTimers.current = []
      expectedTypewriterLengthRef.current = null
    }
  }, [])

  /*
   * Auto-fire scripted demo flow when the parent (TeamsChrome) sets
   * `pendingAutoFlow`. Latched by `consumedAutoFlowRef` so we don't
   * loop on subsequent renders, and we notify the parent via
   * `onAutoFlowConsumed` so it can clear the pending request.
   *
   * Currently routes:
   *   'open-opportunities' → typewrites "Pull all of my open
   *   opportunities" into the empty composer and waits for the user
   *   to hit Send (or Enter). The empty-hero page stays on screen
   *   the entire time so the demo audience watches the prompt being
   *   typed before the transcript view opens; once the user sends,
   *   the existing `send()` routing dispatches `runOpenOpportunitiesFlow`
   *   which delivers the 25-row Opportunities card.
   *
   * StrictMode-safe by design: in React 18 dev StrictMode the
   * cleanup-on-unmount effect below runs an extra mount → cleanup →
   * mount cycle on every component mount, and the cleanup clears
   * `pendingTimers` — including the typewriter's first scheduled
   * setTimeout. To survive that, the "skip if already consumed"
   * check additionally requires the typewriter to still be in flight
   * (`expectedTypewriterLengthRef.current !== null`); if a prior
   * mount queued the typewriter and the StrictMode cleanup killed
   * it, the next mount re-fires it. `onAutoFlowConsumed` only fires
   * on the first consumption so the parent's pending-flow flag
   * doesn't bounce.
   */
  useEffect(() => {
    if (!pendingAutoFlow) {
      consumedAutoFlowRef.current = null
      return
    }
    if (
      consumedAutoFlowRef.current === pendingAutoFlow &&
      expectedTypewriterLengthRef.current !== null
    ) {
      return
    }
    const isFirstConsumption = consumedAutoFlowRef.current !== pendingAutoFlow
    consumedAutoFlowRef.current = pendingAutoFlow
    if (pendingAutoFlow === 'open-opportunities') {
      playTypewriter(OPEN_OPPORTUNITIES_PROMPT)
    } else if (pendingAutoFlow === 'summarize-jane') {
      /*
       * "Julie Sweet's Sweet Day" Scene 3 — ARM the summary
       * prompt and wait for the seller to click into the
       * composer.  No headless delivery (the Jun 23 9:27 AM
       * PST attempt was reverted at 12:51 PM PST per the
       * seller's reworked workflow): the audience watches the
       * full "click composer → typewriter → Enter → typing
       * indicator → recap → follow-up" cadence rather than
       * Agentforce volunteering the recap on arrival.
       *
       * Sequence:
       *   1. Auto-flow arms armedComposerPromptRef =
       *      SUMMARIZE_JANE_PROMPT.
       *   2. Seller clicks composer → typewriter lays down the
       *      prompt; Enter sends.
       *   3. `send()` routes to `runSummarizeJaneFlow` which
       *      appends the User msg + calls `deliverSummaryReply`
       *      (2 s typing indicator → recap → ~700 ms dwell →
       *      typing indicator → follow-up question).
       *   4. `deliverSummaryReply`'s `onComplete` arms
       *      CREATE_OPP_JANE_PROMPT for the next composer
       *      click so Scene 3 → Scene 4 reads as one
       *      continuous thread without a second walkthrough-
       *      menu trip.
       *
       * No `onAgentforceFlowComplete` hand-off here — this
       * scene doesn't badge the AppRail; advancement of the
       * walkthrough cursor on Scene 4's Save click is wired
       * via `OpportunityPendingConfirmBubble`'s save-flow
       * callback.
       */
      armedComposerPromptRef.current = SUMMARIZE_JANE_PROMPT
    } else if (pendingAutoFlow === 'summarize-jane-autoplay') {
      /*
       * Accenture Chat-tab-click auto-play variant (Jul 7 late-
       * evening) — sibling of `'summarize-jane'` above but with
       * NO composer-click gate.  Types SUMMARIZE_JANE_PROMPT
       * straight into the composer on arrival (matching the
       * `open-opportunities` / `meeting-prep-jane` immediate-
       * typewriter pattern) so the demo audience watches the
       * prompt land the moment the Chat tab click reroutes them
       * to the Agentforce chat panel.
       *
       * Sets `autoChainCreateOppRef` so `runSummarizeJaneFlow`'s
       * `deliverSummaryReply` `onComplete` callback ALSO auto-
       * plays the create-opp follow-up rather than arming it for
       * a click — completing the two-prompt auto-chain the
       * seller asked for.  See `runSummarizeJaneFlow` below for
       * the consumer.
       */
      autoChainCreateOppRef.current = true
      playTypewriter(SUMMARIZE_JANE_PROMPT)
    } else if (pendingAutoFlow === 'meeting-prep-jane') {
      /*
       * "3.1 • Meeting prep" Demo Links drop-in — type the
       * meeting-prep prompt straight into the composer on
       * arrival (no composer-click gate, matching the
       * `open-opportunities` autoflow pattern above) so the
       * demo audience watches the typewriter the moment the
       * Agentforce stage mounts.  Seller presses Enter to
       * send; `send()` then routes the text into
       * `runSummarizeJaneFlow` for the same recap +
       * follow-up cadence as Scene 3.
       */
      playTypewriter(MEETING_PREP_JANE_PROMPT)
    } else if (pendingAutoFlow === 'create-opp-flow') {
      /*
       * GA-lens "Agentforce • Opportunity Creation" Demo Links
       * drop-in — typewrites the standalone opportunity-
       * creation prompt straight into the composer on arrival.
       * Same immediate-typewriter pattern as the
       * `meeting-prep-jane` branch above; pressing Enter
       * routes into `runCreateOppFlow` which lands the
       * Northwind Foods pending-Opp card.
       */
      playTypewriter(CREATE_OPP_FLOW_PROMPT)
    } else if (pendingAutoFlow === 'create-opp-jane') {
      /*
       * "Julie Sweet's Sweet Day" Scene 4 — standalone entry
       * (when the seller jumps straight to Scene 4 from the
       * walkthrough menu without replaying the summary).  ARM
       * the create-opp prompt and wait for the seller to click
       * into the composer.  Demoer presses Enter to send it,
       * which fires the pending-Opportunity card via
       * `runCreateOppJaneFlow`.
       */
      armedComposerPromptRef.current = CREATE_OPP_JANE_PROMPT
    } else if (pendingAutoFlow === 'top-leads-notify') {
      /*
       * Auto-type → auto-send → auto-handoff.  Once the typewriter
       * finishes laying down the prompt, queue a short dwell so
       * the audience reads it sitting in the composer, then
       * dispatch `send()` which routes through `runTopLeadsFlow`
       * (transcript turn + 1400ms typing indicator + leads-card
       * replacement).  Once the reply has had a beat to land, fire
       * `onAgentforceFlowComplete` which flips the parent
       * `agentforceFlow` state to 'pending' and lights the AppRail
       * Chat/Activity/Salesforce badges — mirroring the post-👍
       * state from the manual GA Top 5 Leads walk-through without
       * requiring the demoer to click every beat.  Guarded by
       * `flowCompleteFiredRef` so replays don't re-fire the badge.
       */
      const prompt = TOP_5_LEADS_PROMPT
      playTypewriter(prompt, () => {
        const sendTimer = window.setTimeout(() => {
          send(prompt)
          const handoffTimer = window.setTimeout(() => {
            if (flowCompleteFiredRef.current) return
            if (!onAgentforceFlowComplete) return
            flowCompleteFiredRef.current = true
            onAgentforceFlowComplete()
          }, 2200)
          pendingTimers.current.push(handoffTimer)
        }, 450)
        pendingTimers.current.push(sendTimer)
      })
    }
    if (isFirstConsumption) {
      onAutoFlowConsumed?.()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingAutoFlow])

  /* ---------------------- transcript helpers ---------------------- */

  function appendUserText(text: string) {
    setTranscript((prev) => [
      ...prev,
      { id: newId(), author: 'you', kind: 'text', body: text, sentAt: Date.now() },
    ])
  }

  function appendTyping(options?: {
    thinkingLabels?: readonly string[]
    thinkingSequential?: boolean
  }): string {
    const id = newId()
    setTranscript((prev) => [
      ...prev,
      {
        id,
        author: 'agent',
        kind: 'typing',
        sentAt: Date.now(),
        thinkingLabels: options?.thinkingLabels,
        thinkingSequential: options?.thinkingSequential,
      },
    ])
    return id
  }

  function replaceTurn(id: string, next: ChatTurn) {
    setTranscript((prev) => prev.map((t) => (t.id === id ? next : t)))
  }

  /* ---------------------- typewriter ---------------------- */

  function cancelTypewriter() {
    expectedTypewriterLengthRef.current = null
  }

  /**
   * Drives the composer typewriter.  Optional `onComplete` fires once
   * the script finishes typing (i.e. the last character lands and
   * `expectedTypewriterLengthRef` resets).  Used by the
   * `'top-leads-notify'` auto-flow to chain "type → auto-send"
   * without exposing typewriter internals to the caller.  Callbacks
   * do NOT fire if the user interrupts mid-type — `cancelTypewriter`
   * nulls the ref before completion and the tick early-returns.
   */
  function playTypewriter(text: string, onComplete?: () => void) {
    let i = 0
    expectedTypewriterLengthRef.current = 0
    const tick = () => {
      // Aborted (user started typing).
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
   * Wrap the composer's `setDraft` so that any value whose length
   * doesn't match what the typewriter just wrote is treated as a
   * user keystroke and cancels the in-flight script.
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
   * Kick the scripted typewriter for whichever demo step is currently
   * active. Shared between the composer's `onFocus` (clicking into
   * the input box) and `onEmptyEnter` (pressing Enter on the empty
   * composer) so users can trigger the simulated typing either way.
   */
  function maybeStartScriptedTypewriter() {
    // Only auto-fill when the composer is empty so we never blow
    // away whatever the user already typed.
    if (draft.trim() !== '') return
    if (expectedTypewriterLengthRef.current !== null) return

    /*
     * "Julie Sweet's Sweet Day" Scenes 3 / 4 — armed prompt
     * takes precedence over the transcript-derived fallback
     * below.  Consume the ref before firing so a re-focus
     * after the typewriter completes (without a manual send
     * in between) doesn't replay it; the `draft.trim() !== ''`
     * guard above handles the more common "draft still has
     * the typed prompt" case.
     */
    if (armedComposerPromptRef.current) {
      const armed = armedComposerPromptRef.current
      armedComposerPromptRef.current = null
      playTypewriter(armed)
      return
    }

    if (demoStep === 'after-leads' && !playedScriptStepsRef.current.has('after-leads')) {
      playedScriptStepsRef.current.add('after-leads')
      playTypewriter(ASSIGN_PROMPT)
    } else if (
      demoStep === 'after-confirm-prompt' &&
      !playedScriptStepsRef.current.has('after-confirm-prompt')
    ) {
      playedScriptStepsRef.current.add('after-confirm-prompt')
      playTypewriter(CONFIRM_PROMPT)
    }
    /*
     * "Julie Sweet's Sweet Day" Scenes 3 / 4 — NO transcript-
     * derived fallback.  The armed-ref branch above is the
     * SOLE trigger for the Jane summary / create-opp prompts.
     *
     * Removing the old fallback eliminates a duplication race
     * condition: between the seller pressing Enter on the
     * summary prompt and Agentforce finishing the
     * snapshot+follow-up delivery (~3 s), the armed ref is
     * already consumed AND the follow-up bubble hasn't landed
     * yet — so the legacy fallback used to mis-detect "summary
     * not delivered" and re-type SUMMARIZE_JANE_PROMPT if the
     * seller clicked back into the composer.  A second Enter
     * would then run runSummarizeJaneFlow a second time and
     * append a duplicate You/snapshot/follow-up trio to the
     * transcript — exactly the duplication the seller flagged.
     *
     * Trade-off: a seller who navigates to Salesforce >
     * Agentforce manually (outside the walkthrough) can no
     * longer kick off the Jane flow by just clicking the
     * composer; they have to type the prompt themselves or
     * launch the walkthrough.  Acceptable cost — every demo
     * surface that needs Scene 3/4 enters via the walkthrough
     * menu, which arms the ref on land.
     */
  }

  /* ---------------------- send routing ---------------------- */

  function send(message?: string) {
    cancelTypewriter()
    const text = (message ?? draft).trim()
    if (!text) return
    setDraft('')

    if (text === TOP_5_LEADS_PROMPT) {
      runTopLeadsFlow(text)
    } else if (text === ASSIGN_PROMPT) {
      runAssignFlow(text)
    } else if (text === CONFIRM_PROMPT) {
      runConfirmFlow(text)
    } else if (text === OPEN_OPPORTUNITIES_PROMPT) {
      runOpenOpportunitiesFlow(text)
    } else if (text === SUMMARIZE_JANE_PROMPT || text === MEETING_PREP_JANE_PROMPT) {
      /*
       * Both the Scene 3 "summarize-jane" prompt and the
       * "3.1 • Meeting prep" drop-in prompt route into the
       * same recap flow — the demo's intent in both cases is
       * "Agentforce summarizes the latest Pinnacle / Jane
       * Smith context," just with different framings.  The
       * reply (recap bullets + create-opportunity follow-up)
       * stays identical so the audience reads the same
       * Agentforce capability from either entry point.
       */
      runSummarizeJaneFlow(text)
    } else if (text === CREATE_OPP_JANE_PROMPT) {
      runCreateOppJaneFlow(text)
    } else if (text === CREATE_OPP_FLOW_PROMPT) {
      /*
       * GA-lens "Agentforce • Opportunity Creation" — standalone
       * sibling of the Jane Smith Scene 4 flow above.  Same
       * pending-Opp card chrome, different account fixture
       * (Northwind Foods) so this beat reads as its own demo
       * story.
       */
      runCreateOppFlow(text)
    } else {
      runGenericReplyFlow(text)
    }

    requestAnimationFrame(() => taRef.current?.focus())
  }

  function runTopLeadsFlow(text: string) {
    appendUserText(text)
    /*
     * Uses the pipeline-query flow labels — this beat is
     * conceptually the same as "pull all our open opportunities"
     * on the other MVP surfaces (query the pipeline / lead list,
     * rank, present the top N), just anchored to leads instead
     * of opportunities.  Sequential narration reads in order and
     * holds on "Preparing your list…" until the leads card lands.
     */
    const typingId = appendTyping({
      thinkingLabels: AGENTFORCE_FLOW_LABELS.pullOpportunities,
      thinkingSequential: true,
    })
    const timer = window.setTimeout(() => {
      replaceTurn(typingId, {
        id: typingId,
        author: 'agent',
        kind: 'leads-card',
        body: TOP_5_LEADS_REPLY,
        leads: SAMPLE_LEADS.slice(0, 5),
        sentAt: Date.now(),
      })
      setDemoStep('after-leads')
      /*
       * Hand-off badge no longer fires here.  Moved to
       * `runConfirmFlow` (4s after CONFIRM_REPLY) so the AppRail
       * Activity/Chat badges only light up once the seller has
       * actually confirmed "Yes, those look great" and Agentforce
       * has reported back that the prospecting agent has reached
       * out — matches the narrative beat the demo deck wants the
       * audience to land on.
       */
    }, randomAgentforceThinkDelayMs('primary'))
    pendingTimers.current.push(timer)
  }

  function runOpenOpportunitiesFlow(text: string) {
    appendUserText(text)
    const typingId = appendTyping({
      thinkingLabels: AGENTFORCE_FLOW_LABELS.pullOpportunities,
      thinkingSequential: true,
    })
    const timer = window.setTimeout(() => {
      replaceTurn(typingId, {
        id: typingId,
        author: 'agent',
        kind: 'opportunities-card',
        body: OPEN_OPPORTUNITIES_REPLY,
        opportunities: DEMO_OPEN_OPPORTUNITIES,
        sentAt: Date.now(),
      })
    }, randomAgentforceThinkDelayMs('primary'))
    pendingTimers.current.push(timer)
  }

  /*
   * "Julie Sweet's Sweet Day" Scene 3 — text-only summary reply.
   *
   * Delivered as a SINGLE agent bubble (Jun 25 rework — dropped
   * the trailing "Do you want me to create an Opportunity record
   * for this?" follow-up bubble so the seller reads one clean
   * recap instead of a recap + a Yes/No-style prompt):
   *
   *   1. Typing indicator (2.0 s) → recap + bullets
   *      (`SUMMARIZE_JANE_REPLY`, rendered with
   *      `whitespace-pre-line` so each bullet lands on its own
   *      row).
   *
   * Called from `runSummarizeJaneFlow` after the seller sends
   * the SUMMARIZE_JANE_PROMPT — either by the auto-flow
   * arming the typewriter + the demoer pressing Enter, or by
   * typing the prompt themselves (manual / outside-walkthrough
   * path).  The optional `onComplete` fires once the recap
   * bubble has landed; the caller uses it to arm the
   * create-opp prompt for the seller's next composer click so
   * Scenes 3 → 4 still read as one seamless thread even without
   * the explicit follow-up question (the typewriter starts
   * typing CREATE_OPP_JANE_PROMPT the moment the seller clicks
   * back into the composer).
   *
   * No state side-effects beyond the transcript append because
   * Scene 3 is a read-only beat — the walkthrough cursor
   * advances on the Scene 4 Save click via
   * `OpportunityPendingConfirmBubble`'s save callback.
   */
  function deliverSummaryReply(onComplete?: () => void) {
    const summaryTypingId = appendTyping({
      thinkingLabels: AGENTFORCE_FLOW_LABELS.synthesizeArtifact,
      thinkingSequential: true,
    })
    const summaryTimer = window.setTimeout(() => {
      replaceTurn(summaryTypingId, {
        id: summaryTypingId,
        author: 'agent',
        kind: 'text',
        body: SUMMARIZE_JANE_REPLY,
        sentAt: Date.now(),
      })
      onComplete?.()
    }, randomAgentforceThinkDelayMs('primary'))
    pendingTimers.current.push(summaryTimer)
  }

  /*
   * Send-routing handler for the "Provide a summary of the
   * contact Jane Smith" prompt.  Triggered whenever the
   * seller sends that exact text through the composer —
   * either by typing it manually, by the
   * `'summarize-jane'` auto-flow arming the typewriter +
   * the demoer pressing Enter, or by the empty-Enter fallback
   * in `maybeStartScriptedTypewriter`.  Appends the user
   * prompt turn so the transcript reads as a normal Q&A,
   * then defers to `deliverSummaryReply` for the agent-side
   * bubbles (typing indicator → snapshot → typing indicator →
   * follow-up question).
   *
   * Once the follow-up bubble lands, ARM the create-opp
   * prompt for the seller's next composer click so they can
   * walk Scene 4 with the same "click composer → typewriter →
   * Enter" cadence.  Re-arming here (rather than only inside
   * the `'summarize-jane'` auto-flow branch) keeps the chain
   * walking even when the seller reaches this turn via a
   * manual type or empty-Enter — both surfaces should land
   * the seller on the create-opp prompt next regardless of
   * how the summary turn was kicked off.
   */
  function runSummarizeJaneFlow(text: string) {
    appendUserText(text)
    deliverSummaryReply(() => {
      /*
       * Jul 7 late-evening (11:58 PM PST) — unconditionally
       * auto-play the create-opp follow-up the moment the recap
       * reply lands, regardless of how the summary turn was
       * kicked off (Chat tab click via `'summarize-jane-autoplay'`,
       * walkthrough Scene 3 via `'summarize-jane'`, or manual /
       * outside-walkthrough entry).  Replaces the earlier
       * arm-vs-autoplay branch gated on `autoChainCreateOppRef`
       * — that gating only auto-played for the Chat tab click
       * path, so a seller entering the recap via the Julie Sweet
       * walkthrough Scene 3 would see the recap land but the
       * composer stay empty (armed-ref waiting for a click).
       * The seller ask is consistent across every entry point:
       * once the recap loads, the create-opp prompt should type
       * itself into the composer with no manual composer click
       * required — the seller only has to press Enter to send.
       *
       * `autoChainCreateOppRef` is retained (see the
       * `'summarize-jane-autoplay'` autoflow branch) as an
       * internal marker that the Chat-tab-click path is in
       * flight; it no longer gates the auto-play here.  Keeping
       * it around leaves room for future callsites to key
       * behavior off "this recap was triggered via the auto-play
       * Chat tab" without needing to re-plumb the flag.
       */
      autoChainCreateOppRef.current = false
      playTypewriter(CREATE_OPP_JANE_PROMPT)
    })
  }

  /*
   * "Julie Sweet's Sweet Day" Scene 4 — three-beat reply:
   *
   *   1. ~1.0 s typing indicator → interim text bubble
   *      ("On it, drafting opportunity\u2026", `CREATE_OPP_JANE_ACK`).
   *      Telegraphs Agentforce committing to the action before
   *      the draft itself materialises.
   *   2. ~0.9 s dwell → second typing indicator (~1.2 s).
   *   3. Card lands as the `opportunity-pending-confirm`
   *      ChatTurn variant — record-summary preview with Save /
   *      Cancel footer (see `OpportunityPendingConfirmBubble`
   *      below).  Save runs a 3 s saving phase, then promotes
   *      the synthetic preview into the shared
   *      `extraNewOpportunities` source + advances the
   *      walkthrough cursor to Scene 5 via the host's
   *      `onConfirmPendingOpportunity` callback.
   *
   * Total time-to-card ~3.1 s — long enough that the audience
   * reads "commit \u2192 draft \u2192 review" as three distinct beats
   * but short enough not to drag.
   */
  function runCreateOppJaneFlow(text: string) {
    appendUserText(text)
    /*
     * Ack beat + card beat both narrate the `createRecord` flow.
     * Each `appendTyping` starts a fresh `AgentforceThinkingBubble`
     * (unmount → remount) so both beats begin at label index 0
     * and re-walk the sequence — the audience sees Agentforce
     * think through the ack ("Understanding your request… →
     * Preparing the new record…") and then the card beat
     * ("Validating fields… → Almost ready…") as two distinct
     * micro-narrations.  Randomized delays keep the total flow
     * length varied on the pilot bundle; non-pilot preserves
     * the legacy ~3.1s cadence via `randomAgentforceThinkDelayMs`'s
     * fixed-value fallback.
     */
    const ackTypingId = appendTyping({
      thinkingLabels: AGENTFORCE_FLOW_LABELS.createRecord,
      thinkingSequential: true,
    })
    const ackTimer = window.setTimeout(() => {
      replaceTurn(ackTypingId, {
        id: ackTypingId,
        author: 'agent',
        kind: 'text',
        body: CREATE_OPP_JANE_ACK,
        sentAt: Date.now(),
      })
      const draftSpacing = window.setTimeout(() => {
        const draftTypingId = appendTyping({
          thinkingLabels: AGENTFORCE_FLOW_LABELS.createRecord,
          thinkingSequential: true,
        })
        const draftTimer = window.setTimeout(() => {
          replaceTurn(draftTypingId, {
            id: draftTypingId,
            author: 'agent',
            kind: 'opportunity-pending-confirm',
            body: CREATE_OPP_JANE_REPLY,
            preview: PENDING_JANE_OPPORTUNITY_PREVIEW,
            sentAt: Date.now(),
          })
        }, randomAgentforceThinkDelayMs('primary'))
        pendingTimers.current.push(draftTimer)
      }, 900)
      pendingTimers.current.push(draftSpacing)
    }, randomAgentforceThinkDelayMs('ack'))
    pendingTimers.current.push(ackTimer)
  }

  /*
   * GA-lens "Agentforce • Opportunity Creation" flow — standalone
   * sibling of `runCreateOppJaneFlow` above.  Shares the same
   * timing skeleton (User msg → 1.0 s ack → 0.9 s dwell → 1.2 s
   * typing indicator → pending-Opp card; total ~3.1 s) so the
   * audience reads "commit → draft → review" as three distinct
   * beats.  The only deltas are the ack / reply copy and the
   * preview record (Northwind Foods instead of Jane / Acme) so
   * this entry reads as its own demo story rather than a
   * continuation of the Julie Sweet walkthrough.
   *
   * Confirm on the pending-Opp card flows through the same
   * `onConfirmPendingOpportunity` host callback as the Jane
   * variant — the host promotes the preview into the shared
   * `extraNewOpportunities` source so the new Northwind row
   * appears at the top of every Opportunities listview.  No
   * walkthrough cursor advancement because this entry isn't part
   * of any guided sequence.
   */
  function runCreateOppFlow(text: string) {
    appendUserText(text)
    /*
     * Sibling of `runCreateOppJaneFlow` above — same createRecord
     * flow-labels + delay treatment on both the ack and card
     * beats.  See that flow for the rationale.
     */
    const ackTypingId = appendTyping({
      thinkingLabels: AGENTFORCE_FLOW_LABELS.createRecord,
      thinkingSequential: true,
    })
    const ackTimer = window.setTimeout(() => {
      replaceTurn(ackTypingId, {
        id: ackTypingId,
        author: 'agent',
        kind: 'text',
        body: CREATE_OPP_FLOW_ACK,
        sentAt: Date.now(),
      })
      const draftSpacing = window.setTimeout(() => {
        const draftTypingId = appendTyping({
          thinkingLabels: AGENTFORCE_FLOW_LABELS.createRecord,
          thinkingSequential: true,
        })
        const draftTimer = window.setTimeout(() => {
          replaceTurn(draftTypingId, {
            id: draftTypingId,
            author: 'agent',
            kind: 'opportunity-pending-confirm',
            body: CREATE_OPP_FLOW_REPLY,
            preview: PENDING_OPP_FLOW_PREVIEW,
            sentAt: Date.now(),
          })
        }, randomAgentforceThinkDelayMs('primary'))
        pendingTimers.current.push(draftTimer)
      }, 900)
      pendingTimers.current.push(draftSpacing)
    }, randomAgentforceThinkDelayMs('ack'))
    pendingTimers.current.push(ackTimer)
  }

  /*
   * Confirm-click handler for the `opportunity-pending-confirm`
   * bubble (Scene 4).  Single side-effect: fire
   * `onConfirmPendingOpportunity` with the synthetic preview
   * record — the host promotes it into the shared
   * `extraNewOpportunities` source AND advances the
   * walkthrough cursor to Scene 5.
   *
   * The bubble itself owns the post-Save read-only view (the
   * card swaps `mvpChrome` → `embedded` chrome + drops the
   * Cancel/Save footer for the standard Quick Actions row), so
   * we no longer replace the turn with a text follow-up — the
   * card stays mounted as the in-place "saved" confirmation
   * surface.  Cancel still stamps the turn as
   * `resolved: 'cancelled'` to collapse the footer.
   */
  function handleConfirmPendingOpportunity(
    turn: Extract<ChatTurn, { kind: 'opportunity-pending-confirm' }>,
  ) {
    onConfirmPendingOpportunity?.(turn.preview)
  }

  function handleCancelPendingOpportunity(
    turn: Extract<ChatTurn, { kind: 'opportunity-pending-confirm' }>,
  ) {
    replaceTurn(turn.id, { ...turn, resolved: 'cancelled' })
  }

  function runAssignFlow(text: string) {
    appendUserText(text)
    /*
     * Assign flow hands work off to another Agentforce agent
     * (the engagement / prospecting sub-agent that reaches out
     * to the leads).  `delegateTask` narrates "Understanding →
     * Selecting the right agent → Handing off to specialist"
     * so the audience reads the hand-off happen live rather
     * than defaulting to the generic random pool.
     */
    const typingId = appendTyping({
      thinkingLabels: AGENTFORCE_FLOW_LABELS.delegateTask,
      thinkingSequential: true,
    })
    const timer = window.setTimeout(() => {
      replaceTurn(typingId, {
        id: typingId,
        author: 'agent',
        kind: 'text',
        body: ASSIGN_REPLY,
        sentAt: Date.now(),
      })
      setDemoStep('after-confirm-prompt')
      /*
       * Cross-surface hand-off badge now fires from
       * `runTopLeadsFlow` (3s after the leads card lands) so the
       * Activity/Chat badge appears while the seller is still
       * inspecting the leads list — no need to re-fire it here.
       * `flowCompleteFiredRef` keeps the hand-off idempotent in
       * case the user replays the flow from a later beat.
       */
    }, randomAgentforceThinkDelayMs('primary'))
    pendingTimers.current.push(timer)
  }

  function runConfirmFlow(text: string) {
    appendUserText(text)
    /*
     * Confirm flow acknowledges the seller's "yes go for it"
     * and reports the specialist reached out to each lead.
     * `delegateTask` narrates the hand-off narrative through
     * to the "Almost ready…" close.
     */
    const typingId = appendTyping({
      thinkingLabels: AGENTFORCE_FLOW_LABELS.delegateTask,
      thinkingSequential: true,
    })
    const timer = window.setTimeout(() => {
      replaceTurn(typingId, {
        id: typingId,
        author: 'agent',
        kind: 'leads-contacted-card',
        body: CONFIRM_REPLY,
        sentAt: Date.now(),
      })
      setDemoStep('done')

      /*
       * Cross-surface hand-off badge (AppRail Activity + Chat)
       * fires 2 seconds after the CONFIRM_REPLY ("OK! The
       * prospecting agent has reached out to each lead…") lands.
       * Idempotent via `flowCompleteFiredRef`, so replays of the
       * flow won't re-fire the hand-off.
       */
      if (!flowCompleteFiredRef.current && onAgentforceFlowComplete) {
        const handoffTimer = window.setTimeout(() => {
          if (flowCompleteFiredRef.current) return
          flowCompleteFiredRef.current = true
          onAgentforceFlowComplete()
        }, 2000)
        pendingTimers.current.push(handoffTimer)
      }
    }, randomAgentforceThinkDelayMs('primary'))
    pendingTimers.current.push(timer)
  }

  /**
   * Apply an emoji reaction to a specific transcript turn. Renders
   * a persistent Teams-style badge under the bubble; this is a pure
   * presentation concern now — the Activity/Chat hand-off badge is
   * driven automatically by the 5-second timer in `runConfirmFlow`.
   *
   * After committing the reaction we scroll the reacted turn's
   * bottom edge into view so the new badge — which sits directly
   * under the bubble — is never clipped below the scroll viewport.
   * The double `requestAnimationFrame` defers the scroll until
   * after React commits the badge to the DOM (one frame for the
   * commit, one frame for layout) so `scrollIntoView` measures the
   * post-update geometry.
   */
  function handleReact(turn: ChatTurn, emoji: QuickReactionEmoji) {
    setReactionsByTurn((prev) => ({ ...prev, [turn.id]: emoji }))
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const el = document.querySelector<HTMLElement>(
          `[data-turn-id="${turn.id}"]`,
        )
        el?.scrollIntoView({ block: 'end', behavior: 'smooth' })
      })
    })
  }

  function runGenericReplyFlow(text: string) {
    appendUserText(text)
    /*
     * Generic reply — no specific flow, so the shared default
     * 10-entry random pool applies (via
     * `AgentforceThinkingBubble`'s default `labels` prop) with
     * a random starting index each mount.
     */
    const typingId = appendTyping()
    const timer = window.setTimeout(() => {
      replaceTurn(typingId, {
        id: typingId,
        author: 'agent',
        kind: 'text',
        body: 'Working on it… (Agentforce is a prototype surface — responses are stubbed in this build.)',
        sentAt: Date.now(),
      })
    }, randomAgentforceThinkDelayMs('primary'))
    pendingTimers.current.push(timer)
  }

  const hasTranscript = transcript.length > 0

  return (
    <div className="flex min-h-0 flex-1 overflow-hidden">
      <section
        className="flex min-h-0 flex-1 flex-col bg-white"
        aria-label="Agentforce"
        data-node-id="59100:242719"
      >
        {/*
          "New Conversation" eyebrow header was removed —
          the Salesforce tab strip + the empty-state hero
          inside the transcript area already telegraph that
          the user is starting a new Agentforce session, so
          the extra band ate vertical space without adding
          new information.
        */}

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          {/*
            Empty state centers the EmptyHero illustration +
            greeting vertically inside the scroll area
            (`justify-center`) so the brand moment sits in the
            visual middle of the column rather than stacked at
            the top with a tall empty band beneath.  Active
            transcript falls back to the top-stacked layout
            (`pt-20` reserves the ~32px the removed
            "New Conversation" eyebrow header used to occupy)
            so message turns scroll naturally from the top of
            the column.
          */}
          <div
            className={`mx-auto flex w-full max-w-[760px] flex-1 flex-col px-6 pb-6 ${
              hasTranscript ? 'pt-20' : 'justify-center pt-6'
            }`}
          >
            {hasTranscript ? (
              <Transcript
                turns={transcript}
                reactionsByTurn={reactionsByTurn}
                onReact={handleReact}
                onSelectLead={setLeadDetail}
                onSelectOpportunity={setOpportunityDetail}
                mergeOpportunityPatch={mergeOpportunityPatch}
                onRequestAddRecord={onRequestAddRecord}
                extraNewOpportunities={extraNewOpportunities}
                isOpportunityListReloading={isOpportunityListReloading}
                onConfirmPendingOpportunity={handleConfirmPendingOpportunity}
                onCancelPendingOpportunity={handleCancelPendingOpportunity}
              />
            ) : (
              <EmptyHero onPick={(label) => send(label)} />
            )}
            <div ref={transcriptEndRef} aria-hidden />
          </div>
        </div>

        {/*
          Composer stays mounted at the bottom of the Agentforce
          surface for every demo beat — including after the
          pending-Opportunity card lands.  The seller asked for
          the composer to remain visible even at the terminal
          beat of Scene 4 (no more autotyping needed there,
          since `armedComposerPromptRef` is cleared as soon as
          the create-opp prompt has been typed in + sent), so
          gating the composer on `opportunity-pending-confirm`
          presence was the wrong cut.

          Mounted on every AgentforceStage instance — the
          Salesforce app → Agentforce tab AND the Pinnacle
          Industries internal channel → Agentforce tab pick this
          up automatically since both mount the same component.
        */}
        <div className="shrink-0 bg-white px-5 pt-2 pb-3">
          <TeamsComposerBar
            ref={taRef}
            draft={draft}
            setDraft={setDraftFromComposer}
            onSend={() => send()}
            onFocus={maybeStartScriptedTypewriter}
            onEmptyEnter={maybeStartScriptedTypewriter}
          />
        </div>
      </section>
      {leadDetail ? (
        <SalesforceLeadDetailPanel
          lead={leadDetail}
          onClose={closeLeadDetail}
          /*
           * Confirm changes: project the patch back onto the
           * in-flight Lead so the panel re-renders with the
           * saved values once `usePanelEdits` clears.
           */
          onSaveChanges={(patch) =>
            setLeadDetail((prev) => (prev ? applyLeadPatch(prev, patch) : prev))
          }
        />
      ) : null}
      {opportunityDetail ? (
        <SalesforceOpportunityDetailPanel
          opportunity={opportunityDetail}
          onClose={closeOpportunityDetail}
          onSaveChanges={(patch) => handleOpportunityPanelSave(opportunityDetail.id, patch)}
        />
      ) : null}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Empty state                                                                */
/* -------------------------------------------------------------------------- */

function EmptyHero({ onPick }: { onPick: (label: string) => void }) {
  return (
    <>
      <div className="flex flex-col items-center text-center">
        <AgentforceHero />
        <h2 className="mt-4 text-[15px] font-semibold leading-5 text-[#242424]">
          Let&apos;s get started
        </h2>
        <p className="mt-2 max-w-[420px] text-[12px] leading-[18px] text-[#616161]">
          Hi! I&apos;m your orchestration Agent, grounded in Acme Company data. I can help you
          manage customer relationships, track leads through your pipeline, automate routine
          tasks, and monitor your performance so you can close deals more efficiently. What
          would you like to do?
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {SUGGESTIONS.map((s) => (
          <SuggestionChip key={s} label={s} onClick={() => onPick(s)} />
        ))}
      </div>
    </>
  )
}

function SuggestionChip({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-[44px] items-center gap-2 rounded-md border border-[#e0e0e0] bg-white px-3 text-left text-[12px] leading-[18px] text-[#242424] shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-[#f5f5f5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
    >
      <span aria-hidden className="text-[14px] font-semibold leading-none text-teams-brand">
        +
      </span>
      <span className="min-w-0">{label}</span>
    </button>
  )
}

function AgentforceHero() {
  return (
    <img
      src={agentforceHero}
      alt=""
      aria-hidden
      draggable={false}
      className="h-[150px] w-auto select-none object-contain"
    />
  )
}

/* -------------------------------------------------------------------------- */
/* Transcript                                                                 */
/* -------------------------------------------------------------------------- */

function Transcript({
  turns,
  reactionsByTurn,
  onReact,
  onSelectLead,
  onSelectOpportunity,
  mergeOpportunityPatch,
  onRequestAddRecord,
  extraNewOpportunities,
  isOpportunityListReloading,
  onConfirmPendingOpportunity,
  onCancelPendingOpportunity,
}: {
  turns: ChatTurn[]
  reactionsByTurn: Record<string, QuickReactionEmoji>
  onReact: (turn: ChatTurn, emoji: QuickReactionEmoji) => void
  onSelectLead: (lead: SalesforceLeadCard) => void
  onSelectOpportunity: (opp: SalesforceOpportunityCard) => void
  mergeOpportunityPatch: (opp: SalesListOpportunity) => SalesListOpportunity
  onRequestAddRecord?: (object: 'lead' | 'opportunity') => void
  extraNewOpportunities?: SalesListOpportunity[]
  isOpportunityListReloading?: boolean
  /** See {@link AgentMessageGroup} for semantics. */
  onConfirmPendingOpportunity?: (
    turn: Extract<ChatTurn, { kind: 'opportunity-pending-confirm' }>,
  ) => void
  onCancelPendingOpportunity?: (
    turn: Extract<ChatTurn, { kind: 'opportunity-pending-confirm' }>,
  ) => void
}) {
  return (
    <ul className="flex flex-col gap-4" aria-label="Conversation">
      {turns.map((turn) => (
        <li key={turn.id} data-turn-id={turn.id}>
          {turn.author === 'you' ? (
            <UserMessageGroup
              turn={turn}
              reaction={reactionsByTurn[turn.id]}
              onReact={(emoji) => onReact(turn, emoji)}
            />
          ) : (
            <AgentMessageGroup
              turn={turn}
              reaction={reactionsByTurn[turn.id]}
              onReact={(emoji) => onReact(turn, emoji)}
              onSelectLead={onSelectLead}
              onSelectOpportunity={onSelectOpportunity}
              mergeOpportunityPatch={mergeOpportunityPatch}
              onRequestAddRecord={onRequestAddRecord}
              extraNewOpportunities={extraNewOpportunities}
              isOpportunityListReloading={isOpportunityListReloading}
              onConfirmPendingOpportunity={onConfirmPendingOpportunity}
              onCancelPendingOpportunity={onCancelPendingOpportunity}
            />
          )}
        </li>
      ))}
    </ul>
  )
}

/* -------------------------------------------------------------------------- */
/* Agent (Agentforce) message group                                           */
/* -------------------------------------------------------------------------- */

function AgentMessageGroup({
  turn,
  reaction,
  onReact,
  onSelectLead,
  onSelectOpportunity,
  mergeOpportunityPatch,
  onRequestAddRecord,
  extraNewOpportunities,
  isOpportunityListReloading,
  onConfirmPendingOpportunity,
  onCancelPendingOpportunity,
}: {
  turn: Extract<ChatTurn, { author: 'agent' }>
  reaction?: QuickReactionEmoji
  onReact: (emoji: QuickReactionEmoji) => void
  onSelectLead: (lead: SalesforceLeadCard) => void
  onSelectOpportunity: (opp: SalesforceOpportunityCard) => void
  mergeOpportunityPatch: (opp: SalesListOpportunity) => SalesListOpportunity
  onRequestAddRecord?: (object: 'lead' | 'opportunity') => void
  extraNewOpportunities?: SalesListOpportunity[]
  isOpportunityListReloading?: boolean
  /**
   * Confirm / Cancel callbacks for the
   * `opportunity-pending-confirm` ChatTurn variant (Scene 4 of
   * the "Julie Sweet's Sweet Day" walkthrough).  Confirm fires
   * the host's "promote this opp + advance walkthrough" logic;
   * Cancel just collapses the action footer (no downstream
   * mutation).  Both are optional — the row defaults to a
   * resolved view when omitted so the bubble still renders
   * gracefully outside the walkthrough.
   */
  onConfirmPendingOpportunity?: (
    turn: Extract<ChatTurn, { kind: 'opportunity-pending-confirm' }>,
  ) => void
  onCancelPendingOpportunity?: (
    turn: Extract<ChatTurn, { kind: 'opportunity-pending-confirm' }>,
  ) => void
}) {
  /*
   * Agentforce thinking swap — see `./agentforceThinking` for
   * the shared spec + opt-in variant set (`pilot` + `gadesign` +
   * `productdesign` as of row 62).  When the swap fires on this
   * typing turn, keep the meta line + `mt-5` avatar so the row
   * still reads like a resting Agentforce message (with the
   * shimmering label + sparkles standing in for the bubble body).
   * Non-opted-in typing turns hide the meta line and use `mt-1`
   * so the avatar lines up with the three-dot indicator's
   * baseline.
   */
  const isAgentforceThinking = shouldRenderAgentforceThinking(
    turn.kind === 'typing',
    turn.author === 'agent',
  )
  const avatarTopClass =
    turn.kind === 'typing' && !isAgentforceThinking
      ? 'mt-1'
      : 'mt-5'

  /*
   * Meta line — "Agentforce · <time>".  Rendered above every
   * non-typing bubble, plus above the Agentforce thinking
   * indicator so those rows still read like a resting Agentforce
   * message.  Legacy three-dot typing rows omit it (see the
   * gate below) so the bubble hugs the avatar.
   */
  const metaLine = (
    <p className="mb-1 text-xs text-teams-text-secondary">
      <span className="font-semibold text-teams-text-primary">Agentforce</span>
      {' · '}
      {formatChatTime(turn.sentAt)}
    </p>
  )

  return (
    <div className="flex min-w-0 gap-2">
      <AgentforceAvatar topClass={avatarTopClass} />
      <div className="flex min-w-0 flex-1 flex-col items-start">
        {turn.kind === 'typing' ? (
          isAgentforceThinking ? (
            <>
              {metaLine}
              <AgentforceThinkingBubble
                labels={turn.thinkingLabels}
                sequential={turn.thinkingSequential}
              />
            </>
          ) : (
            <TypingBubble />
          )
        ) : (
          <>
            {metaLine}
            <div className="group/msgwrap relative min-w-0 max-w-[min(95%,640px)] self-start">
              <MessageHoverReactions onReact={onReact} />
              {reaction ? <MessageReactionBadge emoji={reaction} /> : null}
              <div className="rounded-lg rounded-bl-sm bg-teams-surface px-4 py-3 text-teams-text-primary shadow-[0_1px_2px_rgb(0_0_0/0.06)]">
                {turn.kind === 'text' ? (
                  /*
                    `whitespace-pre-line` preserves `\n` paragraph
                    breaks in multi-line replies (e.g. the Jane
                    Smith summary's bullet stack) while still
                    collapsing runs of spaces.  Single-line
                    replies are unaffected since they carry no
                    explicit `\n`.
                  */
                  <p className="whitespace-pre-line text-[13px] leading-[18px] text-teams-text-primary">{turn.body}</p>
                ) : turn.kind === 'leads-card' ? (
                  <>
                    {turn.body ? (
                      <p className="text-[13px] leading-[18px] text-teams-text-primary">{turn.body}</p>
                    ) : null}
                    <div
                      className={`min-w-0 ${turn.body ? 'mt-3 border-t border-teams-border-subtle pt-3' : ''}`}
                    >
                      <AgentforceLeadsListCard
                        leads={turn.leads}
                        onSelectLead={(lead) => onSelectLead(lead.panel)}
                        attributionUpdatedAt={formatChatTime(turn.sentAt)}
                        onAddLead={onRequestAddRecord ? () => onRequestAddRecord('lead') : undefined}
                      />
                    </div>
                  </>
                ) : turn.kind === 'leads-contacted-card' ? (
                  <>
                    {turn.body ? (
                      <p className="text-[13px] leading-[18px] text-teams-text-primary">{turn.body}</p>
                    ) : null}
                    <div
                      className={`min-w-0 ${turn.body ? 'mt-3 border-t border-teams-border-subtle pt-3' : ''}`}
                    >
                      <AgentforceLeadsContactedCard
                        onSelectLead={(lead) => onSelectLead(lead.panel)}
                        attributionUpdatedAt={formatChatTime(turn.sentAt)}
                      />
                    </div>
                  </>
                ) : turn.kind === 'opportunity-pending-confirm' ? (
                  <OpportunityPendingConfirmBubble
                    turn={turn}
                    onConfirm={() => onConfirmPendingOpportunity?.(turn)}
                    onCancel={() => onCancelPendingOpportunity?.(turn)}
                  />
                ) : (
                  <>
                    {turn.body ? (
                      <p className="text-[13px] leading-[18px] text-teams-text-primary">{turn.body}</p>
                    ) : null}
                    <div
                      className={`relative min-w-0 ${turn.body ? 'mt-3 border-t border-teams-border-subtle pt-3' : ''}`}
                    >
                      <AgentforceOpportunitiesListCard
                        opportunities={[
                          ...(extraNewOpportunities ?? []),
                          ...turn.opportunities.map(mergeOpportunityPatch),
                        ]}
                        onSelectOpportunity={(opp) => onSelectOpportunity(opp.panel)}
                        attributionUpdatedAt={formatChatTime(turn.sentAt)}
                      />
                      {isOpportunityListReloading ? (
                        <div
                          role="status"
                          aria-live="polite"
                          aria-label="Refreshing opportunities"
                          className="pointer-events-auto absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-white/70 backdrop-blur-[1px]"
                        >
                          <span className="inline-flex items-center gap-2 rounded-full border border-[#e0e0e0] bg-white px-3 py-1.5 text-[12px] font-semibold leading-4 text-teams-text-secondary shadow-[0_2px_8px_rgb(0_0_0/0.08)]">
                            <span
                              aria-hidden
                              className="inline-block size-3 animate-spin rounded-full border-2 border-[#c8cadf] border-t-[#5b5fc7]"
                            />
                            Refreshing list view…
                          </span>
                        </div>
                      ) : null}
                    </div>
                  </>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

/**
 * Renderer for the `opportunity-pending-confirm` ChatTurn variant
 * (Scene 4 of the Accenture-only "Julie Sweet's Sweet Day"
 * walkthrough).  Renders inside the standard agent bubble shell
 * (caller is responsible for the outer chrome).  Visual:
 *   - Optional one-line intro echoing `turn.body` so the bubble
 *     reads as a thread continuation, not a bare card drop.
 *   - Record-summary block with the Salesforce object icon +
 *     name on top, then a 2-column label/value grid for the
 *     core fields (Account / Stage / Amount / Close Date /
 *     Owner / Next Step).
 *   - Action footer with Confirm (primary) + Cancel
 *     (secondary).  Footer collapses once the turn carries
 *     `resolved: 'cancelled'` (Confirm replaces the turn entire
 *     so we never need to render the post-confirm state here).
 *
 * Keeps the styling tight against the rest of the chat-side
 * adaptive cards: same Fluent 2 surface tone (`bg-white` +
 * subtle border), same icon-pill cadence as the leads /
 * opportunities listview cards, and right-justified action
 * buttons.
 */
function OpportunityPendingConfirmBubble({
  turn,
  onConfirm,
  onCancel,
}: {
  turn: Extract<ChatTurn, { kind: 'opportunity-pending-confirm' }>
  onConfirm: () => void
  onCancel: () => void
}) {
  const preview = turn.preview
  const cancelled = turn.resolved === 'cancelled'

  /*
   * Local save lifecycle — `idle` is the default editable
   * pending state, `saving` is the 3-second post-Save-click
   * progress strip, `saved` is the terminal read-only-peer
   * view that flips the card chrome to match the channel-side
   * Opportunity unfurl (flat shadow, embedded chrome, See more
   * + Quick Actions footer instead of Cancel / Save).
   *
   * Driven entirely inside the bubble so the parent's
   * `onConfirm` (which promotes the preview to the shared
   * pipeline list) only fires once the saving phase completes,
   * and the bubble itself decides when to swap chrome — no
   * `replaceTurn` round-trip required.
   */
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle')
  /*
   * Captured the moment the saving phase resolves so the
   * "Saved · {time}" header pill below reads as the actual save
   * moment instead of a re-render-shifting `Date.now()` call.
   * Empty until the saved phase lands.
   */
  const [savedAt, setSavedAt] = useState<string | null>(null)
  /*
   * Bottom-center save-confirmation toast — mirrors the email-
   * draft card's "Email Sent · {subject} · Sent at {time}"
   * toast (dark SaveToast tone, purple Opportunity glyph as the
   * lead icon).  Fires after the 3 s saving phase completes so
   * the seller reads a system-level "record committed"
   * affordance below the chat surface in addition to the
   * in-card "Saved · {time}" pill.
   */
  const [toast, setToast] = useState<SaveToastState | null>(null)
  const saveTimers = useRef<number[]>([])
  useEffect(() => () => {
    saveTimers.current.forEach((id) => window.clearTimeout(id))
    saveTimers.current = []
  }, [])

  const handleSaveClick = useCallback(() => {
    setSaveState('saving')
    saveTimers.current.push(
      window.setTimeout(() => {
        const now = formatChatTime(Date.now())
        setSavedAt(now)
        setSaveState('saved')
        setToast({
          id: Date.now(),
          title: 'Opportunity Saved',
          description: `${preview.name} · Saved at ${now}`,
        })
        /*
         * Fire parent's onConfirm only AFTER the saving phase
         * completes — promotes the synthetic preview into the
         * shared `extraNewOpportunities` source + advances the
         * walkthrough cursor.  Parent no longer replaces the
         * turn (the saved card stays mounted as the in-place
         * read-only confirmation).
         */
        onConfirm()
      }, 3000),
    )
  }, [onConfirm, preview.name])

  const isSaving = saveState === 'saving'
  const isSaved = saveState === 'saved'

  /*
   * `pendingFooter` overrides the Opportunity card's canonical
   * Quick Actions footer for the duration of the write-
   * confirmation beat.  Cleared post-save so Quick Actions
   * returns as part of the read-only saved chrome.
   *
   * Save-mode visual (Jun 25 refresh) — mirrors the
   * `OmegaChannelStage` "Draft Email" CTA exactly: `h-9` primary
   * button on the brand fill, `shrink-0`, `gap-2`, and an
   * inline {@link FluentSpinner} + "Saving…" copy DURING the
   * in-flight save (instead of swapping the entire footer for a
   * bouncing-dot "Saving Opportunity…" indicator the way the
   * old chrome did).  Cancel stays mounted alongside Save and
   * is disabled while saving so the audience reads the
   * progress affordance as a peer of the Save action, not a
   * full-row replacement.
   */
  const pendingFooter = isSaved ? undefined : (
    <div className="flex items-center justify-end gap-2 border-t border-[#e0e0e0] bg-[#fafafa] px-4 py-3">
      <button
        type="button"
        onClick={onCancel}
        disabled={isSaving}
        aria-disabled={isSaving}
        className="inline-flex h-9 shrink-0 items-center justify-center rounded-md border border-[#d1d1d1] bg-white px-4 text-[13px] font-semibold text-teams-text-primary transition hover:bg-[#f5f5f5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand disabled:cursor-not-allowed disabled:opacity-60"
      >
        Cancel
      </button>
      <button
        type="button"
        onClick={handleSaveClick}
        disabled={isSaving}
        aria-disabled={isSaving}
        className={`inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-md bg-teams-brand px-5 text-[13px] font-semibold text-white transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand ${
          isSaving ? 'cursor-default opacity-90' : 'hover:bg-[#4a4ec4]'
        }`}
      >
        {isSaving ? (
          <>
            <FluentSpinner />
            <span>Saving{'\u2026'}</span>
          </>
        ) : (
          'Save'
        )}
      </button>
    </div>
  )

  return (
    <>
      {turn.body ? (
        <p className="whitespace-pre-line text-[13px] leading-[18px] text-teams-text-primary">
          {turn.body}
        </p>
      ) : null}
      <div className={`min-w-0 ${turn.body ? 'mt-3' : ''}`}>
        {/*
          Full Opportunity unfurl card — same chrome the channel-side
          unfurl renders (record-type strip, stage ribbon, stacked
          Record details with editable fields, See more affordance).
          Reads as a peer of the Acme Q4 Expansion card the seller
          already drilled into earlier in the walkthrough, so the
          "save this new record" beat lands in the same visual
          vocabulary the rest of the demo uses.

          `layout='adaptive'` mirrors the chat-side embed pattern.
          `mvpChrome` (pre-save / saving) opts into the inset header
          divider + brand-link owner + "Open in Salesforce" footer
          so the card reads as a self-contained adaptive unfurl
          (no side-panel hook — the record is still pending Save,
          so click-through would be premature).  `inlineEditable`
          lets the seller tweak fields before saving without us
          having to thread a custom edits map through this
          surface.

          Saved phase flips to `embedded` + drops `mvpChrome` so
          the card chrome collapses to the flat channel-side look
          (flat shadow, smaller body padding) and the Cancel /
          Save footer hand-off (`pendingFooter`) is cleared so
          the standard Quick Actions row returns — visually
          telegraphs "this record now lives in your pipeline
          alongside everything else".  `inlineExpand` is
          intentionally NOT enabled in the saved phase: the
          chat-side card has no need for a "See more" expand
          link (the full record is already visible above), and
          surfacing one would just compete with the Quick
          Actions row for the seller's eye.

          `suppressSeeAll` hides the inner Record-details "See
          more" link + its modal in every phase — the synthetic
          record doesn't carry a long-tail extended-fields set
          worth surfacing via a modal (every field the seller
          cares about already lives in the grid above), so the
          link would just read as dead weight on a brand-new
          Opportunity.

          `headerStatusPill` lights up post-Save with a green
          "Saved · {time}" indicator next to the "Record details"
          eyebrow — mirrors the email-draft card's "Sent ·
          {time}" placement so both write-confirmation surfaces
          telegraph the same "this committed" beat without
          shifting the rest of the layout.
        */}
        <SalesforceOpportunityUnfurlCard
          opportunity={preview}
          layout="adaptive"
          stackedFields
          disableAccountLink
          mvpChrome={!isSaved}
          embedded={isSaved}
          inlineEditable
          pendingFooter={cancelled ? undefined : pendingFooter}
          suppressSeeAll
          headerStatusPill={
            isSaved && savedAt ? (
              <span className="inline-flex items-center gap-1.5 text-[12px] font-medium leading-4 text-[#3ba55d]">
                <CheckmarkCircle20Filled aria-hidden className="size-4" />
                Saved · {savedAt}
              </span>
            ) : undefined
          }
        />
        {cancelled ? (
          <p className="mt-3 text-[12px] italic leading-[16px] text-teams-text-secondary">
            Cancelled — nothing was saved to your pipeline.
          </p>
        ) : null}
      </div>
      {/*
        Bottom-center save-confirmation toast — fires after the
        3 s saving phase completes.  Mirrors the email-draft
        card's "Email Sent" dark toast (same dark `#252423`
        surface, white copy, auto-dismiss after 3.5s) so the
        two write-confirmation surfaces telegraph the same
        system-level commit affordance.  Lead icon uses the
        Salesforce Opportunity glyph so the toast self-
        identifies as an Opportunity save (not a generic record
        commit), mirroring how the email toast uses the
        envelope context implicitly via the title copy.
      */}
      <SaveToast
        toast={toast}
        onDismiss={() => setToast(null)}
        tone="dark"
        leadIcon={
          <img
            src={opportunityIconUrl}
            alt=""
            aria-hidden
            draggable={false}
            className="size-5 shrink-0 select-none"
          />
        }
      />
    </>
  )
}

function AgentforceAvatar({ topClass = 'mt-1' }: { topClass?: string }) {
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

/* -------------------------------------------------------------------------- */
/* User ("You") message group                                                 */
/* -------------------------------------------------------------------------- */

function UserMessageGroup({
  turn,
  reaction,
  onReact,
}: {
  turn: Extract<ChatTurn, { author: 'you' }>
  reaction?: QuickReactionEmoji
  onReact: (emoji: QuickReactionEmoji) => void
}) {
  /*
   * Outgoing messages skip the avatar entirely — the bubble's
   * right-bias plus the rose `bg-teams-bubble-mine` fill already
   * signal authorship. Matches the no-right-avatar contract
   * shared by MainStage and OmegaChannelStage.
   */
  return (
    <div className="flex min-w-0">
      <div className="flex min-w-0 flex-1 flex-col items-end">
        <p className="mb-1 text-xs text-teams-text-secondary">
          <span className="font-semibold text-teams-text-primary">You</span>
          {' · '}
          {formatChatTime(turn.sentAt)}
        </p>
        <div className="group/msgwrap relative min-w-0 max-w-[min(85%,28rem)] self-end">
          <MessageHoverReactions onReact={onReact} />
          {reaction ? <MessageReactionBadge emoji={reaction} /> : null}
          <div className="rounded-lg rounded-br-sm bg-teams-bubble-mine px-4 py-3 text-teams-text-primary">
            <p className="text-[13px] leading-[18px] text-teams-text-primary">{turn.body}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Fluent 2 spinner used by the in-flight Save affordance on the
 * `OpportunityPendingConfirmBubble` footer.  Geometry / opacities
 * match the sibling helpers in `OmegaChannelStage` (Draft Email
 * CTA) and `PinnacleInternalChannelStage` (inline Save CTA) so
 * every primary brand-fill CTA across the prototype reaches for
 * the same spinner SVG when it transitions into its in-flight
 * state.  Inherits `currentColor` so it picks up the host
 * button's `text-white` automatically.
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
        d="M14 8a6 6 0 0 1-6 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}
