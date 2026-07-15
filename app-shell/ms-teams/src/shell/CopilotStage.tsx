/**
 * Microsoft Copilot landing stage — rendered when the rail's
 * "Copilot" row is selected (the `'teams'` and `'copilot'` nav ids
 * both route here).
 *
 * Two visual modes:
 *
 *   1. Empty hero (no transcript yet)
 *      ┌──────────────────────────────────────────────────────────┐
 *      │                                                          │
 *      │             Welcome, how can I help?                     │
 *      │                                                          │
 *      │     ┌────────────────────────────────────────────┐       │
 *      │     │  Message Copilot                           │       │
 *      │     └────────────────────────────────────────────┘       │
 *      │                                                          │
 *      │     [ Learn ] [ Find ] [ Summarize ] [ Suggest ]  …      │
 *      │                                                          │
 *      └──────────────────────────────────────────────────────────┘
 *
 *   2. Transcript (after the first turn lands)
 *      ┌──────────────────────────────────────────────────────────┐
 *      │  You · 3:14 PM                                           │
 *      │                              [Pull all of our open opps] │
 *      │                                                          │
 *      │  ✦ Copilot · 3:14 PM                                     │
 *      │  Here are all of your open opportunities…                │
 *      │  [Opportunities (18) adaptive card]                      │
 *      │  ──────────────────────────────────────────────────────  │
 *      │              ┌────────────────────────────┐              │
 *      │              │ Message Copilot            │              │
 *      │              └────────────────────────────┘              │
 *      └──────────────────────────────────────────────────────────┘
 *
 * Scripted demo flow (driven by `pendingAutoFlow="pull-opportunities"`):
 *
 *   Step 0 (idle)
 *     - Empty hero with suggestion chips.
 *
 *   Step 1 (after-pull-opportunities) —
 *   `pendingAutoFlow='pull-opportunities'` types
 *   "Pull all of our open opportunities" into the composer;
 *   pressing Send runs the pull-opps flow:
 *     - User bubble + Copilot typing → Copilot bubble with the
 *       18-row Opportunities adaptive card (rows are intentionally
 *       unwired — side-panel deep dives stay reserved for the GA
 *       Demo Links experiences).
 *     - Clicking back into the composer auto-types
 *       "Update the close date for Assurity - New Business to
 *       October 5th" (cancellable by any user keystroke).
 *
 *   Step 2 (after-close-date-update) — triggered by sending the
 *   "Update the close date for Assurity …" message:
 *     - User bubble + Copilot typing → Copilot text confirmation
 *       ("Done, Geeta — the Assurity - New Business Opportunity
 *       close date has been updated to October 5th.") plus an
 *       embedded `SalesforceOpportunityUnfurlCard` re-rendering
 *       the Assurity record with `closeDate` patched to
 *       "Oct 5, 2026" so the demo proves the write committed.
 *
 * Mirrors the same two-step workflow that drives the MVP "NW
 * Sales Team" channel ({@link OmegaChannelStage}), just rehoused
 * inside the Copilot conversation surface for the MVP "Agentforce
 * Chat • In Copilot" Demo Links entry.  The channel script keeps
 * its explicit `@agentforce` mention prefix (Teams-channel
 * convention); the Copilot script drops the prefix because the
 * user is already addressing the assistant directly inside this
 * surface.
 *
 * Free-form prompts at any step still go through the generic
 * "Working on it…" stub flow so the surface stays interactive.
 */

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import {
  Add24Regular,
  ChevronDown16Regular,
  Compose24Regular,
  Mic24Regular,
  MoreHorizontal24Regular,
  PanelLeft24Regular,
  Search20Regular,
  ShieldCheckmark24Regular,
  Sparkle24Regular,
} from '@fluentui/react-icons'
import {
  InlineEditScopeProvider,
  useInlineEditScope,
} from './InlineEditScopeContext'
import { applyOpportunityPatch } from './recordPatchMergers'
import opportunityIconUrl from '../assets/salesforce/opportunity.png'
import sfCloudAvatar from '../assets/salesforce/sf-cloud-avatar.png'
import { AgentforceOpportunitiesListCard } from './AgentforceOpportunitiesListCard'
import { SalesforceOpportunityUnfurlCard } from './SalesforceOpportunityUnfurlCard'
import {
  SalesforcePendingUpdateCard,
  type PendingUpdateField,
} from './SalesforcePendingUpdateCard'
import type { SalesforceOpportunityCard } from './chatTypes'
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

const SUGGESTION_CHIPS = ['Learn', 'Find', 'Summarize', 'Suggest'] as const

/* -------------------------------------------------------------------------- */
/* Scripted demo prompts + replies                                             */
/* -------------------------------------------------------------------------- */

/**
 * First scripted prompt — auto-typed into the composer when the
 * MVP "Agentforce Chat • In Copilot" Demo Links entry sets
 * `pendingAutoFlow='pull-opportunities'`.  Mirrors the opening
 * prompt of the NW Sales Team channel workflow so the two MVP
 * surfaces stay narratively in sync; the channel version carries
 * an explicit `@agentforce` mention (Teams-channel convention),
 * but inside Copilot the user is already addressing the
 * assistant directly, so the mention prefix is dropped.
 */
const PULL_OPPS_PROMPT = 'Pull all of our open opportunities'
const PULL_OPPS_REPLY =
  'Here are all of your open opportunities. Click any row to dive into the record.'

/**
 * Second scripted prompt — Assurity-specific copy keeps the demo
 * concrete.  The handler scripts an exact match on this string so
 * the typewriter + send path lands on
 * `runUpdateCloseDateFlow`; free-form text outside this exact
 * wording falls through to the generic-reply stub.  Like
 * {@link PULL_OPPS_PROMPT}, the `@agentforce` prefix is dropped
 * relative to the channel script because Copilot is the
 * implicit addressee inside this surface.
 */
const UPDATE_CLOSE_DATE_PROMPT =
  'Update the close date for Assurity - New Business to October 5th'

/**
 * Step 3 prompt — bookend the MVP script with a free-form
 * "Create a new opportunity" intake.  Like {@link PULL_OPPS_PROMPT}
 * and {@link UPDATE_CLOSE_DATE_PROMPT}, the `@agentforce` prefix is
 * dropped because Copilot is the implicit addressee on this
 * surface.
 */
const CREATE_OPPORTUNITY_PROMPT =
  'Create a new opportunity called Acme Corp - Q3 extension, stage is needs analysis, close date is August 1, account name is Acme, and amount is $2M'

/**
 * "End User Setup in Teams (Option B)" prompt — auto-typed into
 * the Copilot composer when the host arms
 * `pendingAutoFlow='salesforce-account-link'`.  Pressing Send
 * fires the parent-supplied `onAccountLinkRequested` callback
 * (which opens the {@link SalesforceAccountLinkModal} Connect →
 * Success flow) and leaves a static "Sure — let me get that
 * link started for you" Copilot acknowledgement in the
 * transcript so the conversation reads as a true exchange.
 */
const HELP_ME_LOG_IN_PROMPT = 'Help me log into Salesforce'
const HELP_ME_LOG_IN_REPLY =
  "Sure — let me get that link started for you.  Confirm the account link in the dialog that just opened to finish connecting your Microsoft and Salesforce accounts."

const SUGGESTIONS_HERO: string[] = [
  'Summarize my unread Teams messages',
  PULL_OPPS_PROMPT,
  'Find files about Q3 planning',
  'Help me schedule a meeting',
]

/* -------------------------------------------------------------------------- */
/* Scripted demo data                                                          */
/* -------------------------------------------------------------------------- */

/**
 * 18-row slice of the canonical {@link DEMO_OPEN_OPPORTUNITIES}
 * dataset — same payload the NW Sales Team channel surfaces, so
 * both MVP entry points show the identical pipeline view.
 */
const NW_OPEN_OPPORTUNITIES: SalesListOpportunity[] = DEMO_OPEN_OPPORTUNITIES.slice(
  0,
  18,
)

/**
 * Assurity - New Business Opportunity record surfaced by the
 * scripted close-date update reply.  Field values mirror the
 * canonical `OD-1002` row in {@link DEMO_OPEN_OPPORTUNITIES}
 * (kept in sync manually — the list-card dataset is a flat
 * array, not a keyed map), with `closeDate` patched forward
 * to "Oct 5, 2026" so the rendered card reads as the post-write
 * state Agentforce just committed.
 */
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
 * Acme Corp - Q3 extension Opportunity record surfaced by the
 * scripted "Create a new opportunity called Acme Corp - Q3
 * extension, …" reply.  Field values derived from the prompt
 * itself (Name / Account / Stage / Close Date / Amount) with
 * sensible defaults for the supporting fields the user didn't
 * specify.  Mirrors the matching payloads on the
 * `SalesforceAppAgentforceChatPanel` / `OmegaChannelStage` MVP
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

/* -------------------------------------------------------------------------- */
/* Types                                                                       */
/* -------------------------------------------------------------------------- */

/**
 * Public auto-flow request from the host (TeamsChrome).
 *
 *   `'pull-opportunities'`     — types
 *     `Pull all of our open opportunities` into the composer
 *     and waits for the user to hit Send.  Drives the MVP
 *     "Agentforce Chat • In Copilot" demo (no sidebar — the
 *     bare Copilot hero).
 *   `'salesforce-account-link'` — types
 *     `Help me log into Salesforce` into the composer and waits
 *     for the user to hit Send.  Drives the
 *     "End User Setup in Teams (Option B)" demo: pressing Send
 *     fires `onAccountLinkRequested`, which opens the parent's
 *     {@link SalesforceAccountLinkModal} (Connect → Success).
 *     Always paired with `showAgentsSidebar={true}` so the demo
 *     reads as the seller talking to the Agentforce agent inside
 *     the full Copilot UX (left rail w/ agents list + chat
 *     history).
 */
export type CopilotAutoFlow = 'pull-opportunities' | 'salesforce-account-link'

type DemoStep =
  | 'idle'
  | 'after-pull-opportunities'
  | 'after-close-date-update'
  | 'after-create-opportunity'
  | 'after-account-link-request'

type ChatTurn =
  | { id: string; author: 'you'; kind: 'text'; body: string; sentAt: number }
  | {
      id: string
      author: 'copilot'
      kind: 'text'
      body: string
      /**
       * Optional pre-rendered body — takes precedence over `body`
       * when both are set.  Used by bubbles that need inline
       * emphasis (e.g. bolding a record name like
       * "Assurity - New Business" inside a plain-text
       * acknowledgement).  Falls back to `body` for screen
       * readers + when `bodyNode` is absent.
       */
      bodyNode?: ReactNode
      sentAt: number
    }
  | {
      id: string
      author: 'copilot'
      kind: 'typing'
      sentAt: number
      /**
       * Agentforce thinking indicator overrides — threads
       * per-typing-turn label sequences into the shared
       * `AgentforceThinkingBubble` (`./agentforceThinking`) so
       * the scripted flow runners can narrate what Agentforce is
       * doing (rather than falling back to the default 10-entry
       * random pool) even on the Copilot lens.  Both fields are
       * optional so historical typing turns keep the default
       * randomized behavior without a per-callsite update.
       * No-op on every non-opted-in variant — the swap gate
       * lives in `shouldRenderAgentforceThinking`
       * (opts-in = `pilot` + `gadesign` + `productdesign`).
       */
      thinkingLabels?: readonly string[]
      thinkingSequential?: boolean
    }
  | {
      id: string
      author: 'copilot'
      kind: 'opportunities-card'
      body?: string
      opportunities: SalesListOpportunity[]
      sentAt: number
    }
  | {
      id: string
      author: 'copilot'
      kind: 'opportunity-record-card'
      body?: string
      /**
       * Optional pre-rendered body — takes precedence over `body`
       * when both are set.  Used by the reveal-record reply
       * (click a Name in the opportunities listview) so the
       * bubble can bold the clicked opportunity name inline:
       * "Here are the details for **Foo**."
       */
      bodyNode?: ReactNode
      opportunity: SalesforceOpportunityCard
      sentAt: number
    }
  /**
   * Two-step write-confirmation turn — renders an intro line
   * (typically "I'll update the following fields on **X**.
   * Please confirm:") followed by a {@link SalesforcePendingUpdateCard}
   * listing the field(s) the assistant is about to mutate, plus
   * Cancel / Confirm Update CTAs.  Clicking Confirm swaps the
   * turn for a typing indicator → post-write success turn;
   * Cancel swaps it for a brief "no changes made"
   * acknowledgement.  Mirrors the matching slot on the
   * `SalesforceAppAgentforceChatPanel` / `OmegaChannelStage`
   * MVP surfaces so the write-confirmation gesture stays
   * consistent across the three Demo Links iterations.
   */
  | {
      id: string
      author: 'copilot'
      kind: 'pending-update-card'
      bodyNode?: ReactNode
      body?: string
      recordName: string
      recordType: string
      iconUrl: string
      fields: PendingUpdateField[]
      /**
       * Optional post-confirm record payload — carries the
       * fully-materialized {@link SalesforceOpportunityCard}
       * the confirm handler should render inside the success
       * turn.  When set, {@link confirmCloseDateUpdate}
       * (doubles as the generic pending-update confirm router)
       * drops this record into an `opportunity-record-card`
       * turn instead of falling back to the hardcoded Assurity
       * close-date success.  Used by the June '26 inline-edit
       * flow — the record-detail card's Save button
       * materializes the delta AND the fully-updated
       * opportunity, and both ride on the same pending turn so
       * the confirm handler has everything it needs to hand
       * back the updated record in one round-trip.  See
       * VARIANT_DIVERGENCES.md row 54.
       */
      updatedRecord?: SalesforceOpportunityCard
      sentAt: number
    }

type Props = {
  /**
   * When set, the stage auto-fires the named demo flow on mount /
   * value-change.  The parent should call `onAutoFlowConsumed()` once
   * it's safe to clear the request so subsequent re-renders don't
   * re-trigger.
   */
  pendingAutoFlow?: CopilotAutoFlow | null
  /** Called after the stage starts the auto-flow so the parent can clear `pendingAutoFlow`. */
  onAutoFlowConsumed?: () => void
  /**
   * When `true`, renders the full Copilot product chrome — left
   * rail with the M365 Copilot header, "New chat" button, an
   * Agents list (Agentforce highlighted), and a Chats history
   * panel — alongside the standard main stage.  When `false` /
   * unset, only the main stage renders so the bare-hero demos
   * (MVP "Agentforce Chat • In Copilot") stay visually minimal.
   *
   * Paired with `pendingAutoFlow='salesforce-account-link'` by
   * the "End User Setup in Teams (Option B)" Demo Links flow so
   * the seller sees the Agentforce agent inside the canonical
   * Copilot product surface.
   */
  showAgentsSidebar?: boolean
  /**
   * Fires when the user sends the
   * {@link HELP_ME_LOG_IN_PROMPT} prompt (typed by the
   * `'salesforce-account-link'` auto-flow).  Host opens the
   * {@link SalesforceAccountLinkModal} in response so the
   * scripted "Connect → Accounts Linked" choreography can play
   * out without the stage owning the modal.
   */
  onAccountLinkRequested?: () => void
  /**
   * Consume-once string the host can set to push a follow-up
   * Copilot bubble into the transcript without going through the
   * normal user-send → typing → reply flow.  Used by the End
   * User Setup Option B flow to land an "accounts are linked
   * and good to go!" Copilot bubble the moment the user closes
   * the SalesforceAccountLinkModal's success step.
   *
   * Twin of {@link pendingAutoFlow}: parent calls
   * {@link onFollowupNoticeConsumed} once the stage has
   * appended the bubble so subsequent re-renders don't loop.
   */
  pendingFollowupNotice?: string | null
  /** Called after the stage appends the followup notice. */
  onFollowupNoticeConsumed?: () => void
}

function newId() {
  return globalThis.crypto?.randomUUID?.() ?? `t-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function formatChatTime(ts: number) {
  return new Date(ts).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

/* -------------------------------------------------------------------------- */
/* Stage                                                                       */
/* -------------------------------------------------------------------------- */

export function CopilotStage({
  pendingAutoFlow,
  onAutoFlowConsumed,
  showAgentsSidebar = false,
  onAccountLinkRequested,
  pendingFollowupNotice,
  onFollowupNoticeConsumed,
}: Props = {}) {
  /*
   * `cardInlineEdit` — `gadesign` always ships the GA scope, so the
   * embedded record-summary card is unconditionally inline-editable.
   */
  const cardInlineEdit = true
  /*
   * Per-record override map mirroring the {@link ActivityStage}
   * pattern — every inline edit the seller commits inside an
   * embedded {@link SalesforceOpportunityUnfurlCard} lands here so
   * the next render of the same card (or a sibling render of the
   * same record elsewhere) picks up the new value without waiting
   * for a panel save.  Keyed by Opportunity `id`.
   */
  const [opportunityOverrides, setOpportunityOverrides] = useState<
    Record<string, Record<string, string>>
  >({})
  const [draft, setDraft] = useState('')
  const [transcript, setTranscript] = useState<ChatTurn[]>([])
  const [demoStep, setDemoStep] = useState<DemoStep>('idle')

  const taRef = useRef<HTMLTextAreaElement>(null)
  const transcriptEndRef = useRef<HTMLDivElement>(null)
  const pendingTimers = useRef<number[]>([])

  /**
   * Tracks the active demo-step's auto-type session so the
   * typewriter can be cancelled the moment the user starts editing
   * manually.
   *   - `playedScriptStepsRef` — set of demo steps whose script has
   *     already been auto-typed; prevents replays on re-focus.
   *   - `expectedTypewriterLengthRef` — length of the draft that the
   *     typewriter last set; if `setDraft` is called with a different
   *     length it must be the user typing, so we cancel the script.
   */
  const playedScriptStepsRef = useRef<Set<DemoStep>>(new Set())
  const expectedTypewriterLengthRef = useRef<number | null>(null)
  /**
   * Ref-mirror of `transcript` — read synchronously by
   * pending-update handlers that need to look up a turn's
   * payload by id BEFORE `setTranscript` has been committed on
   * the next render.  Consumed by
   * {@link confirmCloseDateUpdate} / {@link cancelCloseDateUpdate}
   * to route the inline-edit flow's pending-update turns (which
   * stash the fully-updated opportunity payload on
   * `updatedRecord`).  See VARIANT_DIVERGENCES.md row 54.
   */
  const transcriptRef = useRef<ChatTurn[]>([])
  transcriptRef.current = transcript
  /**
   * Ref-mirror of `draft` so `setTimeout` callbacks scheduled by
   * the MVP + Pilot auto-fire-after-response `useEffect` below can
   * read the LATEST composer contents when the timer fires (not
   * the stale closure value from the render that scheduled the
   * timer).  Assigned imperatively during render (cheap, no
   * `useEffect` overhead) so the ref stays in lock-step with
   * `draft` on every render pass.  Consumed only by the pre-fire
   * guard that skips the auto-fire when the user has started
   * typing manually during the delay window.  Mirrors the same
   * pattern in `OmegaChannelStage.tsx` (row 34).
   */
  const draftRef = useRef(draft)
  draftRef.current = draft

  /**
   * Latch keyed by `pendingAutoFlow` value so each auto-flow only
   * fires once per parent-set request. Resets when the parent clears
   * the prop (e.g. `null` → next non-null fires again).
   */
  const consumedAutoFlowRef = useRef<CopilotAutoFlow | null>(null)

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
   * `pendingAutoFlow`.  Latched by `consumedAutoFlowRef` so we don't
   * loop on subsequent renders.  StrictMode-safe: if a prior mount
   * queued the typewriter and the cleanup killed it, the next mount
   * re-fires it (`expectedTypewriterLengthRef.current === null` after
   * cleanup means the timer is gone and we should re-arm).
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
    if (pendingAutoFlow === 'pull-opportunities') {
      playTypewriter(PULL_OPPS_PROMPT)
    } else if (pendingAutoFlow === 'salesforce-account-link') {
      playTypewriter(HELP_ME_LOG_IN_PROMPT)
    }
    if (isFirstConsumption) {
      onAutoFlowConsumed?.()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingAutoFlow])

  /*
   * Consume-once follow-up notice — when the parent (TeamsChrome)
   * sets {@link Props.pendingFollowupNotice} we append a fresh
   * Copilot text bubble carrying that string, then call
   * {@link Props.onFollowupNoticeConsumed} so subsequent renders
   * don't loop.  StrictMode-safe via `consumedFollowupRef`
   * keyed on the notice string itself: if the parent re-sets the
   * same notice we don't double-append; if the parent fires a
   * different notice we let it through.  Today the only caller
   * is the End User Setup Option B success-step close
   * ("accounts are linked and good to go!").
   */
  const consumedFollowupRef = useRef<string | null>(null)
  useEffect(() => {
    if (!pendingFollowupNotice) {
      consumedFollowupRef.current = null
      return
    }
    if (consumedFollowupRef.current === pendingFollowupNotice) return
    consumedFollowupRef.current = pendingFollowupNotice
    setTranscript((prev) => [
      ...prev,
      {
        id: newId(),
        author: 'copilot',
        kind: 'text',
        body: pendingFollowupNotice,
        sentAt: Date.now(),
      },
    ])
    onFollowupNoticeConsumed?.()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingFollowupNotice])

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
        author: 'copilot',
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

  function playTypewriter(text: string) {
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
      }
    }
    const initial = window.setTimeout(tick, 220)
    pendingTimers.current.push(initial)
  }

  /**
   * Wrap the composer's `setDraft` so any value whose length doesn't
   * match what the typewriter just wrote is treated as a user
   * keystroke and cancels the in-flight script.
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
   * active.  Shared between the composer's `onFocus` and `onEnter`
   * (for the empty-composer case) so users can trigger the simulated
   * typing either way.
   */
  function maybeStartScriptedTypewriter() {
    if (draft.trim() !== '') return
    if (expectedTypewriterLengthRef.current !== null) return

    if (
      demoStep === 'after-pull-opportunities' &&
      !playedScriptStepsRef.current.has('after-pull-opportunities')
    ) {
      playedScriptStepsRef.current.add('after-pull-opportunities')
      playTypewriter(UPDATE_CLOSE_DATE_PROMPT)
    } else if (
      demoStep === 'after-close-date-update' &&
      !playedScriptStepsRef.current.has('after-close-date-update')
    ) {
      playedScriptStepsRef.current.add('after-close-date-update')
      playTypewriter(CREATE_OPPORTUNITY_PROMPT)
    }
  }


  /* ---------------------- send routing ---------------------- */

  function send(message?: string) {
    cancelTypewriter()
    const text = (message ?? draft).trim()
    if (!text) return
    setDraft('')

    if (text === PULL_OPPS_PROMPT) {
      runPullOppsFlow(text)
    } else if (text === UPDATE_CLOSE_DATE_PROMPT) {
      runUpdateCloseDateFlow(text)
    } else if (text === CREATE_OPPORTUNITY_PROMPT) {
      runCreateOpportunityFlow(text)
    } else if (text === HELP_ME_LOG_IN_PROMPT) {
      runHelpMeLogInFlow(text)
    } else {
      runGenericReplyFlow(text)
    }

    requestAnimationFrame(() => taRef.current?.focus())
  }

  /**
   * Step 1 — "pull all of our open opportunities".  Mirrors the
   * NW Sales Team channel's opening Agentforce turn: user prompt
   * lands, Copilot types for ~1.4s, then a bubble carrying the
   * 18-row {@link AgentforceOpportunitiesListCard} replaces the
   * typing indicator.  Rows are intentionally unwired so the card
   * reads as a snapshot only — side-panel deep dives stay scoped
   * to the GA experience.
   */
  function runPullOppsFlow(text: string) {
    appendUserText(text)
    const typingId = appendTyping({
      thinkingLabels: AGENTFORCE_FLOW_LABELS.pullOpportunities,
      thinkingSequential: true,
    })
    const timer = window.setTimeout(() => {
      replaceTurn(typingId, {
        id: typingId,
        author: 'copilot',
        kind: 'opportunities-card',
        body: PULL_OPPS_REPLY,
        opportunities: NW_OPEN_OPPORTUNITIES,
        sentAt: Date.now(),
      })
      setDemoStep('after-pull-opportunities')
    }, randomAgentforceThinkDelayMs('primary'))
    pendingTimers.current.push(timer)
  }

  /**
   * Step 2 — "@agentforce update the close date for Assurity …".
   *
   * Two-turn confirmation flow (mirrors the matching slot on the
   * `SalesforceAppAgentforceChatPanel` / `OmegaChannelStage`
   * MVP surfaces so the write-confirmation gesture stays
   * consistent across all three Demo Links iterations):
   *
   *   1. Copilot types for ~1.3s, then a turn carrying the intro
   *      line + a {@link SalesforcePendingUpdateCard} diffing the
   *      single field about to change (Close Date → Oct 5, 2026)
   *      + Cancel / Confirm Update CTAs replaces the typing
   *      indicator.
   *   2. Confirm hands off to {@link confirmCloseDateUpdate}
   *      which swaps the pending turn for a typing indicator →
   *      post-write success turn (`SalesforceOpportunityUnfurlCard`
   *      with the patched record).  Cancel hands off to
   *      {@link cancelCloseDateUpdate} which swaps the turn for
   *      a brief "no changes made" acknowledgement.
   */
  function runUpdateCloseDateFlow(text: string) {
    appendUserText(text)
    const typingId = appendTyping({
      thinkingLabels: AGENTFORCE_FLOW_LABELS.updateRecord,
      thinkingSequential: true,
    })
    const timer = window.setTimeout(() => {
      replaceTurn(typingId, {
        id: typingId,
        author: 'copilot',
        kind: 'pending-update-card',
        bodyNode: (
          <>
            I&apos;ll update the following fields on{' '}
            <span className="font-semibold">Assurity - New Business</span>. Please confirm:
          </>
        ),
        recordName: 'Assurity - New Business',
        recordType: 'Opportunity',
        iconUrl: opportunityIconUrl,
        fields: [{ label: 'Close Date', value: 'Oct 5, 2026' }],
        sentAt: Date.now(),
      })
      /*
       * Demo position bumps to `after-close-date-update` only
       * once the user confirms the write — see
       * `confirmCloseDateUpdate`.  Leaving it on
       * `before-update-close-date` here keeps the
       * empty-Enter typewriter from re-arming a third scripted
       * prompt mid-confirmation.
       */
    }, randomAgentforceThinkDelayMs('primary'))
    pendingTimers.current.push(timer)
  }

  /**
   * `Confirm Update` handler for the pending close-date turn —
   * swaps the turn for a typing indicator and, after a short
   * delay, replaces it with the post-write success turn
   * (`SalesforceOpportunityUnfurlCard` re-rendering the Assurity
   * record with the new "Oct 5, 2026" close date).
   */
  function confirmCloseDateUpdate(turnId: string) {
    /*
      Look up the pending turn BEFORE swapping it for a typing
      indicator — we need `updatedRecord` (when present) to
      route the confirmation.  The scripted close-date flow
      leaves it undefined and we fall back to the hardcoded
      Assurity success below; the June '26 inline-edit flow sets
      it and we render the updated record instead.  Reads
      directly from `transcriptRef` so the lookup is synchronous
      (state-batching-safe).
    */
    const pendingTurn = transcriptRef.current.find((t) => t.id === turnId)
    const updatedRecord =
      pendingTurn?.kind === 'pending-update-card' ? pendingTurn.updatedRecord : undefined
    const scriptedRecordName =
      pendingTurn?.kind === 'pending-update-card' ? pendingTurn.recordName : undefined

    replaceTurn(turnId, {
      id: turnId,
      author: 'copilot',
      kind: 'typing',
      sentAt: Date.now(),
      thinkingLabels: AGENTFORCE_FLOW_LABELS.updateRecord,
      thinkingSequential: true,
    })

    /*
     * `timer` keeps its historical fixed 1300ms delay (rather
     * than swapping in `randomAgentforceThinkDelayMs`) because
     * this beat is a user-triggered pending-update confirm —
     * the seller just clicked Confirm and expects a snappy
     * commit, not a 5-7s "thinking" roll.  Same carve-out
     * applies in `OmegaChannelStage`'s
     * `confirmAgentforceCloseDateUpdate`.
     */
    const timer = window.setTimeout(() => {
      /*
        Two branches — matches the pattern in
        `SalesforceAppAgentforceChatPanel.confirmCloseDateUpdate`
        and `OmegaChannelStage.confirmAgentforceCloseDateUpdate`
        so all three MVP surfaces route the same way:
          - `updatedRecord` set (inline-edit flow) — render the
            passed record straight into an
            `opportunity-record-card` turn, with the record name
            spliced into the confirmation copy so the success
            turn reads "Done! I've updated <name>." (matches
            the `June_MVP_Record_Edit_Confirmed` reference).
          - `updatedRecord` unset (legacy scripted close-date
            flow) — fall back to the hardcoded Assurity success
            we've shipped since the MVP prototype landed.
      */
      if (updatedRecord) {
        replaceTurn(turnId, {
          id: turnId,
          author: 'copilot',
          kind: 'opportunity-record-card',
          bodyNode: (
            <>
              Done! I&apos;ve updated{' '}
              <span className="font-semibold">
                {scriptedRecordName ?? updatedRecord.name}
              </span>
              . Here&apos;s the updated record:
            </>
          ),
          opportunity: updatedRecord,
          sentAt: Date.now(),
        })
      } else {
        replaceTurn(turnId, {
          id: turnId,
          author: 'copilot',
          kind: 'opportunity-record-card',
          /*
            Record name renders inline-bold via `bodyNode` so the
            "Assurity - New Business" reference reads as a strong
            emphasis anchor — same treatment the reveal-record
            flow uses for the clicked Name.  Plain `body` fallback
            omitted (the bodyNode path takes precedence in the
            renderer).
          */
          bodyNode: (
            <>
              Done! I&apos;ve updated{' '}
              <span className="font-semibold">Assurity - New Business</span>. Here&apos;s the updated record:
            </>
          ),
          opportunity: ASSURITY_OPPORTUNITY_UPDATED,
          sentAt: Date.now(),
        })
        /*
         * Advance the demo step only on the scripted branch —
         * the inline-edit flow is user-initiated so it doesn't
         * own the demo-step machine.
         */
        setDemoStep('after-close-date-update')
      }
    }, 1300)
    pendingTimers.current.push(timer)
  }

  /**
   * `Cancel` handler for the pending close-date turn — swaps the
   * turn for a brief acknowledgement so the cancellation is
   * reflected in the transcript without leaving the
   * partial-record card behind as a half-finished affordance.
   */
  function cancelCloseDateUpdate(turnId: string) {
    /*
      Same routing lookup as `confirmCloseDateUpdate` — the
      cancellation copy needs the correct record name when the
      pending write came from the inline-edit flow (not always
      Assurity).  `demoStep` advancement is scripted-only.
    */
    const pendingTurn = transcriptRef.current.find((t) => t.id === turnId)
    const isPendingUpdate = pendingTurn?.kind === 'pending-update-card'
    const cancelledRecordName = isPendingUpdate
      ? pendingTurn.recordName
      : 'Assurity - New Business'
    const isScriptedFlow = isPendingUpdate ? pendingTurn.updatedRecord === undefined : true

    replaceTurn(turnId, {
      id: turnId,
      author: 'copilot',
      kind: 'text',
      body: `No problem — I won\u2019t update ${cancelledRecordName}. Let me know if you change your mind.`,
      bodyNode: (
        <>
          No problem — I won&apos;t update{' '}
          <span className="font-semibold">{cancelledRecordName}</span>. Let me know if you change your mind.
        </>
      ),
      sentAt: Date.now(),
    })
    if (isScriptedFlow) {
      setDemoStep('after-close-date-update')
    }
  }

  /**
   * Step 3 — "Create a new opportunity called Acme Corp - Q3
   * extension, …".
   *
   * Bookend prompt for the MVP script: after the close-date
   * write resolves, the empty-Enter typewriter types out the
   * detailed single-shot create prompt
   * ({@link CREATE_OPPORTUNITY_PROMPT}, Name + Stage + Close
   * Date + Account + Amount inline).  When sent, Copilot types
   * for ~2.2s and replies with the post-create success bubble:
   *
   *   - Confirmation line ("Done! I've created **Acme Corp -
   *     Q3 extension**. Here's the new record:") with the
   *     record name rendered inline-bold via `bodyNode`.
   *   - Embedded `SalesforceOpportunityUnfurlCard` (rendered
   *     by the `opportunity-record-card` turn-kind branch in
   *     `CopilotMessageGroup`) carrying the newly-created
   *     {@link ACME_OPPORTUNITY_CREATED} record — `mvpChrome`
   *     is already wired on that branch, so the card picks up
   *     the inset header divider, brand-link owner, and
   *     open-in-salesforce footer to match the close-date
   *     update success bubble that precedes it.
   *
   * No two-step confirmation here — the user already
   * volunteered every required field inline, so the create is
   * treated as a deterministic commit.
   */
  function runCreateOpportunityFlow(text: string) {
    appendUserText(text)
    const typingId = appendTyping({
      thinkingLabels: AGENTFORCE_FLOW_LABELS.createRecord,
      thinkingSequential: true,
    })
    const timer = window.setTimeout(() => {
      replaceTurn(typingId, {
        id: typingId,
        author: 'copilot',
        kind: 'opportunity-record-card',
        bodyNode: (
          <>
            Done! I&apos;ve created{' '}
            <span className="font-semibold">Acme Corp - Q3 extension</span>. Here&apos;s the new record:
          </>
        ),
        opportunity: ACME_OPPORTUNITY_CREATED,
        sentAt: Date.now(),
      })
      setDemoStep('after-create-opportunity')
    }, randomAgentforceThinkDelayMs('primary'))
    pendingTimers.current.push(timer)
  }

  /**
   * "End User Setup in Teams (Option B)" handler — fires when the
   * user sends the {@link HELP_ME_LOG_IN_PROMPT} prompt typed by
   * the `'salesforce-account-link'` auto-flow.  Two things land:
   *
   *   1. A short Copilot acknowledgement bubble
   *      ({@link HELP_ME_LOG_IN_REPLY}) so the transcript reads
   *      as a real exchange rather than a one-sided prompt.
   *   2. The parent-supplied {@link Props.onAccountLinkRequested}
   *      callback fires — host opens the
   *      {@link SalesforceAccountLinkModal} (Connect → Success
   *      two-step flow).  Modal lifecycle stays with the host
   *      so the stage doesn't accumulate modal-state ownership.
   *
   * Demo step advances to `after-account-link-request` so any
   * follow-up scripted prompts (none today) can branch on it.
   */
  function runHelpMeLogInFlow(text: string) {
    appendUserText(text)
    /*
     * Uses the shared "delegate to a specialist" flow labels
     * because this beat is a hand-off to the account-link modal
     * (Copilot's not actually answering — it's routing to a
     * specialist affordance).  Follows the sequential
     * narration convention so the labels read in order and hold
     * on the "Almost ready…" beat until the modal opens.
     */
    const typingId = appendTyping({
      thinkingLabels: AGENTFORCE_FLOW_LABELS.delegateTask,
      thinkingSequential: true,
    })
    const timer = window.setTimeout(() => {
      replaceTurn(typingId, {
        id: typingId,
        author: 'copilot',
        kind: 'text',
        body: HELP_ME_LOG_IN_REPLY,
        sentAt: Date.now(),
      })
      setDemoStep('after-account-link-request')
      onAccountLinkRequested?.()
    }, randomAgentforceThinkDelayMs('primary'))
    pendingTimers.current.push(timer)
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
        author: 'copilot',
        kind: 'text',
        body:
          'Working on it… (Copilot is a prototype surface — responses are stubbed in this build.)',
        sentAt: Date.now(),
      })
    }, randomAgentforceThinkDelayMs('primary'))
    pendingTimers.current.push(timer)
  }

  /**
   * Click handler for the embedded
   * {@link AgentforceOpportunitiesListCard}'s Name column —
   * appends a fresh Copilot turn below the listview that carries
   * the clicked opportunity's record card.  Matches the "render
   * in a separate message below" pattern the user spec'd for the
   * MVP Agentforce-chat flows so the right-rail detail panel
   * stays gated to GA.
   *
   * Each reveal lands as a new turn (no de-dupe) so the demoer
   * can sequence multiple records — keeps the transcript honest
   * about which row was just inspected.  The card itself stays
   * inline (no `onOpenDetail` wiring) and `disableAccountLink`
   * already strips the Account hyperlink for MVP rendering.
   */
  function revealOpportunityRecord(opp: SalesListOpportunity) {
    const typingId = appendTyping({
      thinkingLabels: AGENTFORCE_FLOW_LABELS.revealRecord,
      thinkingSequential: true,
    })
    /*
     * `timer` keeps its historical fixed 1200ms delay because
     * this beat is a user-triggered row-click reveal — the
     * seller just clicked a row in the opportunities list and
     * expects the record card to snap in, not a 5-7s roll.
     * Same carve-out applies in
     * `OmegaChannelStage.revealOpportunityRecord`.
     */
    const timer = window.setTimeout(() => {
      replaceTurn(typingId, {
        id: typingId,
        author: 'copilot',
        kind: 'opportunity-record-card',
        bodyNode: (
          <>
            Here are the details for{' '}
            <span className="font-semibold">{opp.name}</span>.
          </>
        ),
        opportunity: opp.panel,
        sentAt: Date.now(),
      })
    }, 1200)
    pendingTimers.current.push(timer)
  }

  const hasTranscript = transcript.length > 0

  /*
   * Layout switches between two shapes:
   *
   *   - showAgentsSidebar = false (default) — main stage only
   *     (`<main>` directly). Used by the bare-hero demos like
   *     MVP "Agentforce Chat • In Copilot".
   *   - showAgentsSidebar = true — wrap the main stage inside a
   *     horizontal flex row with the Copilot agents sidebar to
   *     the left.  Used by "End User Setup in Teams (Option B)"
   *     so the seller sees the full M365 Copilot product chrome
   *     while talking to the Agentforce agent.
   *
   * The main-stage body is rendered as a shared variable so
   * both branches stay in lock-step on the underlying transcript
   * / hero rendering.
   */
  const mainStage = (
    <main
      className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-[#fafafa]"
      data-name="CopilotStage"
      aria-label="Microsoft Copilot"
    >
      <CopilotTopBar />

      {hasTranscript ? (
        <TranscriptView
          turns={transcript}
          transcriptEndRef={transcriptEndRef}
          draft={draft}
          setDraft={setDraftFromComposer}
          onSend={() => send()}
          onFocus={maybeStartScriptedTypewriter}
          onEmptyEnter={maybeStartScriptedTypewriter}
          taRef={taRef}
          onSelectOpportunity={revealOpportunityRecord}
          onConfirmPendingUpdate={confirmCloseDateUpdate}
          onCancelPendingUpdate={cancelCloseDateUpdate}
          opportunityOverrides={opportunityOverrides}
        />
      ) : (
        <EmptyHeroView
          draft={draft}
          setDraft={setDraftFromComposer}
          onSend={() => send()}
          onPickSuggestion={(s) => send(s)}
          onFocus={maybeStartScriptedTypewriter}
          onEmptyEnter={maybeStartScriptedTypewriter}
          taRef={taRef}
        />
      )}
    </main>
  )

  const inlineEditScopeValue = {
    inlineEditable: cardInlineEdit,
    onLiveEdit: (recordId: string, patch: Record<string, string>) =>
      setOpportunityOverrides((prev) => ({
        ...prev,
        [recordId]: { ...(prev[recordId] ?? {}), ...patch },
      })),
  }

  /*
   * Jun 22 design call — wrap the Copilot stage in the inline-edit
   * scope provider so every embedded
   * `SalesforceOpportunityUnfurlCard` inside the transcript picks
   * up the per-field click-to-edit affordance.  CopilotStage
   * already omits `onOpenDetail` on its cards (MVP rule, no
   * right-rail), so the only behavior the provider adds is the
   * inline editor itself.
   */
  if (!showAgentsSidebar) {
    return (
      <InlineEditScopeProvider value={inlineEditScopeValue}>
        {mainStage}
      </InlineEditScopeProvider>
    )
  }

  return (
    <InlineEditScopeProvider value={inlineEditScopeValue}>
      <div className="flex min-h-0 min-w-0 flex-1 overflow-hidden bg-[#fafafa]">
        <CopilotAgentsSidebar />
        {mainStage}
      </div>
    </InlineEditScopeProvider>
  )
}

/* -------------------------------------------------------------------------- */
/* Empty hero (no transcript yet)                                              */
/* -------------------------------------------------------------------------- */

function EmptyHeroView({
  draft,
  setDraft,
  onSend,
  onPickSuggestion,
  onFocus,
  onEmptyEnter,
  taRef,
}: {
  draft: string
  setDraft: (v: string) => void
  onSend: () => void
  onPickSuggestion: (label: string) => void
  onFocus?: () => void
  onEmptyEnter?: () => void
  taRef: React.RefObject<HTMLTextAreaElement | null>
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-6">
      <div className="flex w-full max-w-[720px] flex-1 flex-col items-center justify-center pb-24">
        <h1 className="mb-8 text-center text-[28px] font-semibold leading-9 text-[#242424]">
          Welcome, how can I help?
        </h1>

        <CopilotComposer
          draft={draft}
          setDraft={setDraft}
          onSend={onSend}
          onFocus={onFocus}
          onEmptyEnter={onEmptyEnter}
          taRef={taRef}
        />

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {SUGGESTIONS_HERO.map((label) => (
            <SuggestionChip
              key={label}
              label={label}
              onClick={() => onPickSuggestion(label)}
            />
          ))}
          {SUGGESTION_CHIPS.length > 0 ? null : null}
          <button
            type="button"
            aria-label="More suggestions"
            className="flex h-8 items-center justify-center rounded-full border border-[#e0e0e0] bg-white px-3 text-[12px] font-medium leading-4 text-teams-text-primary shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-[#f5f5f5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
          >
            <MoreHorizontal24Regular className="size-4 text-teams-text-secondary" />
          </button>
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Transcript view (after first turn)                                          */
/* -------------------------------------------------------------------------- */

function TranscriptView({
  turns,
  transcriptEndRef,
  draft,
  setDraft,
  onSend,
  onFocus,
  onEmptyEnter,
  taRef,
  onSelectOpportunity,
  onConfirmPendingUpdate,
  onCancelPendingUpdate,
  opportunityOverrides,
}: {
  turns: ChatTurn[]
  transcriptEndRef: React.RefObject<HTMLDivElement | null>
  draft: string
  setDraft: (v: string) => void
  onSend: () => void
  onFocus?: () => void
  onEmptyEnter?: () => void
  taRef: React.RefObject<HTMLTextAreaElement | null>
  /**
   * Click handler for the Name column of the embedded
   * `AgentforceOpportunitiesListCard`.  When set, the Name renders
   * as a hyperlink and clicking it tells the parent to append a
   * follow-up Copilot turn carrying the clicked record's adaptive
   * card — the MVP "reveal a record as a new message below"
   * pattern (no right-rail side panel).
   */
  onSelectOpportunity?: (opp: SalesListOpportunity) => void
  /**
   * `Confirm Update` / `Cancel` handlers for the two-step
   * write-confirmation turn.  Confirm swaps the pending turn
   * for a typing indicator → post-write success turn; Cancel
   * replaces it with a brief "no changes made" acknowledgement.
   */
  onConfirmPendingUpdate?: (turnId: string) => void
  onCancelPendingUpdate?: (turnId: string) => void
  /**
   * Per-record inline-edit overrides (Jun 22) forwarded down to
   * {@link CopilotMessageGroup} so the embedded record cards
   * pick up live edits across re-renders.
   */
  opportunityOverrides?: Record<string, Record<string, string>>
}) {
  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-6">
        <div className="mx-auto flex w-full max-w-[820px] flex-1 flex-col pb-6 pt-6">
          <ul className="flex flex-col gap-4" aria-label="Conversation">
            {turns.map((turn) => (
              <li key={turn.id} data-turn-id={turn.id}>
                {turn.author === 'you' ? (
                  <UserMessageGroup turn={turn} />
                ) : (
                  <CopilotMessageGroup
                    turn={turn}
                    onSelectOpportunity={onSelectOpportunity}
                    onConfirmPendingUpdate={onConfirmPendingUpdate}
                    onCancelPendingUpdate={onCancelPendingUpdate}
                    opportunityOverrides={opportunityOverrides}
                  />
                )}
              </li>
            ))}
          </ul>
          <div ref={transcriptEndRef} aria-hidden />
        </div>
      </div>

      <div className="shrink-0 px-6 pb-6 pt-2">
        <div className="mx-auto w-full max-w-[820px]">
          <CopilotComposer
            draft={draft}
            setDraft={setDraft}
            onSend={onSend}
            onFocus={onFocus}
            onEmptyEnter={onEmptyEnter}
            taRef={taRef}
          />
        </div>
      </div>
    </>
  )
}

/* -------------------------------------------------------------------------- */
/* Message groups                                                              */
/* -------------------------------------------------------------------------- */

function UserMessageGroup({
  turn,
}: {
  turn: Extract<ChatTurn, { author: 'you' }>
}) {
  return (
    <div className="flex min-w-0">
      <div className="flex min-w-0 flex-1 flex-col items-end">
        <p className="mb-1 text-xs text-teams-text-secondary">
          <span className="font-semibold text-teams-text-primary">You</span>
          {' \u00b7 '}
          {formatChatTime(turn.sentAt)}
        </p>
        <div className="min-w-0 max-w-[min(85%,28rem)] self-end">
          <div className="rounded-2xl rounded-br-md bg-[#e8ebfa] px-4 py-3 text-teams-text-primary">
            <p className="whitespace-pre-wrap text-[13px] leading-[18px] text-teams-text-primary">
              {turn.body}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function CopilotMessageGroup({
  turn,
  onSelectOpportunity,
  onConfirmPendingUpdate,
  onCancelPendingUpdate,
  opportunityOverrides,
}: {
  turn: Extract<ChatTurn, { author: 'copilot' }>
  onSelectOpportunity?: (opp: SalesListOpportunity) => void
  onConfirmPendingUpdate?: (turnId: string) => void
  onCancelPendingUpdate?: (turnId: string) => void
  /**
   * Per-record patch map fed by the Jun 22 inline-edit firehose —
   * merged into the embedded `SalesforceOpportunityUnfurlCard`'s
   * `opportunity` so committed edits survive across re-renders
   * (the card's internal `usePanelEdits` state would otherwise
   * reset whenever the surrounding transcript scrolls / re-keys).
   * Keyed by Opportunity `id`; empty when no inline edits have
   * been committed.
   */
  opportunityOverrides?: Record<string, Record<string, string>>
}) {
  /*
   * Inline-edit scope (Jun 22 design call) — read from the
   * `InlineEditScopeProvider` hoisted at the
   * {@link CopilotStage} root so every embedded record card in
   * the transcript can opt into per-field click-to-edit without
   * threading explicit props through the message-group chain.
   */
  const inlineEditScope = useInlineEditScope()
  /*
   * Agentforce thinking swap — see `./agentforceThinking` for
   * the shared spec + opt-in variant set (`pilot` + `gadesign` +
   * `productdesign` as of row 62).  When the swap fires on this
   * typing turn, keep the meta line + `mt-5` avatar so the row
   * still reads like a resting Copilot message (with the
   * shimmering label + sparkles standing in for the bubble body).
   * Non-opted-in typing turns hide the meta line and use `mt-1`
   * so the avatar lines up with the three-dot indicator.
   */
  const isAgentforceThinking = shouldRenderAgentforceThinking(
    turn.kind === 'typing',
    turn.author === 'copilot',
  )
  const avatarTopClass =
    turn.kind === 'typing' && !isAgentforceThinking ? 'mt-1' : 'mt-5'

  /*
   * Bubble width cap: the opportunities-list adaptive card has its
   * own internal `max-w-[640px]` chrome, so the bubble needs to
   * grow past the canonical 640px ceiling (plus padding) to render
   * the card without horizontal clipping. The pending-update
   * confirmation card is narrower (`max-w-[560px]`) but still
   * benefits from the standard cap so the intro line + card stack
   * read comfortably. Other branches keep the canonical
   * chat-bubble width.
   */
  const bubbleMaxWidthClass =
    turn.kind === 'opportunities-card'
      ? 'max-w-[min(95%,720px)]'
      : 'max-w-[min(95%,640px)]'

  /*
   * Meta line — "Copilot · <time>".  Rendered above every
   * non-typing bubble, plus above the Agentforce thinking
   * indicator so those rows still read like a resting Copilot
   * message.  Legacy three-dot typing rows omit it (see the
   * gate below) so the bubble hugs the avatar.
   */
  const metaLine = (
    <p className="mb-1 text-xs text-teams-text-secondary">
      <span className="font-semibold text-teams-text-primary">Copilot</span>
      {' \u00b7 '}
      {formatChatTime(turn.sentAt)}
    </p>
  )

  return (
    <div className="flex min-w-0 gap-2">
      <CopilotAvatar topClass={avatarTopClass} />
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
            <div className={`min-w-0 ${bubbleMaxWidthClass} self-start`}>
              <div className="rounded-2xl rounded-bl-md bg-white px-4 py-3 text-teams-text-primary shadow-[0_1px_2px_rgb(0_0_0/0.06)]">
                {turn.kind === 'text' ? (
                  <p className="text-[13px] leading-[18px] text-teams-text-primary">
                    {/*
                      Prefer pre-rendered `bodyNode` (used by
                      bubbles that need inline emphasis like the
                      cancel acknowledgement bolding the
                      Assurity record name) over plain `body`.
                      Falls back to `body` for screen readers +
                      bubbles that don't ship rich content.
                    */}
                    {turn.bodyNode ?? turn.body}
                  </p>
                ) : turn.kind === 'opportunities-card' ? (
                  <>
                    {turn.body ? (
                      <p className="text-[13px] leading-[18px] text-teams-text-primary">
                        {turn.body}
                      </p>
                    ) : null}
                    <div
                      className={`min-w-0 ${turn.body ? 'mt-3 border-t border-teams-border-subtle pt-3' : ''}`}
                    >
                      {/*
                        Row clicks (Name column) call the
                        parent-supplied reveal handler, which
                        appends a follow-up Copilot turn carrying
                        the clicked record's adaptive card —
                        replacing the GA right-rail side-panel
                        pattern with a chat-native "render in a
                        separate message below" reveal.  The
                        column-header chrome is simplified via
                        `compactHeader` to match the Teams
                        record-listview reference for the MVP
                        Agentforce-chat flows.
                      */}
                      <AgentforceOpportunitiesListCard
                        opportunities={turn.opportunities}
                        attributionUpdatedAt={formatChatTime(turn.sentAt)}
                        onSelectOpportunity={onSelectOpportunity}
                        compactHeader
                      />
                    </div>
                  </>
                ) : turn.kind === 'pending-update-card' ? (
                  (() => {
                    const bodyContent: ReactNode = turn.bodyNode ?? turn.body
                    return (
                      <>
                        {bodyContent ? (
                          <p className="text-[13px] leading-[18px] text-teams-text-primary">
                            {bodyContent}
                          </p>
                        ) : null}
                        <div className={`min-w-0 ${bodyContent ? 'mt-3' : ''}`}>
                          {/*
                            Cancel / Confirm Update CTAs hand off
                            to the parent stage which (a) swaps
                            the turn for a typing indicator →
                            post-write success turn (Confirm) or
                            (b) replaces it with a brief "no
                            changes made" acknowledgement
                            (Cancel).
                          */}
                          <SalesforcePendingUpdateCard
                            recordName={turn.recordName}
                            recordType={turn.recordType}
                            iconUrl={turn.iconUrl}
                            fields={turn.fields}
                            onConfirm={() => onConfirmPendingUpdate?.(turn.id)}
                            onCancel={() => onCancelPendingUpdate?.(turn.id)}
                          />
                        </div>
                      </>
                    )
                  })()
                ) : (
                  /* opportunity-record-card */
                  (() => {
                    /*
                     * Prefer pre-rendered `bodyNode` (used by the
                     * reveal-record turn to bold the clicked opp
                     * name inline) over plain `body`.
                     */
                    const bodyContent: ReactNode = turn.bodyNode ?? turn.body
                    return (
                      <>
                        {bodyContent ? (
                          <p className="text-[13px] leading-[18px] text-teams-text-primary">
                            {bodyContent}
                          </p>
                        ) : null}
                        <div
                          className={`min-w-0 ${bodyContent ? 'mt-3 border-t border-teams-border-subtle pt-3' : ''}`}
                        >
                          {/*
                            Renders the canonical
                            {@link SalesforceOpportunityUnfurlCard}
                            with `mvpChrome` + `stackedFields` +
                            `disableAccountLink`.  `onOpenDetail`
                            intentionally omitted — "no right-rail"
                            rule.
                          */}
                          <SalesforceOpportunityUnfurlCard
                            opportunity={
                              opportunityOverrides?.[turn.opportunity.id]
                                ? applyOpportunityPatch(
                                    turn.opportunity,
                                    opportunityOverrides[turn.opportunity.id],
                                  )
                                : turn.opportunity
                            }
                            layout="adaptive"
                            stackedFields
                            disableAccountLink
                            mvpChrome
                            attributionUpdatedAt={formatChatTime(turn.sentAt)}
                            /*
                             * Inline editing on the Copilot record-
                             * summary card (Jun 22 design call) —
                             * commits flow through the inline-edit
                             * scope context's `onLiveEdit` so the
                             * parent stage's `opportunityOverrides`
                             * absorbs every patch and the card re-
                             * reads from the merged record on every
                             * render (survives transcript scroll /
                             * re-key).
                             */
                            inlineEditable={inlineEditScope.inlineEditable}
                            onLiveEdit={
                              inlineEditScope.onLiveEdit
                                ? (patch) =>
                                    inlineEditScope.onLiveEdit!(
                                      turn.opportunity.id,
                                      patch,
                                    )
                                : undefined
                            }
                          />
                        </div>
                      </>
                    )
                  })()
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function CopilotAvatar({ topClass = 'mt-1' }: { topClass?: string }) {
  return (
    <div
      className={`${topClass} grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#7B83EB] to-[#5b62d4] text-white shadow-[0_1px_2px_rgb(0_0_0/0.08)]`}
      aria-hidden
    >
      <Sparkle24Regular className="size-5" />
    </div>
  )
}

function TypingBubble() {
  return (
    <div
      className="inline-flex items-center gap-1 self-start rounded-2xl rounded-bl-md bg-white px-4 py-3 shadow-[0_1px_2px_rgb(0_0_0/0.06)]"
      role="status"
      aria-label="Copilot is typing"
    >
      <span className="size-1.5 animate-bounce rounded-full bg-[#9b9b9b] [animation-delay:-0.3s]" />
      <span className="size-1.5 animate-bounce rounded-full bg-[#9b9b9b] [animation-delay:-0.15s]" />
      <span className="size-1.5 animate-bounce rounded-full bg-[#9b9b9b]" />
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Top bar                                                                    */
/* -------------------------------------------------------------------------- */

function CopilotTopBar() {
  return (
    <header
      className="flex h-12 shrink-0 items-center justify-between gap-2 px-4"
      aria-label="Copilot toolbar"
    >
      <button
        type="button"
        aria-label="Toggle sidebar"
        className="flex size-8 items-center justify-center rounded hover:bg-black/[0.05] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
      >
        <PanelLeft24Regular className="size-5 text-teams-text-secondary" />
      </button>

      <div className="flex items-center gap-2">
        <ToolbarSelect label="Auto" />
        <ToolbarComposeSplitButton />
        <button
          type="button"
          className="inline-flex h-8 items-center rounded-md border border-[#e0e0e0] bg-white px-3 text-[12px] font-semibold leading-4 text-teams-text-primary shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-[#fafafa] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
        >
          Upgrade Copilot
        </button>
        <button
          type="button"
          aria-label="Privacy & security"
          className="flex size-8 items-center justify-center rounded hover:bg-black/[0.05] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
        >
          <ShieldCheckmark24Regular className="size-5 text-[#107c41]" />
        </button>
        <button
          type="button"
          aria-label="More options"
          className="flex size-8 items-center justify-center rounded hover:bg-black/[0.05] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
        >
          <MoreHorizontal24Regular className="size-5 text-teams-text-secondary" />
        </button>
      </div>
    </header>
  )
}

function ToolbarSelect({ label }: { label: string }) {
  return (
    <button
      type="button"
      className="inline-flex h-8 items-center gap-1 rounded-md border border-[#e0e0e0] bg-white px-2.5 text-[12px] font-medium leading-4 text-teams-text-primary shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-[#fafafa] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
    >
      <span>{label}</span>
      <ChevronDown16Regular className="size-3 text-teams-text-secondary" />
    </button>
  )
}

/**
 * Split button — purple primary "Compose" action paired with a
 * matching purple chevron sub-button. Mirrors the Copilot toolbar
 * primary affordance from the screenshot.
 */
function ToolbarComposeSplitButton() {
  return (
    <span className="inline-flex h-8 items-center overflow-hidden rounded-md shadow-[0_1px_2px_rgb(0_0_0/0.06)]">
      <button
        type="button"
        aria-label="New chat"
        className="flex h-8 items-center justify-center bg-teams-brand px-2 text-white hover:bg-[#4f53b3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white/70"
      >
        <Compose24Regular className="size-5" />
      </button>
      <span className="h-5 w-px bg-white/30" aria-hidden />
      <button
        type="button"
        aria-label="More compose options"
        className="flex h-8 items-center justify-center bg-teams-brand px-1.5 text-white hover:bg-[#4f53b3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white/70"
      >
        <ChevronDown16Regular className="size-3.5" />
      </button>
    </span>
  )
}

/* -------------------------------------------------------------------------- */
/* Composer                                                                   */
/* -------------------------------------------------------------------------- */

function CopilotComposer({
  draft,
  setDraft,
  onSend,
  onFocus,
  onEmptyEnter,
  taRef,
}: {
  draft: string
  setDraft: (v: string) => void
  onSend: () => void
  onFocus?: () => void
  onEmptyEnter?: () => void
  taRef: React.RefObject<HTMLTextAreaElement | null>
}) {
  return (
    <div className="w-full max-w-[640px] mx-auto">
      <label className="sr-only" htmlFor="copilot-composer">
        Message Copilot
      </label>
      <div className="rounded-2xl border border-[#e0e0e0] bg-white px-4 pt-3 pb-2 shadow-[0_2px_8px_rgb(0_0_0/0.06)] focus-within:border-teams-brand">
        <textarea
          id="copilot-composer"
          ref={taRef}
          rows={1}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onFocus={onFocus}
          onInput={(e) => {
            const el = e.currentTarget
            el.style.height = 'auto'
            el.style.height = `${Math.min(el.scrollHeight, 160)}px`
          }}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' || e.shiftKey) return
            e.preventDefault()
            if (!draft.trim() && onEmptyEnter) {
              onEmptyEnter()
              return
            }
            onSend()
          }}
          placeholder="Message Copilot"
          className="block max-h-[160px] min-h-[24px] w-full resize-none border-0 bg-transparent text-[14px] leading-5 text-teams-text-primary outline-none placeholder:text-teams-text-secondary"
        />
        <div className="mt-2 flex items-center justify-between">
          <button
            type="button"
            aria-label="Add attachment"
            className="flex size-8 items-center justify-center rounded-full text-teams-text-secondary hover:bg-black/[0.05] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
          >
            <Add24Regular className="size-5" />
          </button>
          <button
            type="button"
            aria-label="Voice input"
            className="flex size-8 items-center justify-center rounded-full text-teams-text-secondary hover:bg-black/[0.05] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
          >
            <Mic24Regular className="size-5" />
          </button>
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Suggestion chip                                                            */
/* -------------------------------------------------------------------------- */

function SuggestionChip({
  label,
  onClick,
}: {
  label: string
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-8 items-center rounded-full border border-[#e0e0e0] bg-white px-4 text-[12px] font-medium leading-4 text-teams-text-primary shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-[#f5f5f5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
    >
      {label}
    </button>
  )
}

/* -------------------------------------------------------------------------- */
/* Agents sidebar                                                              */
/* -------------------------------------------------------------------------- */

/**
 * Left rail rendered alongside the main stage when
 * {@link Props.showAgentsSidebar} is true.  Pixel-ports the M365
 * Copilot product chrome from the spec screenshot:
 *
 *   ┌─────────────────────────┐
 *   │ M365 Copilot       [⊟]  │
 *   │ ─────────────────────── │
 *   │ ●  New chat             │
 *   │                         │
 *   │ Agents                  │
 *   │ M  Microsoft 365 Admin  │
 *   │ ☁  Agentforce      ←    │  (selected, brand bg)
 *   │ M  Miro                 │
 *   │ J  Jira Cloud           │
 *   │ C  Canva                │
 *   │ D  Dropbox              │
 *   │ All agents              │
 *   │ Create agent            │
 *   │                         │
 *   │ Chats               🔍  │
 *   │ When I first came to t… │
 *   │ What can you tell me …  │
 *   │ Explain this data and … │
 *   │ show my top leads in …  │
 *   │ …                       │
 *   └─────────────────────────┘
 *
 * Static — clicks are intentionally unwired (this rail is a
 * visual prop for the End User Setup Option B demo, not an
 * interactive surface).  The Agentforce row stays visually
 * "selected" so the seller reads as already inside the
 * Agentforce agent when the scripted "Help me log into
 * Salesforce" prompt lands.
 */
function CopilotAgentsSidebar() {
  return (
    <aside
      aria-label="Microsoft 365 Copilot"
      className="flex w-[260px] shrink-0 flex-col border-r border-[#e0e0e0] bg-white"
    >
      <div className="flex h-12 shrink-0 items-center justify-between gap-2 px-4">
        <span className="text-[13px] font-semibold leading-5 text-[#242424]">
          M365 Copilot
        </span>
        <button
          type="button"
          aria-label="Toggle sidebar"
          className="flex size-7 items-center justify-center rounded hover:bg-black/[0.05] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
        >
          <PanelLeft24Regular className="size-4 text-teams-text-secondary" />
        </button>
      </div>

      <div className="px-3 pb-2">
        <button
          type="button"
          className="flex h-8 w-full items-center gap-2 rounded-md border border-[#e0e0e0] bg-white px-2.5 text-[13px] font-medium leading-5 text-teams-text-primary shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-[#fafafa] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
        >
          <span
            aria-hidden
            className="size-2 shrink-0 rounded-full bg-[#e84a3f]"
          />
          New chat
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto pb-3">
        {/* Agents section */}
        <div className="px-3 pb-1 pt-2">
          <p className="px-1 text-[12px] font-semibold leading-4 text-[#605e5c]">
            Agents
          </p>
        </div>
        <ul className="px-1.5">
          <AgentRow
            label="Microsoft 365 Admin"
            glyph={
              <span className="grid size-6 shrink-0 place-items-center rounded-sm bg-[#0078d4] text-[10px] font-bold leading-none text-white">
                M
              </span>
            }
          />
          <AgentRow
            label="Agentforce"
            selected
            glyph={
              <img
                src={sfCloudAvatar}
                alt=""
                aria-hidden
                draggable={false}
                className="size-6 shrink-0 select-none object-contain"
              />
            }
          />
          <AgentRow
            label="Miro"
            glyph={
              <span className="grid size-6 shrink-0 place-items-center rounded-sm bg-[#ffd02f] text-[10px] font-bold leading-none text-[#1b1b1b]">
                M
              </span>
            }
          />
          <AgentRow
            label="Jira Cloud"
            glyph={
              <span className="grid size-6 shrink-0 place-items-center rounded-sm bg-[#1868db] text-[10px] font-bold leading-none text-white">
                J
              </span>
            }
          />
          <AgentRow
            label="Canva"
            glyph={
              <span className="grid size-6 shrink-0 place-items-center rounded-sm bg-[#00c4cc] text-[10px] font-bold leading-none text-white">
                C
              </span>
            }
          />
          <AgentRow
            label="Dropbox"
            glyph={
              <span className="grid size-6 shrink-0 place-items-center rounded-sm bg-[#0061fe] text-[10px] font-bold leading-none text-white">
                D
              </span>
            }
          />
        </ul>
        <div className="mt-1 px-4">
          <button
            type="button"
            className="block py-1 text-left text-[12px] font-semibold leading-4 text-teams-brand hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
          >
            All agents
          </button>
          <button
            type="button"
            className="block py-1 text-left text-[12px] font-semibold leading-4 text-teams-brand hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
          >
            Create agent
          </button>
        </div>

        {/* Chats section */}
        <div className="mt-3 flex items-center justify-between px-3 pb-1">
          <p className="px-1 text-[12px] font-semibold leading-4 text-[#605e5c]">
            Chats
          </p>
          <button
            type="button"
            aria-label="Search chats"
            className="flex size-6 items-center justify-center rounded hover:bg-black/[0.05] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
          >
            <Search20Regular className="size-3.5 text-teams-text-secondary" />
          </button>
        </div>
        <ul className="px-1.5">
          {[
            'When I first came to this tea…',
            'What can you tell me about t…',
            'Explain this data and provid…',
            'show my top leads in salesfo…',
            'show my top leads in salesfo…',
            'show my top leads in salesfo…',
            'show my top leads in salesfo…',
            "what's the last salesforce re…",
          ].map((label, idx) => (
            <li key={`${label}-${idx}`}>
              <button
                type="button"
                className="block w-full truncate rounded-md px-2.5 py-1 text-left text-[12px] leading-5 text-teams-text-primary hover:bg-black/[0.04] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  )
}

function AgentRow({
  label,
  glyph,
  selected = false,
}: {
  label: string
  glyph: ReactNode
  selected?: boolean
}) {
  return (
    <li>
      <button
        type="button"
        aria-pressed={selected || undefined}
        className={`flex w-full items-center gap-2 rounded-md px-2 py-1 text-left text-[13px] leading-5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand ${
          selected
            ? 'bg-teams-brand-tint text-teams-brand'
            : 'text-teams-text-primary hover:bg-black/[0.04]'
        }`}
      >
        {glyph}
        <span className="min-w-0 flex-1 truncate font-medium">{label}</span>
      </button>
    </li>
  )
}
