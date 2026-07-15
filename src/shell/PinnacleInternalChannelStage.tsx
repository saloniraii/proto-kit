/**
 * "Pinnacle Industries · Internal Sales Team" Teams channel
 * stage — the **internal** seller-side workspace for the
 * Pinnacle deal.  Companion to the customer-facing
 * {@link PinnacleCustomerCollabStage}.
 *
 * Reached by clicking the pinned `channel-pinnacle-internal`
 * row in the Channels rail.  Routed by `MainStage` when the
 * active chat-id is {@link PINNACLE_INTERNAL_CHANNEL_ID}.
 *
 * Renders the standard Teams **team-channel** chrome (Posts /
 * Shared tabs + Search / More icons), matching the OmegaChannel
 * /Acme team channel structure so the two pinned team channels
 * read as siblings.
 *
 *   ┌─────────────────────────────────────────────────────────┐
 *   │ ☁ Pinnacle Industries   Posts  Shared       🔍   ⋯       │
 *   ├─────────────────────────────────────────────────────────┤
 *   │ ── Yesterday ──                                          │
 *   │ JS Julie Sweet  3:45 PM                              JS  │
 *   │    "Team — quick prep for tomorrow's QBR…"               │
 *   │ MN Marie Ng     3:52 PM                                  │
 *   │    "Yes — APAC rollout deck by EOD…"                     │
 *   │                          Julie Sweet · 3:55 PM      JS  │
 *   │                          "Cover the SSO migration…"      │
 *   │ BW Brian Wright 4:10 PM                                  │
 *   │ ── Today ──                                              │
 *   │                          Julie Sweet · just now     JS  │
 *   │                          "@agentforce we just had a      │
 *   │                           great meeting with Jane…       │
 *   │                           go ahead and create an         │
 *   │                           opportunity record"            │
 *   │   ┌─ Replies ───────────────────────────────────────┐   │
 *   │   │ ☁ Agentforce  • You got it! Drafting Pinnacle's…  │   │
 *   │   │ ☁ Agentforce  • Draft card → [ Save ] → Saved      │   │
 *   │   └──────────────────────────────────────────────────┘   │
 *   │                                                          │
 *   │ ⌨  Type a message in Pinnacle Industries                 │
 *   └─────────────────────────────────────────────────────────┘
 *
 * Scripted thread (Jun 25 rework — trimmed from the prior
 * recap-summary + follow-up + Draft-Opportunity-CTA + "On it…"
 * ack chain): the seller clicks into the composer, the
 * typewriter lays down Julie's `@agentforce` ask, pressing
 * Enter advances through `sent → agent-typing-1 → agent-draft
 * → opp-typing-2 → opp-card`.  The Opportunity card hosts the
 * Save → Saved interaction itself via
 * `OpportunityPendingConfirmBubbleInline`.
 *
 * Composer focus always arms the flow now — no upstream
 * handoff required.  The legacy `consumePinnacleRecapHandoff`
 * signal is drained on mount so any stray producer doesn't
 * resurrect the old recap-link narrative.
 */

import type { ReactNode } from 'react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  MoreHorizontal20Regular,
  Search20Regular,
} from '@fluentui/react-icons'
import { CheckmarkCircle20Filled } from '@fluentui/react-icons'
import opportunityIconUrl from '../assets/salesforce/opportunity.png'
import sfConnectorAppIcon from '../assets/salesforce/sf-connector-app-icon.png'
import { AddTabButton } from './AddTabModal'
import { MessageHoverReactions } from './MessageHoverReactions'
import { consumePinnacleInternalTab } from './pinnacleInternalTab'
import { consumePinnacleRecapHandoff } from './pinnacleRecapHandoff'
import type { SalesforceOpportunityCard } from './chatTypes'
import { SalesforceOpportunityUnfurlCard } from './SalesforceOpportunityUnfurlCard'
import { SaveToast, type SaveToastState } from './SaveToast'
import { TeamsComposerBar } from './TeamsComposerBar'

type ChannelTab = 'posts' | 'shared'

const TABS: { id: ChannelTab; label: string }[] = [
  { id: 'posts', label: 'Posts' },
  { id: 'shared', label: 'Shared' },
]

/* -------------------------------------------------------------------------- */
/* Scripted "@agentforce summary → Draft Opportunity" thread copy             */
/* -------------------------------------------------------------------------- */

/**
 * Recap-link URL that the {@link PinnacleCustomerCollabStage}
 * "Copy link" button writes to the system clipboard.  Mirrored
 * here so Julie's `@agentforce` message reads as a verbatim
 * paste, not a paraphrase.
 */
/*
 * Julie's `@agentforce` opener (Jun 25 rework) — direct ask to
 * draft the Opportunity, no recap-summary pre-step.  Mirrors
 * the seller-direction shift from "agent walks the room
 * through a recap first" to "seller already debriefed the
 * meeting verbally; tell the agent the outcome and ask for
 * the record".  Sent as a single bubble (no embedded link)
 * so the thread reads as Julie's voice paraphrasing the
 * meeting, not a paste from another surface.
 */
const JULIE_AT_AGENTFORCE_MSG =
  '@agentforce we just had a great meeting with Jane... go ahead and create an opportunity record'

/*
 * Agentforce's single-bubble draft acknowledgement (replaces
 * the old recap-summary + follow-up question pair).  The
 * subsequent Opportunity draft card lands ~3 s later — that
 * gap is the "think" beat the seller asked for so the
 * audience reads "agent is drafting the record" before the
 * card materialises.
 */
const AGENT_DRAFT_BODY = "You got it! Drafting Pinnacle's new opportunity\u2026"

const OPP_REPLY_BODY = [
  "Got it — here's a draft of Jane's Opportunity record. How does it look?",
  'Save to add it to your Omega, Inc. pipeline.',
].join('\n\n')

/**
 * Synthetic Opportunity record drafted by Agentforce — same
 * shape and amounts as the AgentforceStage `PENDING_JANE_
 * OPPORTUNITY_PREVIEW` so a seller bouncing between the two
 * surfaces sees consistent numbers.
 */
const PINNACLE_PENDING_OPPORTUNITY: SalesforceOpportunityCard = {
  id: 'O-JANE-NEW-PINNACLE',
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
  createdAt: 'Jun 25, 2026',
  url: 'https://salesforce.com/opportunity/O-JANE-NEW-PINNACLE',
}

/* -------------------------------------------------------------------------- */
/* Time helper                                                                */
/* -------------------------------------------------------------------------- */

function formatNow() {
  return new Date().toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

/* -------------------------------------------------------------------------- */
/* Scripted Agentforce thread phase machine                                   */
/* -------------------------------------------------------------------------- */

/**
 * Trimmed state machine driving the "today's thread"
 * choreography (Jun 25 rework — recap-summary + follow-up
 * question + Draft Opportunity CTA + "On it…" ack collapsed
 * out of the chain).  Each transition queues a single
 * deterministic timer (no nested setTimeout chains) so cleanup
 * on unmount is easy.
 *
 *   idle           — pre-Today, only Yesterday feed renders
 *   autotyping     — composer is typewriting Julie's message
 *   sent           — Julie's `@agentforce` bubble committed
 *   agent-typing-1 — typing indicator before the draft ack lands
 *   agent-draft    — "You got it! Drafting Pinnacle's…" bubble
 *   opp-typing-2   — second typing indicator (the 3 s "think"
 *                    beat before the Opportunity card materialises)
 *   opp-card       — Opportunity draft card landed (Save → Saved
 *                    handled by `OpportunityPendingConfirmBubbleInline`)
 */
type ThreadPhase =
  | 'idle'
  | 'autotyping'
  | 'sent'
  | 'agent-typing-1'
  | 'agent-draft'
  | 'opp-typing-2'
  | 'opp-card'

const TYPEWRITER_SPEED_MS = 22
const AGENT_FIRST_TYPING_MS = 1200
/**
 * "Think" delay between the draft-ack bubble landing and the
 * full Opportunity draft card materialising beneath it.  3 s
 * by design — matches the Jun 25 demo spec ("agent thinks for
 * 3 s, then shows the card").  Slightly longer than the
 * previous 2 s OPP_CARD_TYPING_MS because the new flow skips
 * the separate "On it, drafting…" ack — the typing indicator
 * is the only "agent is working" cue in this window.
 */
const OPP_CARD_TYPING_MS = 3000

export function PinnacleInternalChannelStage() {
  /*
   * Initial tab honors any armed `pinnacleInternalTab` handoff so
   * Demo Link entry points can land the seller directly on the
   * Agentforce companion tab ("3.1 • Meeting prep") or the Posts
   * scripted-thread tab ("3.3 • Meeting recap").  Lazy initializer
   * runs once per mount; subsequent tab arms only stick if the
   * channel remounts (chat rail navigates away and back).
   */
  const [tab, setTab] = useState<ChannelTab>(() => {
    const armed = consumePinnacleInternalTab()
    return armed ?? 'posts'
  })
  const [draft, setDraft] = useState('')
  const composerRef = useRef<HTMLTextAreaElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  /*
   * `phase` drives the **today's scripted thread** under the
   * `Today` divider.  `idle` means no scripted flow is active
   * (stage just renders the yesterday-only feed).  Every other
   * value advances the thread one step.
   */
  const [phase, setPhase] = useState<ThreadPhase>('idle')
  /*
   * Captured at the moment Julie's `@agentforce` message lands
   * so each Agentforce reply can chase it with `just now`-ish
   * timestamps without re-deriving from `Date.now()` on every
   * render.
   */
  const [julieSentAt, setJulieSentAt] = useState<string | null>(null)
  const [agentDraftAt, setAgentDraftAt] = useState<string | null>(null)
  const [oppCardAt, setOppCardAt] = useState<string | null>(null)

  /*
   * Anchor for the auto-scroll effect so a fresh agent message
   * pulls the viewport down without the seller having to scroll
   * manually.  Bumped every time the thread advances.
   */
  const scrollCue = `${phase}|${agentDraftAt ?? ''}|${oppCardAt ?? ''}`

  useLayoutEffect(() => {
    const root = scrollRef.current
    if (!root) return
    requestAnimationFrame(() => {
      root.scrollTo({ top: root.scrollHeight, behavior: 'smooth' })
    })
  }, [scrollCue, tab])

  /*
   * Composer-focus gate (Jun 25 rework — no more handoff-armed
   * latch).  First click into the composer always kicks off
   * the scripted flow on this channel; the seller no longer
   * has to walk through the customer-collab "Copy link" CTA
   * (which was removed in the pre-meeting rework) to arm it.
   * Subsequent focuses while a scripted phase is in flight are
   * no-ops — the flow either runs to completion or stays where
   * the user left it.
   *
   * Also consume the legacy `consumePinnacleRecapHandoff`
   * signal so any inflight (or future) producer is drained
   * without resurrecting the old recap-link narrative.
   */
  useEffect(() => {
    consumePinnacleRecapHandoff()
  }, [])

  const handleComposerFocus = useCallback(() => {
    if (phase === 'idle') {
      setPhase('autotyping')
    }
  }, [phase])

  /*
   * Autotype `JULIE_AT_AGENTFORCE_MSG` into the composer one
   * char at a time — same "agent-driven scripted typewriter"
   * pattern OmegaChannelStage uses, simplified for a single
   * one-shot message.  Holds at the final string until the
   * seller hits send (or Enter).
   */
  useEffect(() => {
    if (phase !== 'autotyping') return
    setDraft('')
    let i = 0
    const id = window.setInterval(() => {
      i += 1
      setDraft(JULIE_AT_AGENTFORCE_MSG.slice(0, i))
      if (i >= JULIE_AT_AGENTFORCE_MSG.length) {
        window.clearInterval(id)
      }
    }, TYPEWRITER_SPEED_MS)
    return () => window.clearInterval(id)
  }, [phase])

  /*
   * `sent → agent-typing-1 → agent-draft → opp-typing-2 →
   * opp-card` cascade.  Each transition picks the next phase
   * + a single timer.  Cleanup cancels the in-flight timer on
   * unmount.  Total wall-clock from Send to opp-card landing:
   * ~350 ms (sent dwell) + 1200 ms (initial think) +
   * 3000 ms (post-draft-ack think) ≈ 4.5 s.
   */
  useEffect(() => {
    if (phase === 'sent') {
      const id = window.setTimeout(() => setPhase('agent-typing-1'), 350)
      return () => window.clearTimeout(id)
    }
    if (phase === 'agent-typing-1') {
      const id = window.setTimeout(() => {
        setAgentDraftAt(formatNow())
        setPhase('agent-draft')
      }, AGENT_FIRST_TYPING_MS)
      return () => window.clearTimeout(id)
    }
    if (phase === 'agent-draft') {
      /*
       * Tiny dwell before the second typing indicator appears
       * so the draft-ack bubble has a beat to land cleanly
       * before the next "agent is working" cue lights up.
       */
      const id = window.setTimeout(() => setPhase('opp-typing-2'), 0)
      return () => window.clearTimeout(id)
    }
    if (phase === 'opp-typing-2') {
      const id = window.setTimeout(() => {
        setOppCardAt(formatNow())
        setPhase('opp-card')
      }, OPP_CARD_TYPING_MS)
      return () => window.clearTimeout(id)
    }
    return undefined
  }, [phase])

  /*
   * Send handler — gated by phase:
   *   - `autotyping`: commit Julie's `@agentforce` message, then
   *     advance through the agent reply chain.
   *   - any other phase: standard composer-clear (the rest of
   *     the channel is just a Yesterday-only static feed; we
   *     intentionally don't append free-typed messages to the
   *     thread).
   */
  const handleSend = useCallback(() => {
    if (phase === 'autotyping') {
      setJulieSentAt(formatNow())
      setDraft('')
      setPhase('sent')
      return
    }
    setDraft('')
  }, [phase])

  const showTodayThread = phase !== 'idle'

  return (
    <main
      className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white"
      data-name="PinnacleInternalChannelStage"
    >
      <ChannelHeader tab={tab} onTabChange={setTab} />

      <div
        ref={scrollRef}
        className="flex min-h-0 flex-1 flex-col overflow-y-auto [scrollbar-gutter:stable]"
      >
        <div className="mx-auto w-full max-w-[820px] px-6 pt-6 pb-4">
          {tab === 'posts' ? (
            <div className="flex flex-col gap-6">
              <YesterdayThread />
              {showTodayThread ? (
                <TodayAgentforceThread
                  phase={phase}
                  julieSentAt={julieSentAt}
                  julieMessage={JULIE_AT_AGENTFORCE_MSG}
                  agentDraftAt={agentDraftAt}
                  oppCardAt={oppCardAt}
                />
              ) : null}
            </div>
          ) : (
            <SharedPlaceholder />
          )}
        </div>
      </div>

      {tab === 'posts' ? (
        <div className="shrink-0 border-t border-teams-border-subtle bg-white px-4 pt-2 pb-3 sm:px-8">
          <div className="mx-auto w-full max-w-[820px]">
            <TeamsComposerBar
              ref={composerRef}
              draft={draft}
              setDraft={setDraft}
              onSend={handleSend}
              onFocus={handleComposerFocus}
              placeholder="Type a message in Pinnacle Industries"
            />
          </div>
        </div>
      ) : null}
    </main>
  )
}

/* -------------------------------------------------------------------------- */
/* Header                                                                     */
/* -------------------------------------------------------------------------- */

function ChannelHeader({
  tab,
  onTabChange,
}: {
  tab: ChannelTab
  onTabChange: (next: ChannelTab) => void
}) {
  return (
    <header
      className="flex h-[52px] shrink-0 items-stretch border-b border-teams-border-subtle px-4"
      aria-label="Channel header"
    >
      <div className="flex shrink-0 items-center gap-2 pr-4">
        {/*
          Channel avatar (Jun 25) — company-initial tile keyed to
          Pinnacle Industries ("P" on violet).  Matches the rail
          row in `PrimaryRail.tsx → CHANNELS[channel-pinnacle-
          internal]` so the channel reads as a Pinnacle brand
          surface rather than the generic Salesforce-connector
          cloud tile used pre-Jun 25.
        */}
        <span
          aria-hidden
          className="flex size-7 shrink-0 items-center justify-center rounded bg-violet-100 text-[12px] font-semibold leading-none text-violet-700"
        >
          P
        </span>
        <h1 className="truncate text-[14px] font-bold leading-5 text-[#242424]">
          Pinnacle Industries
        </h1>
      </div>

      <nav role="tablist" aria-label="Channel tabs" className="flex shrink-0 items-stretch gap-5">
        {TABS.map((t) => (
          <ChannelTabBtn
            key={t.id}
            label={t.label}
            active={tab === t.id}
            onClick={() => onTabChange(t.id)}
          />
        ))}
        {/*
          Inline "+" affordance mirrors the Teams-native "Add a tab"
          button at the trailing edge of the tab strip (and matches
          the OmegaChannelStage header).  Shares the same `AddTabButton`
          icon treatment used by every other channel surface so the
          icon-only visual stays consistent canvas-wide.  Click is a
          no-op here (the Pinnacle Internal channel doesn't yet
          support pinning custom record tabs) — kept purely for
          parity with the reference channel chrome.
        */}
        <AddTabButton onClick={() => {}} />
      </nav>

      <div className="min-w-0 flex-1" aria-hidden />

      <div className="flex shrink-0 items-center gap-0.5 self-center">
        <HeaderIconBtn aria-label="Search">
          <Search20Regular className="size-5" aria-hidden />
        </HeaderIconBtn>
        <HeaderIconBtn aria-label="More channel options">
          <MoreHorizontal20Regular className="size-5" aria-hidden />
        </HeaderIconBtn>
      </div>
    </header>
  )
}

function ChannelTabBtn({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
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
}

function HeaderIconBtn({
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
/* Yesterday's QBR-prep thread                                                */
/* -------------------------------------------------------------------------- */

type Teammate = {
  name: string
  initials: string
  tintClass: string
  role: string
}

const MARIE: Teammate = {
  name: 'Marie Ng',
  initials: 'MN',
  tintClass: 'bg-sky-200 text-sky-900',
  role: 'Salesforce SE',
}
const BRIAN: Teammate = {
  name: 'Brian Wright',
  initials: 'BW',
  tintClass: 'bg-emerald-200 text-emerald-900',
  role: 'Sales Manager',
}
const ALEX: Teammate = {
  name: 'Alex McKinney',
  initials: 'AM',
  tintClass: 'bg-rose-200 text-rose-900',
  role: 'Deal Desk',
}

/**
 * Julie Sweet's avatar tint — the same `bg-violet-200 text-violet-900`
 * pairing the {@link PinnacleCustomerCollabStage} meeting card's
 * organizer chip uses, so Julie reads as the same persona across
 * both Pinnacle stages.
 */
const JULIE_AVATAR: { initials: string; tintClass: string } = {
  initials: 'JS',
  tintClass: 'bg-violet-200 text-violet-900',
}

function YesterdayThread() {
  return (
    <div className="flex flex-col gap-6">
      <DateDivider label="Yesterday" />
      <TeamBubble
        author={{ kind: 'me' }}
        timestamp="3:45 PM"
        body={
          <p>
            Team — quick prep for tomorrow&apos;s QBR with <strong>Jane Smith</strong> and{' '}
            <strong>Stan Patel</strong> at Pinnacle. Marie, can you bring the SE deck for Phase 2?
          </p>
        }
      />
      <TeamBubble
        author={{ kind: 'them', teammate: MARIE }}
        timestamp="3:52 PM"
        body={
          <p>
            Yes — I&apos;ll have the updated APAC rollout slides ready by EOD. Anything specific
            you want me to lead with?
          </p>
        }
      />
      <TeamBubble
        author={{ kind: 'me' }}
        timestamp="3:55 PM"
        body={
          <p>
            Lead with the <strong>SSO migration dependency</strong> — Jane flagged it as a
            blocker on her end, so I want us out ahead of it.
          </p>
        }
      />
      <TeamBubble
        author={{ kind: 'them', teammate: BRIAN }}
        timestamp="4:10 PM"
        body={
          <p>
            Heads up — Stan pushed hard on <strong>pricing concessions</strong> last call. Make
            sure we walk in with the volume-discount tier already locked so we&apos;re not
            negotiating live.
          </p>
        }
      />
      <TeamBubble
        author={{ kind: 'them', teammate: ALEX }}
        timestamp="4:32 PM"
        body={
          <p>
            Got it. I&apos;ll have the <strong>updated tier sheet</strong> ready in the morning —
            already cleared with deal desk and finance.
          </p>
        }
      />
      <TeamBubble
        author={{ kind: 'me' }}
        timestamp="4:38 PM"
        body={
          <p>
            Perfect. Let&apos;s plan to <strong>huddle 30 min before the 9 AM call</strong> to
            align on talk-track and divide up follow-ups in advance.
          </p>
        }
      />
      <TeamBubble
        author={{ kind: 'them', teammate: MARIE }}
        timestamp="4:42 PM"
        body={<p>Sounds good. See you at 8:30.</p>}
      />
    </div>
  )
}

function DateDivider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3" role="separator" aria-label={label}>
      <span className="h-px flex-1 bg-teams-border-subtle" aria-hidden />
      <span className="text-[12px] font-semibold uppercase tracking-wide text-teams-text-secondary">
        {label}
      </span>
      <span className="h-px flex-1 bg-teams-border-subtle" aria-hidden />
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Today's scripted Agentforce thread                                         */
/* -------------------------------------------------------------------------- */

function TodayAgentforceThread({
  phase,
  julieSentAt,
  julieMessage,
  agentDraftAt,
  oppCardAt,
}: {
  phase: ThreadPhase
  julieSentAt: string | null
  julieMessage: string
  agentDraftAt: string | null
  oppCardAt: string | null
}) {
  const showJulie = phase !== 'autotyping' && julieSentAt
  if (!showJulie) {
    return (
      <div className="flex flex-col gap-6">
        <DateDivider label="Today" />
      </div>
    )
  }

  /*
   * Replies threaded under Julie's post.  Use an explicit
   * counter so the "X replies" label below the parent stays
   * truthful as each agent message lands.
   */
  const replies: ReactNode[] = []
  if (phase === 'agent-typing-1') {
    replies.push(<AgentforceTypingRow key="t1" />)
  }
  if (agentDraftAt) {
    replies.push(
      <AgentforceReplyBubble
        key="draft"
        timestamp={agentDraftAt}
        body={<p>{AGENT_DRAFT_BODY}</p>}
      />,
    )
  }
  if (phase === 'opp-typing-2') {
    replies.push(<AgentforceTypingRow key="t2" />)
  }
  if (oppCardAt) {
    replies.push(
      <AgentforceReplyBubble
        key="card"
        timestamp={oppCardAt}
        wide
        body={<OpportunityPendingConfirmBubbleInline body={OPP_REPLY_BODY} />}
      />,
    )
  }

  const replyCount = replies.length

  return (
    <div className="flex flex-col gap-6">
      <DateDivider label="Today" />
      <TeamBubble
        author={{ kind: 'me' }}
        timestamp={julieSentAt}
        body={<p className="whitespace-pre-wrap break-words">{julieMessage}</p>}
      />
      {replyCount > 0 ? (
        /*
         * Reply chain hugs the right edge of the canvas and
         * shares the **same width cap** as Julie's
         * `@agentforce` bubble (`min(85%,32rem)`) so the column's
         * left edge lines up flush with Julie's bubble's left
         * edge — reads as a sub-thread directly under her post
         * rather than a wider band underneath it.  `self-end`
         * pushes the column to the trailing edge of the parent
         * flex-column.  Left-border / left-padding chrome is
         * retained so the indent still telegraphs "these are
         * replies" visually; agent bubbles inside continue to
         * flow left-aligned within the column.  Wide bubbles
         * (Opportunity draft card) cap at the column's
         * 32rem ceiling — slightly narrower than their canonical
         * 640px max but the adaptive card still renders
         * cleanly.
         */
        <div className="-mt-4 flex w-full max-w-[min(95%,44rem)] flex-col gap-4 self-end border-l-2 border-teams-brand/30 pl-4">
          <p className="text-[12px] font-medium uppercase tracking-wide text-teams-text-secondary">
            {replyCount} {replyCount === 1 ? 'reply' : 'replies'}
          </p>
          {replies}
        </div>
      ) : null}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Agentforce reply bubble (threaded)                                         */
/* -------------------------------------------------------------------------- */

function AgentforceReplyBubble({
  timestamp,
  body,
  wide = false,
}: {
  timestamp: string
  body: ReactNode
  /** Drop the standard 32rem bubble cap for cards (`OpportunityPendingConfirmBubbleInline`). */
  wide?: boolean
}) {
  return (
    <article className="flex min-w-0 gap-3" aria-label="Agentforce reply">
      <AgentforceAvatar />
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-baseline gap-2">
          <span className="text-[14px] font-semibold text-teams-text-primary">Agentforce</span>
          <span className="text-[12px] text-teams-text-secondary">{timestamp}</span>
        </div>
        <div className={`group/msgwrap relative min-w-0 ${wide ? 'max-w-[min(95%,640px)]' : 'max-w-[min(95%,32rem)]'}`}>
          <MessageHoverReactions />
          <div className="rounded-lg rounded-bl-sm bg-teams-surface px-4 py-3 text-[14px] leading-5 text-teams-text-primary shadow-[0_1px_2px_rgb(0_0_0/0.06)]">
            {body}
          </div>
        </div>
      </div>
    </article>
  )
}

function AgentforceTypingRow() {
  return (
    <article className="flex min-w-0 gap-3" aria-label="Agentforce is typing">
      <AgentforceAvatar />
      <div className="min-w-0 flex-1">
        <div
          className="inline-flex items-center gap-1 self-start rounded-lg rounded-bl-sm bg-teams-surface px-4 py-3 shadow-[0_1px_2px_rgb(0_0_0/0.06)]"
          role="status"
          aria-label="Agentforce is typing"
        >
          <span className="size-1.5 animate-bounce rounded-full bg-[#9b9b9b] [animation-delay:-0.3s]" />
          <span className="size-1.5 animate-bounce rounded-full bg-[#9b9b9b] [animation-delay:-0.15s]" />
          <span className="size-1.5 animate-bounce rounded-full bg-[#9b9b9b]" />
        </div>
      </div>
    </article>
  )
}

function AgentforceAvatar() {
  return (
    <img
      src={sfConnectorAppIcon}
      alt=""
      aria-hidden
      draggable={false}
      className="mt-5 size-9 shrink-0 select-none rounded-full object-contain"
    />
  )
}

/* -------------------------------------------------------------------------- */
/* Opportunity pending-confirm bubble (Save flow + success toast)             */
/* -------------------------------------------------------------------------- */

/**
 * Inline Opportunity draft card with a Cancel / Save action
 * footer.  Drives its own three-phase save lifecycle:
 *
 *   - `idle`   — editable draft, Cancel + Save footer
 *   - `saving` — Save clicked, Fluent 2 spinner replaces the
 *                Save label (per the user's "match Draft Email
 *                in-progress" spec); footer chrome stays mounted
 *                so layout doesn't shift
 *   - `saved`  — card chrome flips to the read-only saved peer
 *                (no Cancel/Save), `Saved · {time}` pill lands
 *                next to the Record-details eyebrow, and a dark
 *                bottom-center success toast fires for 3.5 s
 *
 * Independent of the parent `ThreadPhase` state machine so the
 * Save flow can render its progress UI without re-orchestrating
 * upstream timers.
 */
function OpportunityPendingConfirmBubbleInline({ body }: { body: string }) {
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle')
  const [savedAt, setSavedAt] = useState<string | null>(null)
  const [toast, setToast] = useState<SaveToastState | null>(null)
  const [cancelled, setCancelled] = useState(false)
  const saveTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (saveTimerRef.current !== null) window.clearTimeout(saveTimerRef.current)
    }
  }, [])

  const handleSave = useCallback(() => {
    if (saveState !== 'idle') return
    setSaveState('saving')
    saveTimerRef.current = window.setTimeout(() => {
      const now = formatNow()
      setSavedAt(now)
      setSaveState('saved')
      setToast({
        id: Date.now(),
        title: 'Opportunity Saved',
        description: `${PINNACLE_PENDING_OPPORTUNITY.name} · Saved at ${now}`,
      })
      /*
       * 2 s saving window per the Jun 25 demo spec — shorter than
       * the AgentforceStage 3 s window so the channel-side flow
       * resolves faster (the seller has already context-switched
       * out of the Opportunity panel by this point, no need to
       * dwell on the spinner).
       */
    }, 2000)
  }, [saveState])

  const handleCancel = useCallback(() => {
    if (saveState !== 'idle') return
    setCancelled(true)
  }, [saveState])

  const isSaving = saveState === 'saving'
  const isSaved = saveState === 'saved'

  const pendingFooter = isSaved || cancelled ? undefined : (
    <div className="flex items-center justify-end gap-2 border-t border-[#e0e0e0] bg-[#fafafa] px-4 py-3">
      <button
        type="button"
        onClick={handleCancel}
        disabled={isSaving}
        aria-disabled={isSaving}
        className="inline-flex h-8 items-center justify-center rounded-md border border-[#d1d1d1] bg-white px-4 text-[13px] font-semibold text-teams-text-primary transition hover:bg-[#f5f5f5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand disabled:cursor-not-allowed disabled:opacity-60"
      >
        Cancel
      </button>
      <button
        type="button"
        onClick={handleSave}
        disabled={isSaving}
        aria-disabled={isSaving}
        className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md bg-teams-brand px-5 text-[13px] font-semibold text-white transition hover:bg-[#4a4ec4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand disabled:cursor-not-allowed disabled:bg-teams-brand disabled:opacity-90"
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
      <p className="whitespace-pre-line text-[13px] leading-[18px] text-teams-text-primary">
        {body}
      </p>
      <div className="mt-3 min-w-0">
        <SalesforceOpportunityUnfurlCard
          opportunity={PINNACLE_PENDING_OPPORTUNITY}
          layout="adaptive"
          stackedFields
          disableAccountLink
          mvpChrome={!isSaved}
          embedded={isSaved}
          inlineEditable
          pendingFooter={pendingFooter}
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

/**
 * Fluent 2 spinner — same SVG `OmegaChannelStage` uses for the
 * "Draft Email" / "Send" in-progress states.  Inlined here so
 * we don't have to lift the helper out of `OmegaChannelStage`
 * (where it lives privately) just to share three lines of
 * markup.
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
/* Bubble                                                                     */
/* -------------------------------------------------------------------------- */

type TeamBubbleAuthor =
  | { kind: 'me' }
  | { kind: 'them'; teammate: Teammate }

/**
 * Teams-style chat bubble for the team thread.
 *
 * Both `me` (Julie Sweet — right-aligned, rose bubble) and
 * `them` (teammates — left-aligned, neutral bubble) variants
 * render a 36px coloured-initials avatar on the **outside**
 * edge of the bubble.  Julie's `JS` avatar sits on the right
 * (matches the Pinnacle Customer Collab stage's organizer
 * styling) so the channel reads as a peer-to-peer team thread
 * with consistent author identity on both sides.
 */
function TeamBubble({
  author,
  timestamp,
  body,
}: {
  author: TeamBubbleAuthor
  timestamp: string
  body: ReactNode
}) {
  const mine = author.kind === 'me'
  const name = mine ? 'Julie Sweet' : author.teammate.name
  const eyebrow = mine ? null : author.teammate.role
  const avatar = mine ? (
    <Avatar
      initials={JULIE_AVATAR.initials}
      tintClass={JULIE_AVATAR.tintClass}
      ariaLabel="Julie Sweet"
    />
  ) : (
    <Avatar
      initials={author.teammate.initials}
      tintClass={author.teammate.tintClass}
      ariaLabel={author.teammate.name}
    />
  )
  return (
    <article
      className={`flex min-w-0 gap-3 ${mine ? 'flex-row-reverse' : ''}`}
      aria-label={`${name} post`}
    >
      {avatar}
      <div className={`flex min-w-0 max-w-[min(85%,32rem)] flex-col ${mine ? 'items-end' : 'items-start'}`}>
        <div className={`mb-1 flex items-baseline gap-2 ${mine ? 'flex-row-reverse' : ''}`}>
          <span className="text-[14px] font-semibold text-teams-text-primary">{name}</span>
          <span className="text-[12px] text-teams-text-secondary">{timestamp}</span>
          {eyebrow ? (
            <span className="text-[11px] uppercase tracking-wide text-teams-text-secondary">
              · {eyebrow}
            </span>
          ) : null}
        </div>
        <div className="group/msgwrap relative min-w-0">
          <MessageHoverReactions />
          <div
            className={`rounded-lg px-4 py-3 text-[14px] leading-5 text-teams-text-primary ${
              mine
                ? 'rounded-br-sm bg-teams-bubble-mine'
                : 'rounded-bl-sm bg-teams-surface shadow-[0_1px_2px_rgb(0_0_0/0.06)]'
            }`}
          >
            {body}
          </div>
        </div>
      </div>
    </article>
  )
}

function Avatar({
  initials,
  tintClass,
  ariaLabel,
}: {
  initials: string
  tintClass: string
  ariaLabel: string
}) {
  return (
    <span
      aria-label={ariaLabel}
      className={`mt-5 flex size-9 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold leading-none ${tintClass}`}
    >
      {initials}
    </span>
  )
}

/* -------------------------------------------------------------------------- */
/* Shared tab                                                                 */
/* -------------------------------------------------------------------------- */

function SharedPlaceholder() {
  return (
    <div className="mx-auto flex max-w-[640px] flex-col items-center py-16 text-center">
      <p className="text-sm font-semibold text-teams-text-primary">Shared</p>
      <p className="mt-2 text-sm text-teams-text-secondary">
        Files, decks, and links shared in the Pinnacle Industries team channel will appear here.
      </p>
    </div>
  )
}

/*
 * `AgentforcePlaceholder` was removed Jun 25 — at the time the
 * Agentforce channel tab mounted the full `<AgentforceStage />`
 * surface directly so the internal team got the same chrome
 * shipped on the Salesforce app → Agentforce tab.  Both the
 * mount and the channel-level Agentforce tab itself were
 * retired Jun 26 in a sweep that pulled the tab from every chat
 * / channel header across every variant — the Agentforce
 * surface now lives only on the Salesforce app tab, which is
 * its canonical home.
 */
