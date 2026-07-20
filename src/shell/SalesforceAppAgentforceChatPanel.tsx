/**
 * Salesforce app → Chat tab body when the MVP "Agentforce Chat •
 * In Salesforce App" Demo Links entry is armed.
 *
 * Drops the standard welcome-notification chat in favor of a
 * standalone Teams-style chat surface that replays the same two-
 * turn @agentforce workflow the {@link OmegaChannelStage} runs in
 * the NW Sales Team channel:
 *
 *   1. User → "@agentforce pull all of our open opportunities"
 *      Agentforce → typing indicator → embedded
 *      `AgentforceOpportunitiesListCard` rendering the 18-row
 *      open pipeline (row clicks intentionally unwired — side-
 *      panel deep dives stay reserved for the GA experience).
 *   2. User → "@agentforce update the close date for Assurity -
 *      New Business to October 5th"
 *      Agentforce → typing indicator → confirmation line +
 *      embedded `SalesforceOpportunityUnfurlCard` for the
 *      Assurity record with `closeDate` patched to
 *      "Oct 5, 2026" (no side-panel wiring).
 *
 * Layout:
 *   ┌───────────────────────────────────────────────────────────┐
 *   │ (transcript area — bottom-anchored, empty until the user  │
 *   │  presses Enter on the empty composer to fire the scripted │
 *   │  typewriter)                                              │
 *   │                                                           │
 *   ├───────────────────────────────────────────────────────────┤
 *   │ TeamsComposerBar  ("Type a message")                      │
 *   └───────────────────────────────────────────────────────────┘
 *
 * Mirrors the Omega channel's composer + bubble vocabulary
 * (TeamsComposerBar, rounded chat bubbles, three-dot typing
 * indicator) so the SF app surface reads as a peer of the
 * channel rather than a different shell.
 */

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import sfConnectorAppIcon from '../assets/salesforce/sf-connector-app-icon.png'
import opportunityIconUrl from '../assets/salesforce/opportunity.png'
import agentforceHero from '../assets/salesforce/agentforce-hero.png'
import { TeamsComposerBar } from './TeamsComposerBar'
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


/* -------------------------------------------------------------------------- */
/* Types                                                                       */
/* -------------------------------------------------------------------------- */

type ChatAuthor = { kind: 'me' } | { kind: 'sf'; name: string }

type ChatMessage = {
  id: string
  author: ChatAuthor
  postedAt: string
  body?: string
  /**
   * Optional pre-rendered body — used when the bubble's intro
   * line needs inline emphasis (e.g. bolding the clicked
   * opportunity name in "Here are the details for **Foo**.").
   * Takes precedence over `body` when both are set.
   */
  bodyNode?: ReactNode
  /**
   * When `true`, render any `@agentforce` tokens inside `body` as
   * highlighted brand-color mentions. Used by the user's scripted
   * "@agentforce …" prompts.
   */
  highlightMentions?: boolean
  /**
   * Three-dot typing indicator pill instead of a message bubble.
   * Used while the assistant is composing its reply.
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
   * default randomized behavior without a per-callsite update.
   * No-op on every non-opted-in variant + on peer typing rows
   * (they never mount `AgentforceThinkingBubble`).
   */
  thinkingLabels?: readonly string[]
  thinkingSequential?: boolean
  /**
   * Agentforce-style adaptive wrapper with the
   * 18-row opportunities list embedded underneath.
   */
  opportunitiesListCard?: {
    heading: string
    opportunities: SalesListOpportunity[]
    attributionUpdatedAt?: string
  }
  /**
   * Agentforce-style adaptive wrapper with a single Opportunity
   * record card embedded underneath.  Used by the close-date
   * update reply to surface the post-write Assurity record AND
   * by the click-a-row reveal flow when the user selects a
   * Name in the opportunities listview — the reveal variant
   * omits `heading` so the bubble reads as a continuation of
   * the listview (no second card title competing for attention).
   */
  opportunityRecordCard?: {
    heading?: string
    payload: SalesforceOpportunityCard
    attributionUpdatedAt?: string
  }
  /**
   * Two-step write-confirmation slot.  When set, the bubble
   * renders an intro line (e.g. "I'll update the following
   * fields on **X**. Please confirm:") followed by a
   * {@link SalesforcePendingUpdateCard} listing the fields the
   * assistant is about to mutate, plus Cancel / Confirm Update
   * CTAs.  Clicking Confirm replaces the bubble with the
   * typing-indicator → post-write success message; clicking
   * Cancel replaces it with a brief "no changes made"
   * acknowledgement.  Both transitions are wired by the
   * parent panel (see `confirmCloseDateUpdate` and
   * `cancelCloseDateUpdate`).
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
     * When set, `confirmCloseDateUpdate` (which doubles as the
     * generic pending-update confirm router) drops this record
     * into an `opportunityRecordCard` payload instead of falling
     * back to the hardcoded Assurity close-date success.  Used by
     * the June '26 inline-edit flow — the record-detail card's
     * Save button materializes the delta AND the fully-updated
     * opportunity, and both ride on the same pending bubble so
     * the confirm turn has everything it needs to hand back the
     * updated record in one round-trip.
     */
    updatedRecord?: SalesforceOpportunityCard
  }
}

/* -------------------------------------------------------------------------- */
/* Scripted prompts + replies                                                  */
/* -------------------------------------------------------------------------- */

const AGENTFORCE_PULL_OPPS_PROMPT =
  '@agentforce pull all of our open opportunities'

const AGENTFORCE_UPDATE_CLOSE_DATE_PROMPT =
  '@agentforce update the close date for Assurity - New Business to October 5th'

const AGENTFORCE_CREATE_OPPORTUNITY_PROMPT =
  'Create a new opportunity called Acme Corp - Q3 extension, stage is needs analysis, close date is August 1, account name is Acme, and amount is $2M'

/**
 * Scripted-flow position. Drives both the typewriter (which prompt
 * to auto-type) and `send()` routing (which Agentforce reply to
 * play back).
 *
 * Sequence:
 *   `before-pull-opportunities` → `before-update-close-date`
 *     → `before-create-opportunity` → `done`
 *
 * The transition from `before-update-close-date` →
 * `before-create-opportunity` fires when the user resolves the
 * pending-update bubble (Confirm or Cancel — either way the
 * demoer should be able to keep flowing), NOT when they hit
 * Send on the update prompt — the write isn't finalized until
 * the confirmation gesture resolves.
 */
type DemoStep =
  | 'before-pull-opportunities'
  | 'before-update-close-date'
  | 'before-create-opportunity'
  | 'done'

/* -------------------------------------------------------------------------- */
/* Scripted data                                                               */
/* -------------------------------------------------------------------------- */

/**
 * 18-row slice of the canonical {@link DEMO_OPEN_OPPORTUNITIES}
 * dataset — same payload the NW Sales Team channel and Copilot
 * surfaces present, so all three MVP entry points show the
 * identical pipeline view.
 */
const NW_OPEN_OPPORTUNITIES: SalesListOpportunity[] = DEMO_OPEN_OPPORTUNITIES.slice(
  0,
  18,
)

/**
 * Assurity - New Business Opportunity record surfaced by the
 * scripted "update the close date for Assurity …" reply. Field
 * values mirror the canonical `OD-1002` row in
 * {@link DEMO_OPEN_OPPORTUNITIES} with `closeDate` patched
 * forward to "Oct 5, 2026" so the rendered card reads as the
 * post-write state Agentforce just committed.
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
 * extension, stage is needs analysis, close date is August 1,
 * account name is Acme, and amount is $2M" reply.  Field values
 * are derived from the prompt itself (Name / Account / Stage /
 * Close Date / Amount) with sensible defaults for the
 * supporting fields the user didn't specify — the demo doesn't
 * have an Acme account in the canonical
 * {@link DEMO_OPEN_OPPORTUNITIES} dataset, so this card lives
 * standalone here.  `owner` defaults to Geeta Joshi (the
 * logged-in "me" user) since she's the one creating the
 * record.  `createdAt: 'Today'` reads as the post-create
 * timestamp.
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
/* Component                                                                   */
/* -------------------------------------------------------------------------- */

export function SalesforceAppAgentforceChatPanel() {
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [demoStep, setDemoStep] = useState<DemoStep>('before-pull-opportunities')

  const composerRef = useRef<HTMLTextAreaElement | null>(null)
  const scrollerRef = useRef<HTMLDivElement | null>(null)
  const pendingTimers = useRef<number[]>([])
  /**
   * Latches each scripted typewriter step once it completes — so
   * re-focusing the composer after the prompt has fully played out
   * doesn't replay it.  Interrupted / cancelled typewriters
   * intentionally do not latch, so the user can retry the same
   * prompt by re-focusing the composer.
   */
  const playedScriptStepsRef = useRef<Set<DemoStep>>(new Set())
  /**
   * Length of the draft that the typewriter last set.  Any
   * `setDraft` invocation whose length doesn't match this value is
   * treated as a manual edit and cancels the in-flight script.
   */
  const expectedTypewriterLengthRef = useRef<number | null>(null)
  /**
   * Ref-mirror of `draft` so `setTimeout` callbacks scheduled by
   * the MVP + Pilot auto-fire `useEffect` below can read the
   * LATEST composer contents when the timer fires (not the stale
   * closure value from the render that scheduled the timer).
   * Assigned imperatively during render (cheap, no `useEffect`
   * overhead) so the ref stays in lock-step with `draft` on every
   * render pass.  Consumed only by the pre-fire guard that skips
   * the auto-fire when the user has started typing manually during
   * the delay window.  Mirrors the same pattern in
   * `OmegaChannelStage` (row 34) and `CopilotStage` (row 35).
   */
  const draftRef = useRef(draft)
  draftRef.current = draft

  /**
   * Ref-mirror of `messages` — read synchronously by handlers
   * that need to look up a message's payload by id BEFORE the
   * `setMessages` state update has been committed on the next
   * render.  Consumed by `confirmCloseDateUpdate` /
   * `cancelCloseDateUpdate` to route the inline-edit flow's
   * pending-update bubbles (which stash the fully-updated
   * opportunity payload on `pendingUpdateCard.updatedRecord`).
   * Assigned imperatively during render so the ref stays in
   * lock-step with `messages` on every render pass.
   */
  const messagesRef = useRef(messages)
  messagesRef.current = messages

  useEffect(() => {
    const timers = pendingTimers.current
    return () => {
      timers.forEach((t) => window.clearTimeout(t))
    }
  }, [])

  useEffect(() => {
    const el = scrollerRef.current
    if (!el) return
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [messages])

  function newMsgId() {
    return `sf-agf-${Math.random().toString(36).slice(2)}`
  }

  function appendMessage(m: ChatMessage) {
    setMessages((prev) => [...prev, m])
  }

  function replaceMessage(id: string, next: ChatMessage) {
    setMessages((prev) => prev.map((m) => (m.id === id ? next : m)))
  }

  /* ---------------------- typewriter ---------------------- */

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
   * Triggered solely by `onEmptyEnter` (pressing Enter on an empty
   * composer) so the demoer kicks off whichever scripted prompt is
   * next in the sequence.  No-ops once that step's script has
   * played or while the user has a draft in progress.
   */
  function maybeStartScriptedTypewriter() {
    if (draft.trim() !== '') return
    if (expectedTypewriterLengthRef.current !== null) return

    if (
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

  /* ---------------------- send routing ---------------------- */

  function send(message?: string) {
    if (message === undefined && expectedTypewriterLengthRef.current !== null) {
      /* Guard against stray Enter / Send presses while a scripted
         typewriter is mid-stream — otherwise the user can
         accidentally ship a partial prompt (e.g. just
         "@agentforce") and skip the rest of the scripted flow. */
      return
    }
    cancelTypewriter()
    const text = (message ?? draft).trim()
    if (!text) return
    setDraft('')

    if (text === AGENTFORCE_PULL_OPPS_PROMPT) {
      runPullOppsFlow(text)
      setDemoStep('before-update-close-date')
    } else if (text === AGENTFORCE_UPDATE_CLOSE_DATE_PROMPT) {
      /*
       * Hold the demo step on `before-update-close-date` until
       * the user resolves the pending bubble — the close-date
       * write is two-step now (pending → confirm/cancel) and
       * we want the next typewriter prompt
       * (`AGENTFORCE_CREATE_OPPORTUNITY_PROMPT`) to fire only
       * once the confirmation gesture lands.  See
       * `confirmCloseDateUpdate` + `cancelCloseDateUpdate`
       * for the actual transition.
       */
      runUpdateCloseDateFlow(text)
    } else if (text === AGENTFORCE_CREATE_OPPORTUNITY_PROMPT) {
      runCreateOpportunityFlow(text)
      setDemoStep('done')
    } else {
      runGenericMessageFlow(text)
    }
  }

  /**
   * Step 1 — "@agentforce pull all of our open opportunities".
   * User bubble lands, Agentforce types for ~2.2s, then a bubble
   * carrying the 18-row {@link AgentforceOpportunitiesListCard}
   * replaces the typing indicator.
   */
  function runPullOppsFlow(text: string) {
    appendMessage({
      id: newMsgId(),
      author: { kind: 'me' },
      postedAt: '9:06 AM',
      body: text,
      highlightMentions: true,
    })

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
          'Here are all of your open opportunities. Click any row to dive into the record.',
        opportunitiesListCard: {
          heading: 'Open Opportunities',
          opportunities: NW_OPEN_OPPORTUNITIES,
          attributionUpdatedAt: '9:07 AM',
        },
      })
    }, randomAgentforceThinkDelayMs('primary'))
    pendingTimers.current.push(deliverReply)
  }

  /**
   * Step 2 — "@agentforce update the close date for Assurity …".
   *
   * Two-turn confirmation flow:
   *
   *   1. User bubble lands, Agentforce types for ~2.2s, then a
   *      bubble carrying the intro line ("I'll update the
   *      following fields on **Assurity - New Business**. Please
   *      confirm:") + a {@link SalesforcePendingUpdateCard}
   *      diffing the single field about to change (Close Date →
   *      Oct 5, 2026) + Cancel / Confirm Update CTAs replaces the
   *      typing indicator.
   *   2. The Confirm / Cancel CTAs hand off to
   *      {@link confirmCloseDateUpdate} / {@link cancelCloseDateUpdate}
   *      which swap the pending bubble with a typing indicator →
   *      post-write success bubble (Confirm) or a brief "no
   *      changes made" acknowledgement (Cancel).
   *
   * Mirrors the write-confirmation pattern the team approved in
   * `Screenshot_2026-06-03_at_10.15.31_AM` so the user can review
   * the diff before Agentforce commits the field mutation.
   */
  function runUpdateCloseDateFlow(text: string) {
    appendMessage({
      id: newMsgId(),
      author: { kind: 'me' },
      postedAt: '9:08 AM',
      body: text,
      highlightMentions: true,
    })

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
    }, randomAgentforceThinkDelayMs('primary'))
    pendingTimers.current.push(deliverPending)
  }

  /**
   * Step 2b — user clicked `Confirm Update` on the pending bubble.
   * Replaces the bubble with a typing indicator and, after a
   * short delay, swaps in the post-write success bubble
   * (`Opportunity Updated` heading + confirmation copy +
   * {@link SalesforceOpportunityUnfurlCard} re-rendering the
   * Assurity record with the new "Oct 5, 2026" close date).
   *
   * Re-uses the same `messageId` so the bubble's vertical
   * position in the transcript is preserved — feels like
   * Agentforce is updating-in-place rather than appending a
   * fresh turn.
   */
  function confirmCloseDateUpdate(messageId: string) {
    /*
      Look up the pending update BEFORE swapping the bubble for a
      typing indicator — we need the `updatedRecord` field (when
      present) to route the confirmation.  The scripted
      close-date flow leaves it undefined and we fall back to
      the hardcoded Assurity success below; the June '26
      inline-edit flow sets it and we render the updated record
      instead.  Reads directly from `messagesRef` so the lookup
      is synchronous — waiting for a re-render would risk a
      race where the confirm handler fires after the message
      list has already been mutated.
    */
    const pendingMessage = messagesRef.current.find((m) => m.id === messageId)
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
        Two branches:
          - `updatedRecord` set (inline-edit flow) — render the
            passed record straight into an
            `opportunityRecordCard` payload, with the record
            name spliced into the confirmation copy so the
            success bubble reads "Done! I've updated <name>."
            (matches the `June_MVP_Record_Edit_Confirmed`
            reference).
          - `updatedRecord` unset (legacy scripted close-date
            flow) — fall back to the hardcoded Assurity success
            we've shipped since the MVP prototype landed.  The
            two branches share the same message id + typing
            cadence so the transcript sequencing stays
            identical.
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
          opportunityRecordCard: {
            payload: updatedRecord,
            attributionUpdatedAt: '9:11 AM',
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
            flow uses for the clicked Name.  Falls back to `body`
            only for plain-text bubbles.
          */
          bodyNode: (
            <>
              Done! I&apos;ve updated{' '}
              <span className="font-semibold">Assurity - New Business</span>. Here&apos;s the updated record:
            </>
          ),
          opportunityRecordCard: {
            payload: ASSURITY_OPPORTUNITY_UPDATED,
            attributionUpdatedAt: '9:11 AM',
          },
        })
        /*
         * Advance the demo step so the next empty-Enter typewriter
         * primes the "Create a new opportunity" prompt.  Keeps
         * the demoer flowing through the three-step MVP script
         * without manual intervention.  Only fires on the
         * scripted close-date branch — the inline-edit flow
         * doesn't own the demo-step machine (edits are user-
         * initiated, not scripted).
         */
        setDemoStep('before-create-opportunity')
      }
    }, 1600)
    pendingTimers.current.push(deliverSuccess)
  }

  /**
   * Step 2b (alt) — user clicked `Cancel` on the pending bubble.
   * Swaps the bubble for a brief acknowledgement so the
   * cancellation is reflected in the transcript without leaving
   * the partial-record card behind as a half-finished
   * affordance.  Bumps the demo step forward too so the
   * "Create a new opportunity" prompt still primes — the
   * demoer should be able to keep flowing regardless of which
   * branch they exercise.
   */
  function cancelCloseDateUpdate(messageId: string) {
    /*
      Same routing lookup as `confirmCloseDateUpdate` — the
      cancellation copy needs the correct record name when the
      pending write came from the inline-edit flow (not always
      Assurity).  `demoStep` advancement is scripted-only.
    */
    const pendingMessage = messagesRef.current.find((m) => m.id === messageId)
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
   * Step 3 — "Create a new opportunity called Acme Corp - Q3
   * extension, …".
   *
   * Bookend prompt for the MVP script: after the close-date
   * write resolves, the empty-Enter typewriter types out the
   * detailed single-shot create prompt (Name + Stage + Close
   * Date + Account + Amount inline — no `@agentforce` mention,
   * Agentforce is the implicit addressee on this surface).
   * When sent, Agentforce types for ~2.2s and replies with the
   * post-create success bubble:
   *
   *   - Confirmation line ("Done! I've created **Acme Corp -
   *     Q3 extension**. Here's the new record:") with the
   *     record name rendered inline-bold via `bodyNode`.
   *   - Embedded {@link SalesforceOpportunityUnfurlCard}
   *     rendering the newly-created
   *     {@link ACME_OPPORTUNITY_CREATED} record — same
   *     `mvpChrome` treatment as the close-date update success
   *     bubble (inset header divider, brand-link owner,
   *     open-in-salesforce footer) so the two write
   *     confirmations read as a matched pair.
   *
   * No two-step confirmation here — the user already
   * volunteered all the required fields inline, so the create
   * is treated as a deterministic commit (matches the deck's
   * "single-shot natural-language record creation" pitch).
   */
  function runCreateOpportunityFlow(text: string) {
    appendMessage({
      id: newMsgId(),
      author: { kind: 'me' },
      postedAt: '9:12 AM',
      body: text,
    })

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
        opportunityRecordCard: {
          payload: ACME_OPPORTUNITY_CREATED,
          attributionUpdatedAt: '9:14 AM',
        },
      })
    }, randomAgentforceThinkDelayMs('primary'))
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
   * Click handler for the embedded
   * {@link AgentforceOpportunitiesListCard}'s Name column —
   * appends a new Agentforce bubble below the listview that
   * carries the clicked opportunity's record card.  Matches the
   * "render in a separate message below" pattern the user spec'd
   * for the MVP Agentforce-chat flows so the side-rail detail
   * panel stays gated to GA.
   *
   * Each reveal lands as a fresh message (no de-dupe) so the
   * demoer can show multiple records in sequence — keeps the
   * transcript honest about which row was just inspected.
   */
  function revealOpportunityRecord(opp: SalesListOpportunity) {
    const typingId = newMsgId()
    appendMessage({
      id: typingId,
      author: { kind: 'sf', name: 'Agentforce' },
      postedAt: '',
      typing: true,
      thinkingLabels: AGENTFORCE_FLOW_LABELS.revealRecord,
      thinkingSequential: true,
    })

    /*
     * `deliverReply` keeps its historical fixed 1200ms delay
     * (rather than swapping in `randomAgentforceThinkDelayMs`)
     * because this beat is a user-triggered row-click reveal —
     * the seller just clicked a row in the opportunities list
     * and expects the record card to snap in, not a 5-7s
     * "thinking" roll.  Same carve-out applies in
     * `OmegaChannelStage`'s `revealOpportunityRecord`.
     */
    const deliverReply = window.setTimeout(() => {
      replaceMessage(typingId, {
        id: typingId,
        author: { kind: 'sf', name: 'Agentforce' },
        postedAt: opp.panel.createdAt ? '9:17 AM' : 'Now',
        bodyNode: (
          <>
            Here are the details for{' '}
            <span className="font-semibold">{opp.name}</span>.
          </>
        ),
        opportunityRecordCard: {
          payload: opp.panel,
          attributionUpdatedAt: '9:17 AM',
        },
      })
    }, 1200)
    pendingTimers.current.push(deliverReply)
  }

  const hasMessages = messages.length > 0

  return (
    <div
      className="flex min-h-0 flex-1 flex-col bg-white"
      data-name="SalesforceAppAgentforceChatPanel"
      aria-label="Agentforce chat"
    >
      <div
        ref={scrollerRef}
        className="flex min-h-0 flex-1 flex-col overflow-y-auto"
      >
        <div className="mx-auto flex w-full max-w-[820px] flex-1 flex-col px-6 pt-6 pb-4">
          {hasMessages ? (
            <ul role="list" className="flex flex-col gap-3">
              {messages.map((m) => (
                <li key={m.id}>
                  <MessageRow
                    message={m}
                    onSelectOpportunity={revealOpportunityRecord}
                    onConfirmPendingUpdate={confirmCloseDateUpdate}
                    onCancelPendingUpdate={cancelCloseDateUpdate}
                  />
                </li>
              ))}
            </ul>
          ) : (
            /*
              Empty state — mirrors the GA Agentforce hero
              ({@link AgentforceStage.EmptyHero}) so this MVP
              "Agentforce Chat • In Salesforce App" surface
              presents the same hero illustration + "Let's get
              started" + capabilities blurb.  The grounded-in-
              Acme orchestration-agent sentence and the
              suggestion-chip grid are intentionally omitted
              here — the canonical entry path is the empty-Enter
              typewriter on the composer below, so chips just
              compete for attention without adding a working
              demo path.
            */
            <EmptyHero />
          )}
        </div>
      </div>

      <div className="shrink-0 border-t border-teams-border-subtle bg-white px-5 pt-2 pb-3">
        <TeamsComposerBar
          ref={composerRef}
          draft={draft}
          setDraft={setDraftFromComposer}
          onSend={() => send()}
          onEmptyEnter={maybeStartScriptedTypewriter}
        />
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Message row + bubble                                                        */
/* -------------------------------------------------------------------------- */

function MessageRow({
  message,
  onSelectOpportunity,
  onConfirmPendingUpdate,
  onCancelPendingUpdate,
}: {
  message: ChatMessage
  onSelectOpportunity?: (opp: SalesListOpportunity) => void
  onConfirmPendingUpdate?: (messageId: string) => void
  onCancelPendingUpdate?: (messageId: string) => void
}) {
  const mine = message.author.kind === 'me'
  /*
   * Agentforce thinking rows keep their sender / time meta line
   * + `mt-5` avatar so the row still reads like a resting
   * Agentforce message (with the shimmering label + sparkles
   * standing in for the bubble body) rather than a bare typing
   * pill.  Every other typing row (peer, non-opted-in variant,
   * `me`) hides the meta line and pins the avatar with `mt-1`
   * so it lines up with the three-dot indicator's baseline.  See
   * `./agentforceThinking` for the shared spec (opt-in variants
   * are `pilot` + `gadesign` + `productdesign` as of row 62).
   */
  const isAgentforceThinking = shouldRenderAgentforceThinking(
    Boolean(message.typing),
    message.author.kind === 'sf',
  )
  const avatarTopClass = message.typing && !isAgentforceThinking ? 'mt-1' : 'mt-5'

  return (
    <div className={`flex min-w-0 gap-3 ${mine ? 'flex-row-reverse' : ''}`}>
      {mine ? null : (
        <MessageAvatar author={message.author} topClass={avatarTopClass} />
      )}
      <div className={`min-w-0 flex-1 ${mine ? 'flex flex-col items-end' : ''}`}>
        {message.typing && !isAgentforceThinking ? null : (
          <MessageMeta author={message.author} postedAt={message.postedAt} />
        )}
        <MessageBubble
          message={message}
          onSelectOpportunity={onSelectOpportunity}
          onConfirmPendingUpdate={onConfirmPendingUpdate}
          onCancelPendingUpdate={onCancelPendingUpdate}
        />
      </div>
    </div>
  )
}

function MessageMeta({ author, postedAt }: { author: ChatAuthor; postedAt: string }) {
  /*
   * Skip the timestamp span when `postedAt` is empty.  Scripted
   * typing rows carry `postedAt: ''` — the pilot Agentforce
   * thinking swap keeps the meta line visible on those rows so
   * the row still reads like a resting Agentforce message, and
   * without this gate the `Agentforce` name would render with a
   * zero-width phantom span next to it that trips baseline
   * alignment on inspection.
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

function MessageBubble({
  message,
  onSelectOpportunity,
  onConfirmPendingUpdate,
  onCancelPendingUpdate,
}: {
  message: ChatMessage
  onSelectOpportunity?: (opp: SalesListOpportunity) => void
  onConfirmPendingUpdate?: (messageId: string) => void
  onCancelPendingUpdate?: (messageId: string) => void
}) {
  const mine = message.author.kind === 'me'

  if (message.typing) {
    /*
     * Pilot-only swap — Agentforce-authored typing rows render
     * the shimmering "Agentforce is thinking…" indicator from
     * `./agentforceThinking` instead of the neutral three-dot
     * pill.  Every other variant + peer typing rows fall through
     * to the legacy `TypingBubble`.  `thinkingLabels` +
     * `thinkingSequential` overrides let the flow runners
     * narrate the specific work Agentforce is doing on that
     * beat; omitted → default 10-entry random pool.
     */
    if (shouldRenderAgentforceThinking(true, message.author.kind === 'sf')) {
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
   * Bubble width cap: the opportunities-list adaptive card has its
   * own internal `max-w-[640px]` chrome, so the bubble needs to
   * grow past the canonical 600px ceiling to fit the table without
   * horizontal clipping.  The opportunity-record + plain-text
   * branches keep the standard cap.
   */
  const bubbleMaxWidthClass = message.opportunitiesListCard
    ? 'max-w-[min(95%,680px)]'
    : 'max-w-[min(95%,600px)]'

  /*
   * Prefer pre-rendered `bodyNode` (used by the reveal-record
   * bubble to bold the clicked opp name inline) over the plain
   * `body` string.  Falls back to the mention-highlighting
   * helper on plain-text user prompts.
   */
  const renderedBody: ReactNode = message.bodyNode
    ? message.bodyNode
    : message.highlightMentions && message.body
      ? renderWithMentions(message.body)
      : message.body

  return (
    <div
      className={`relative min-w-0 ${bubbleMaxWidthClass} ${
        mine ? 'self-end' : 'self-start'
      }`}
    >
      <div className={`rounded-lg px-4 py-3 ${tone}`}>
        {message.opportunitiesListCard ? (
          <>
            <h4 className="text-[14px] font-semibold leading-5 text-teams-text-primary">
              {message.opportunitiesListCard.heading}
            </h4>
            <p className="mt-1 text-[13px] leading-[18px] text-teams-text-primary">
              {renderedBody}
            </p>
            <div className="mt-3 min-w-0 border-t border-teams-border-subtle pt-3">
              {/*
                Row clicks (Name column) call `onSelectOpportunity`,
                which appends a follow-up Agentforce bubble below
                carrying the clicked record's adaptive card —
                replacing the GA right-rail side-panel pattern with
                a chat-native "render in a separate message below"
                reveal.  The column-header chrome is simplified via
                `compactHeader` to match the Teams record-listview
                reference for the MVP Agentforce-chat flows.
              */}
              <AgentforceOpportunitiesListCard
                opportunities={message.opportunitiesListCard.opportunities}
                attributionUpdatedAt={
                  message.opportunitiesListCard.attributionUpdatedAt ?? message.postedAt
                }
                onSelectOpportunity={onSelectOpportunity}
                compactHeader
              />
            </div>
          </>
        ) : message.opportunityRecordCard ? (
          <>
            {message.opportunityRecordCard.heading ? (
              <h4 className="text-[14px] font-semibold leading-5 text-teams-text-primary">
                {message.opportunityRecordCard.heading}
              </h4>
            ) : null}
            <p
              className={`${message.opportunityRecordCard.heading ? 'mt-1' : ''} text-[13px] leading-[18px] text-teams-text-primary`}
            >
              {renderedBody}
            </p>
            <div className="mt-3 min-w-0 border-t border-teams-border-subtle pt-3">
              {/*
                Renders the canonical
                {@link SalesforceOpportunityUnfurlCard} with
                `mvpChrome` + `stackedFields` +
                `disableAccountLink` for the inline-record chrome.
                `onOpenDetail` intentionally omitted — same
                "no right-rail" rule as the opportunities-list
                branch.
              */}
              <SalesforceOpportunityUnfurlCard
                opportunity={message.opportunityRecordCard.payload}
                layout="adaptive"
                stackedFields
                disableAccountLink
                mvpChrome
                attributionUpdatedAt={
                  message.opportunityRecordCard.attributionUpdatedAt ?? message.postedAt
                }
              />
            </div>
          </>
        ) : message.pendingUpdateCard ? (
          <>
            <p className="text-[13px] leading-[18px] text-teams-text-primary">
              {renderedBody}
            </p>
            <div className="mt-3 min-w-0">
              {/*
                Cancel / Confirm Update CTAs hand off to the
                parent panel which (a) swaps the bubble for a
                typing indicator → post-write success message
                (Confirm) or (b) replaces it with a brief "no
                changes made" acknowledgement (Cancel).  No-op
                fallback handlers keep the bubble functional
                during isolated component testing.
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
        ) : (
          <p className="text-[13px] leading-[18px] text-teams-text-primary">{renderedBody}</p>
        )}
      </div>
    </div>
  )
}

/**
 * Splits `body` on the `@agentforce` token and re-emits the
 * string with the token wrapped in a brand-color span — Teams
 * @-mention treatment.  Same helper signature as
 * `OmegaChannelStage.renderWithMentions` so the two MVP surfaces
 * render mentions identically.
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

function MessageAvatar({
  author,
  topClass = 'mt-5',
}: {
  author: ChatAuthor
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
  return null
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
/* Empty hero                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Empty-state hero rendered above the chat transcript before the
 * first user turn lands.  Reuses the same hero illustration and
 * "Let's get started" headline the GA Agentforce hero
 * ({@link AgentforceStage.EmptyHero}) uses so the two surfaces
 * read as a consistent set, but the grounded-in-Acme
 * orchestration-agent sentence and the SUGGESTIONS chip grid are
 * intentionally dropped here — the canonical entry path on this
 * MVP surface is the empty-Enter typewriter on the composer
 * below, so chips would compete for attention without adding a
 * working demo path.
 */
function EmptyHero() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center pt-6 pb-2">
      <div className="flex flex-col items-center text-center">
        <AgentforceHero />
        <h2 className="mt-4 text-[15px] font-semibold leading-5 text-[#242424]">
          Let&apos;s get started
        </h2>
        <p className="mt-2 max-w-[420px] text-[12px] leading-[18px] text-[#616161]">
          Hi! I can help you manage customer relationships, track leads through your
          pipeline, automate routine tasks, and monitor your performance so you can close
          deals more efficiently. What would you like to do?
        </p>
      </div>
    </div>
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
