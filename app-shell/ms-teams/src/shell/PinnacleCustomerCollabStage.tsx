/**
 * "Pinnacle Customer Collab" Teams channel stage.
 *
 * Reached by clicking the `channel-pinnacle-shared` row in the
 * Chat → Channels rail (Chats accordion).  Routed by
 * `MainStage` when the active chat-id is
 * {@link PINNACLE_CUSTOMER_COLLAB_CHANNEL_ID}.
 *
 * Renders a Teams **meeting-channel** chrome rather than the
 * regular team-channel chrome used by `OmegaChannelStage`:
 *
 *   ┌─────────────────────────────────────────────────────────────────────┐
 *   │ P Pinnacle Customer Collab    Chat | Shared | Q&A                   │
 *   │                                            [Join]  21  📅 🔍 ⋯      │
 *   ├─────────────────────────────────────────────────────────────────────┤
 *   │ ── Yesterday ──                                                     │
 *   │ JS Jane Smith  4:12 PM                                              │
 *   │     "Quick agenda for tomorrow's QBR…"                              │
 *   │                                       Julie Sweet · 4:38 PM  JS     │
 *   │                                       "Sounds good — I'll bring…"   │
 *   │ JS Jane Smith  5:01 PM                                              │
 *   │     "Add the SSO migration update…"                                 │
 *   │                                                                     │
 *   │ ⌨  Type a message in Pinnacle Customer Collab                       │
 *   └─────────────────────────────────────────────────────────────────────┘
 *
 *   Click `[Join]` ↓
 *   ┌──────────────────────────────────────────── [ Close ] ──┐
 *   │           Choose your audio and video settings for       │
 *   │           Pinnacle Q4 QBR — Pricing & Phase 2 (h2)       │
 *   │     ┌────────────────────────────────────────────┐       │
 *   │     │           ( JS )                            │       │
 *   │     │      [  Join now  ]                         │       │
 *   │     │  📷ᴼᶠᶠ ━ │ 🎤ᴼᶠᶠ ━ │ ⚙                       │       │
 *   │     └────────────────────────────────────────────┘       │
 *   │                Other join options                        │
 *   │     [🔇 Audio off] [📞 Phone audio*] [🏢 Add a room]       │
 *   └─────────────────────────────────────────────────────────┘
 *
 * Pre-meeting workspace (Jun 25 rework) — the channel narrative
 * lands the seller **before** the QBR rather than after it.
 * Jane + Julie traded agenda items yesterday afternoon and
 * the meeting is about to start; the seller clicks `Join` in
 * the header to enter the pre-join dialog (light page backdrop
 * + dark Teams video preview card with the JS circle avatar,
 * mute toggles, and Other-join-options strip).  The previous
 * post-meeting "Meeting ended" recap card / View-recap → drop
 * choreography / Copy-link → Internal-channel handoff lived
 * in this file and was removed in the same rework — recover
 * from git history if the post-meeting recap UX is restored.
 */

import type { ReactNode } from 'react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  CalendarLtr20Regular,
  Call20Regular,
  Dismiss20Regular,
  Mic20Filled,
  MicOff20Regular,
  MoreHorizontal20Regular,
  People20Regular,
  Search20Regular,
  Settings20Regular,
  Share20Regular,
  Speaker220Regular,
  Video20Filled,
  VideoOff20Regular,
} from '@fluentui/react-icons'
import { MessageHoverReactions } from './MessageHoverReactions'
import { consumePinnacleMeetingScene } from './pinnacleMeetingScene'
import { TeamsComposerBar } from './TeamsComposerBar'

type MeetingChannelTab = 'chat' | 'shared' | 'q-and-a'

const TABS: { id: MeetingChannelTab; label: string }[] = [
  { id: 'chat', label: 'Chat' },
  { id: 'shared', label: 'Shared' },
  { id: 'q-and-a', label: 'Q&A' },
]

/*
 * Meeting-phase state machine driving the channel's center
 * panel.  Distinct phases let the same `<main>` host the
 * pre-meeting agenda chat, the pre-join chrome, the in-meeting
 * dark overlay, and the post-meeting recap chips without
 * stacking conditional ternaries inside the JSX:
 *
 *   - `'pre'`         Default landing.  Yesterday agenda
 *                     bubbles + composer; Join header button
 *                     transitions to `'pre-join'`.
 *   - `'pre-join'`    Inline pre-join card (dark video chrome
 *                     with JS avatar, Camera/Mic toggles,
 *                     Other join options strip) replaces the
 *                     chat feed.  Join now transitions to
 *                     `'in-meeting'`; Close drops back to
 *                     `'pre'`.
 *   - `'in-meeting'`  Full-screen dark Teams meeting overlay
 *                     covers the entire shell for ~5 s to
 *                     simulate the 30 min call.  Auto-
 *                     transitions to `'post'`.
 *   - `'post'`        Yesterday agenda + Today "Meeting
 *                     started · 9:00 AM" / "Meeting ended ·
 *                     9:30 AM" event chips.  Re-clicking Join
 *                     does NOT bounce back into the pre-join
 *                     flow (the meeting already happened).
 */
type MeetingPhase = 'pre' | 'pre-join' | 'in-meeting' | 'post'

const MEETING_TITLE = 'Pinnacle Q4 QBR — Pricing & Phase 2'
/*
 * In-meeting overlay choreography (Jun 25 rework):
 *
 *   t=0      `Join now` → overlay mounts on the 2×2 participant
 *            tile grid with the running 00:NN / 30:00 elapsed-
 *            time counter.
 *   t=4 s    Full-screen translucent "30 min later…" caption
 *            fades in across the dark grid.  Reads as the
 *            audience-visible time-jump cue.
 *   t=5 s    Spin-off animation kicks in (1.2 s) — the entire
 *            overlay scales down, rotates, and fades out as one
 *            unit.  Visually distinctive enough that the
 *            transition itself reads as "the meeting just
 *            wrapped".
 *   t=6.2 s  Overlay unmounts; `phase` flips to `'post'` and the
 *            channel renders the Today Meeting started/ended
 *            chips.
 *
 * Individual constants stay co-located so the demo cadence is
 * tunable from a single block.
 */
const IN_MEETING_TIME_JUMP_MS = 4000
const IN_MEETING_SPIN_OFF_MS = 5000
const IN_MEETING_SPIN_OFF_DURATION_MS = 1200
const IN_MEETING_TOTAL_MS = IN_MEETING_SPIN_OFF_MS + IN_MEETING_SPIN_OFF_DURATION_MS

export function PinnacleCustomerCollabStage() {
  const [tab, setTab] = useState<MeetingChannelTab>('chat')
  const [draft, setDraft] = useState('')
  /*
   * `phase` (Jun 25) — drives the channel center panel.  On
   * mount, consumes any armed scene from
   * `pinnacleMeetingScene.ts` (e.g. "3.3 • Meeting recap"
   * Demo Link arms `'post'` so the seller lands directly on
   * the post-meeting state); falls back to the default `'pre'`
   * landing otherwise.  Subsequent transitions are driven by
   * user interaction (Join → pre-join, Join now → in-meeting,
   * 5 s timer → post).
   */
  const [phase, setPhase] = useState<MeetingPhase>(() => {
    const armed = consumePinnacleMeetingScene()
    return armed === 'post' ? 'post' : 'pre'
  })
  const composerRef = useRef<HTMLTextAreaElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = useCallback((smooth = false) => {
    const root = scrollRef.current
    if (!root) return
    requestAnimationFrame(() => {
      root.scrollTo({
        top: root.scrollHeight,
        behavior: smooth ? 'smooth' : 'auto',
      })
    })
  }, [])

  /*
   * Land the user at the bottom of the feed on mount + every
   * time the active tab or phase changes — the most recent
   * Today event chip (post-meeting) or the latest Jane bubble
   * (pre-meeting) is the narrative entry point and should be
   * visible without scrolling.  Runs in `useLayoutEffect` so
   * the scroll happens before paint, avoiding a top-of-list
   * flash.
   */
  useLayoutEffect(() => {
    scrollToBottom()
  }, [scrollToBottom, tab, phase])

  /*
   * In-meeting → post-meeting transition is driven entirely by
   * `<InMeetingOverlay>` itself now — it owns the time-jump
   * caption + spin-off animation sub-beats and fires
   * `onComplete` once the choreography wraps.  The parent only
   * has to flip `phase` to `'post'` in response, which mounts
   * the post-meeting feed and unmounts the overlay.
   */

  const handleHeaderJoin = useCallback(() => {
    /*
     * Pre-meeting → pre-join.  Post-meeting Join clicks are a
     * no-op (the meeting already happened); ignore them rather
     * than bouncing the user into a stale pre-join surface.
     */
    if (phase === 'post') return
    setPhase('pre-join')
  }, [phase])

  const showComposer = (phase === 'pre' || phase === 'post') && tab === 'chat'

  return (
    <main
      className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white"
      data-name="PinnacleCustomerCollabStage"
    >
      <MeetingChannelHeader
        tab={tab}
        onTabChange={setTab}
        onJoin={handleHeaderJoin}
        joinDisabled={phase === 'post'}
      />

      {phase === 'pre-join' && tab === 'chat' ? (
        <PreMeetingJoinPanel
          meetingTitle={MEETING_TITLE}
          onClose={() => setPhase('pre')}
          onJoinNow={() => setPhase('in-meeting')}
        />
      ) : (
        <div
          ref={scrollRef}
          className="flex min-h-0 flex-1 flex-col overflow-y-auto [scrollbar-gutter:stable]"
        >
          <div className="mx-auto w-full max-w-[820px] px-6 pt-6 pb-4">
            {tab === 'chat' ? (
              <MeetingChatFeed phase={phase} />
            ) : (
              <TabPlaceholder
                title={TABS.find((t) => t.id === tab)?.label ?? ''}
                description={tabPlaceholderCopy(tab)}
              />
            )}
          </div>
        </div>
      )}

      {showComposer ? (
        <div className="shrink-0 border-t border-teams-border-subtle bg-white px-4 pt-2 pb-3 sm:px-8">
          <div className="mx-auto w-full max-w-[820px]">
            <TeamsComposerBar
              ref={composerRef}
              draft={draft}
              setDraft={setDraft}
              onSend={() => setDraft('')}
              placeholder="Type a message in Pinnacle Customer Collab"
            />
          </div>
        </div>
      ) : null}

      {phase === 'in-meeting' ? (
        <InMeetingOverlay
          meetingTitle={MEETING_TITLE}
          onComplete={() => setPhase('post')}
        />
      ) : null}
    </main>
  )
}

/* -------------------------------------------------------------------------- */
/* Meeting-channel header                                                     */
/* -------------------------------------------------------------------------- */

function MeetingChannelHeader({
  tab,
  onTabChange,
  onJoin,
  joinDisabled = false,
}: {
  tab: MeetingChannelTab
  onTabChange: (next: MeetingChannelTab) => void
  onJoin: () => void
  joinDisabled?: boolean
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
          shared]` so the channel reads as a Pinnacle brand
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
          Pinnacle Customer Collab
        </h1>
      </div>

      <nav role="tablist" aria-label="Channel tabs" className="flex shrink-0 items-stretch gap-5">
        {TABS.map((t) => (
          <MeetingChannelTabBtn
            key={t.id}
            label={t.label}
            active={tab === t.id}
            onClick={() => onTabChange(t.id)}
          />
        ))}
      </nav>

      <div className="min-w-0 flex-1" aria-hidden />

      <div className="flex shrink-0 items-center gap-1.5 self-center">
        <button
          type="button"
          onClick={onJoin}
          disabled={joinDisabled}
          aria-disabled={joinDisabled}
          className={`inline-flex h-8 items-center rounded-md px-4 text-[13px] font-semibold text-white transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand ${
            joinDisabled
              ? 'cursor-not-allowed bg-teams-brand/40'
              : 'bg-teams-brand hover:bg-[#4a4ec4]'
          }`}
        >
          Join
        </button>
        <ParticipantsChip count={21} />
        <MeetingHeaderIconBtn aria-label="Meeting notes">
          <CalendarLtr20Regular className="size-5" aria-hidden />
        </MeetingHeaderIconBtn>
        <MeetingHeaderIconBtn aria-label="Search">
          <Search20Regular className="size-5" aria-hidden />
        </MeetingHeaderIconBtn>
        <MeetingHeaderIconBtn aria-label="More channel options">
          <MoreHorizontal20Regular className="size-5" aria-hidden />
        </MeetingHeaderIconBtn>
      </div>
    </header>
  )
}

function MeetingChannelTabBtn({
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

function MeetingHeaderIconBtn({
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

function ParticipantsChip({ count }: { count: number }) {
  return (
    <button
      type="button"
      aria-label={`${count} participants`}
      className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-[12px] font-medium text-teams-text-secondary hover:bg-black/[0.05] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
    >
      <People20Regular className="size-4" aria-hidden />
      <span>{count}</span>
    </button>
  )
}

/* -------------------------------------------------------------------------- */
/* Posts                                                                      */
/*                                                                            */
/* Channel cadence:                                                           */
/*   - Yesterday afternoon: Jane (Pinnacle) and Julie (seller, logged-in     */
/*     user) pre-coordinate the agenda for today's QBR.  Two Jane bubbles    */
/*     incoming on the left, one Julie bubble outgoing on the right          */
/*     (`bg-teams-bubble-mine`, no avatar — mirrors the OmegaChannelStage    */
/*     "me" treatment).                                                      */
/*   - Today (2h 30m ago): A Teams "Meeting ended" system event card with    */
/*     title / time / duration / participants / Recap + Recording CTAs.      */
/* -------------------------------------------------------------------------- */

function MeetingChatFeed({ phase }: { phase: MeetingPhase }) {
  /*
   * Yesterday agenda thread is rendered in every phase that
   * lands on the chat feed (`'pre'` / `'post'` — the pre-join
   * phase short-circuits the feed and the in-meeting phase
   * covers it with the dark overlay).  Post-meeting also
   * appends Today's "Meeting started · 9:00 AM / Meeting ended
   * · 9:30 AM" event chips so the recap landing reads as the
   * call actually having happened.
   */
  return (
    <div className="flex flex-col gap-6">
      <DateDivider label="Yesterday" />
      <ChatBubble
        author="jane"
        timestamp="4:12 PM"
        body={
          <p>
            Hey <strong>Julie</strong> — for tomorrow&apos;s QBR I want to focus on the Q4 pricing
            increase and the Phase 2 rollout timing for APAC. Anything else on your side we
            should make room for?
          </p>
        }
      />
      <ChatBubble
        author="julie"
        timestamp="4:38 PM"
        body={
          <p>
            Sounds good. I&apos;ll bring the volume-discount tier proposal so we can close out the
            pricing thread, plus a draft Phase 2 SOW with the APAC milestone dates. Stan&apos;s
            joining from our side too.
          </p>
        }
      />
      <ChatBubble
        author="jane"
        timestamp="5:01 PM"
        body={
          <p>
            Perfect. Let me also slot in the SSO migration status — our IT team needs a definitive
            timeline before they&apos;ll commit to a deployment window. See you at 9.
          </p>
        }
      />
      {phase === 'post' ? (
        <>
          <DateDivider label="Today" />
          <MeetingEventChip
            kind="started"
            timestamp="9:00 AM"
            label="Meeting started"
          />
          <MeetingEventChip
            kind="ended"
            timestamp="9:30 AM"
            label="Meeting ended · 30 min"
          />
        </>
      ) : null}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Post-meeting event chips                                                   */
/*                                                                            */
/* Lightweight centered system-event rows surfaced in the channel feed once  */
/* the call wraps.  Mirrors the Teams meeting-channel chrome: a circular     */
/* video glyph + label + timestamp on a single line, divider rules on both  */
/* sides.  Two variants — `started` (teal) and `ended` (slate) — visually    */
/* anchor the start vs end of the call without competing with the rest of   */
/* the chat feed.                                                            */
/* -------------------------------------------------------------------------- */

function MeetingEventChip({
  kind,
  timestamp,
  label,
}: {
  kind: 'started' | 'ended'
  timestamp: string
  label: string
}) {
  const tint =
    kind === 'started'
      ? 'bg-emerald-100 text-emerald-700'
      : 'bg-slate-200 text-slate-700'
  return (
    <div
      className="flex items-center gap-3"
      role="status"
      aria-label={`${label} at ${timestamp}`}
    >
      <span className="h-px flex-1 bg-teams-border-subtle" aria-hidden />
      <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-[12px] font-medium text-teams-text-primary ring-1 ring-inset ring-teams-border-subtle">
        <span
          aria-hidden
          className={`inline-flex size-5 items-center justify-center rounded-full ${tint}`}
        >
          <Video20Filled className="size-3" aria-hidden />
        </span>
        <span>{label}</span>
        <span className="text-teams-text-secondary">· {timestamp}</span>
      </span>
      <span className="h-px flex-1 bg-teams-border-subtle" aria-hidden />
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
/* Chat bubble                                                                */
/*                                                                            */
/* `author === 'julie'` resolves to a right-aligned "mine" bubble with no    */
/* avatar (Julie is the logged-in user); `author === 'jane'` renders the     */
/* standard incoming-bubble layout with the JS avatar on the left.           */
/* -------------------------------------------------------------------------- */

type ChatBubbleAuthor = 'julie' | 'jane'

function ChatBubble({
  author,
  timestamp,
  body,
}: {
  author: ChatBubbleAuthor
  timestamp: string
  body: ReactNode
}) {
  const mine = author === 'julie'
  const name = mine ? 'Julie Sweet' : 'Jane Smith'
  const eyebrow = mine ? null : 'Pinnacle Industries'
  return (
    <article
      className={`flex min-w-0 gap-3 ${mine ? 'flex-row-reverse' : ''}`}
      aria-label={`${name} post`}
    >
      {mine ? null : (
        <Avatar initials="JS" tintClass="bg-amber-200 text-amber-900" ariaLabel="Jane Smith" />
      )}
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

/* -------------------------------------------------------------------------- */
/* Removed Jun 25                                                             */
/*                                                                            */
/* The post-meeting recap surfaces — `MeetingEndedCard`, `ParticipantRow`,    */
/* `MeetingFollowupBtn`, `AgentforceThinkingBubble`, `AgentforceRecapBubble`, */
/* `RecapFooterBtn`, `CopyLinkButton`, and `AgentforceAvatar` — were removed  */
/* when the channel narrative shifted from "meeting just ended" to "meeting  */
/* about to start (click Join)".  The CopyLink → Internal-channel autotype   */
/* handoff (`armPinnacleRecapHandoff`) lived inside `CopyLinkButton`; the    */
/* consumer (`PinnacleInternalChannelStage`) is intact and will fire again   */
/* the moment a new producer is wired.  Recover from git history if the      */
/* post-meeting recap UX is restored.                                        */
/* -------------------------------------------------------------------------- */

/* -------------------------------------------------------------------------- */
/* Avatar                                                                     */
/* -------------------------------------------------------------------------- */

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
/* Non-chat tab placeholders                                                  */
/* -------------------------------------------------------------------------- */

function TabPlaceholder({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <div className="mx-auto flex max-w-[640px] flex-col items-center py-16 text-center">
      <p className="text-sm font-semibold text-teams-text-primary">{title}</p>
      <p className="mt-2 text-sm text-teams-text-secondary">{description}</p>
    </div>
  )
}

function tabPlaceholderCopy(tab: MeetingChannelTab) {
  switch (tab) {
    case 'shared':
      return 'Files and links shared during the QBR will appear here once recording stops processing.'
    case 'q-and-a':
      return 'No questions yet. Attendees can drop questions here during or after the meeting.'
    case 'chat':
    default:
      return ''
  }
}

/* -------------------------------------------------------------------------- */
/* Pre-meeting join panel (Jun 25 — inline replacement for the old modal)    */
/*                                                                            */
/* Surfaced when `phase === 'pre-join'` (Header `Join` button click).  Sits  */
/* INLINE inside the channel's main panel — replaces the chat feed entirely  */
/* rather than floating over the whole shell.  The Teams chrome (rail, app   */
/* bar, channel header) stays visible because the panel only occupies the    */
/* main column body.                                                          */
/*                                                                            */
/*   ┌────────────────────────────────────────────── [ × Close ] ─┐           */
/*   │            Choose your audio and video settings for         │           */
/*   │            Pinnacle Q4 QBR — Pricing & Phase 2 (h2)         │           */
/*   │      ┌──────────────────────────────────────────────┐      │           */
/*   │      │                  ( JS )                      │      │           */
/*   │      │             [  Join now  ]                   │      │           */
/*   │      │     📷ᴼᶠᶠ ━ │ 🎤ᴼᶠᶠ ━ │ ⚙                       │      │           */
/*   │      └──────────────────────────────────────────────┘      │           */
/*   │                 Other join options                          │           */
/*   │       [🔇 Audio off] [📞 Phone audio*] [🏢 Add a room]       │           */
/*   └────────────────────────────────────────────────────────────┘           */
/*                                                                            */
/* "Phone audio" is rendered disabled to mirror the Teams default for         */
/* sellers without a paired phone bridge.  No real audio/video pipeline       */
/* runs behind it.  Close drops the phase back to `'pre'`; `Join now`        */
/* transitions to `'in-meeting'` so the parent can mount the full-screen     */
/* meeting overlay.                                                          */
/* -------------------------------------------------------------------------- */

function PreMeetingJoinPanel({
  meetingTitle,
  onClose,
  onJoinNow,
}: {
  meetingTitle: string
  onClose: () => void
  onJoinNow: () => void
}) {
  /*
   * Mute camera + mic by default — the seller is dropping in
   * fresh, no permissions granted yet — and let the user
   * toggle them off-and-on for demo flavor without wiring a
   * real media pipeline.
   */
  const [cameraOn, setCameraOn] = useState(false)
  const [micOn, setMicOn] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-white"
      role="region"
      aria-label={`Pre-join ${meetingTitle}`}
    >
      <div className="mx-auto flex w-full max-w-[760px] flex-1 flex-col items-center px-6 py-8">
        <div className="flex w-full justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#d1d1d1] bg-white px-3 text-[13px] font-semibold text-teams-text-primary transition-colors hover:bg-[#f5f5f5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
          >
            <Dismiss20Regular className="size-4" aria-hidden />
            Close
          </button>
        </div>

        <div className="mt-2 text-center">
          <p className="text-[13px] leading-5 text-teams-text-secondary">
            Choose your audio and video settings for
          </p>
          <h2 className="mt-1 text-[22px] font-bold leading-7 text-teams-text-primary">
            {meetingTitle}
          </h2>
        </div>

        <div className="mt-8 flex w-full max-w-[640px] flex-col items-center rounded-xl bg-[#2a2a2c] px-6 pt-12 pb-6 shadow-[0_12px_32px_rgb(0_0_0/0.18)]">
          <span
            aria-hidden
            className="flex size-24 items-center justify-center rounded-full bg-violet-500 text-[28px] font-semibold leading-none text-white shadow-[0_10px_24px_rgb(0_0_0/0.45)]"
          >
            JS
          </span>

          <button
            type="button"
            onClick={onJoinNow}
            className="mt-7 inline-flex h-9 items-center rounded-md bg-teams-brand px-6 text-[13px] font-semibold text-white transition hover:bg-[#4a4ec4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Join now
          </button>

          <div className="mt-6 flex items-center gap-5">
            <PreJoinToggle
              label={cameraOn ? 'Camera on' : 'Camera off'}
              on={cameraOn}
              onToggle={() => setCameraOn((v) => !v)}
              iconOff={<VideoOff20Regular className="size-5" aria-hidden />}
              iconOn={<Video20Filled className="size-5" aria-hidden />}
            />
            <span className="h-5 w-px bg-white/15" aria-hidden />
            <PreJoinToggle
              label={micOn ? 'Mic on' : 'Mic off'}
              on={micOn}
              onToggle={() => setMicOn((v) => !v)}
              iconOff={<MicOff20Regular className="size-5" aria-hidden />}
              iconOn={<Mic20Filled className="size-5" aria-hidden />}
            />
            <span className="h-5 w-px bg-white/15" aria-hidden />
            <button
              type="button"
              aria-label="Device settings"
              className="grid size-8 place-items-center rounded-md text-white/75 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Settings20Regular className="size-5" aria-hidden />
            </button>
          </div>
        </div>

        <p className="mt-8 text-[13px] font-semibold text-teams-text-primary">Other join options</p>
        <div className="mt-3 flex items-center gap-2">
          <OtherJoinOption
            label="Audio off"
            icon={<Speaker220Regular className="size-4" aria-hidden />}
          />
          <OtherJoinOption
            label="Phone audio"
            icon={<Call20Regular className="size-4" aria-hidden />}
            disabled
          />
          <OtherJoinOption
            label="Add a room"
            icon={<CalendarLtr20Regular className="size-4" aria-hidden />}
          />
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* In-meeting overlay                                                         */
/*                                                                            */
/* Full-shell dark Teams meeting surface that covers the entire app from      */
/* `Join now` until the post-meeting recap lands.  Choreographs three         */
/* sub-beats so the audience reads the call → time-jump → cut-to-recap        */
/* transition as a continuous visual cue (see `IN_MEETING_*` constants):     */
/*                                                                            */
/*   1. 0 – 4 s   meeting tile grid + ticking 00:NN / 30:00 elapsed clock    */
/*   2. 4 – 5 s   full-screen "30 min later…" caption fades in over the grid */
/*   3. 5 – 6.2 s overlay scales down, rotates, and fades out as a unit      */
/*                                                                            */
/* Renders as a `fixed inset-0` layer so it sits ABOVE the rail / app bar /  */
/* channel header — mirrors the real Teams meeting UI which takes over the   */
/* whole window once a call starts.  No close affordance — the overlay self- */
/* dismisses via the spin-off timer, which fires `onComplete` so the parent  */
/* can flip the channel into its post-meeting state.                         */
/* -------------------------------------------------------------------------- */

type OverlayPhase = 'meeting' | 'time-jump' | 'spin-off'

function InMeetingOverlay({
  meetingTitle,
  onComplete,
}: {
  meetingTitle: string
  onComplete: () => void
}) {
  const [subPhase, setSubPhase] = useState<OverlayPhase>('meeting')

  /*
   * Tick a virtual call clock from 9:00 AM → 9:30 AM over the
   * meeting tile-grid window (0 – 4 s).  Pure visual flair —
   * no real elapsed time is tracked, just a smooth `00:NN /
   * 30:00` sweep so the audience reads the time-lapse beat
   * before the "30 min later…" caption takes over.
   */
  const [elapsedSec, setElapsedSec] = useState(0)
  useEffect(() => {
    /*
     * Bump every 50 ms so the displayed clock sweeps smoothly
     * across the tile-grid window (≈80 frames over 4 s).
     * Stops at `30 * 60` to avoid overshoot if the time-jump
     * caption mounts a frame late.
     */
    const total = 30 * 60
    const step = total / (IN_MEETING_TIME_JUMP_MS / 50)
    const interval = window.setInterval(() => {
      setElapsedSec((prev) => Math.min(total, prev + step))
    }, 50)
    return () => window.clearInterval(interval)
  }, [])

  /*
   * Sub-phase choreography (`meeting → time-jump → spin-off`)
   * + `onComplete` fire-once trigger.  All four timers queued
   * up front so cleanup on unmount cancels everything in one
   * pass; the parent's `onComplete` flip drops this whole
   * overlay so any in-flight timers are torn down naturally
   * regardless.
   */
  useEffect(() => {
    const toTimeJump = window.setTimeout(() => setSubPhase('time-jump'), IN_MEETING_TIME_JUMP_MS)
    const toSpinOff = window.setTimeout(() => setSubPhase('spin-off'), IN_MEETING_SPIN_OFF_MS)
    const toComplete = window.setTimeout(() => onComplete(), IN_MEETING_TOTAL_MS)
    return () => {
      window.clearTimeout(toTimeJump)
      window.clearTimeout(toSpinOff)
      window.clearTimeout(toComplete)
    }
  }, [onComplete])

  const mm = Math.floor(elapsedSec / 60)
  const ss = Math.floor(elapsedSec % 60)
  const elapsedLabel = `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`

  const isSpinningOff = subPhase === 'spin-off'
  const showTimeJump = subPhase === 'time-jump' || subPhase === 'spin-off'

  return (
    <div
      className={`fixed inset-0 z-[60] flex flex-col bg-[#1f1f1f] text-white transition-all ease-in [transform-origin:50%_50%] ${
        isSpinningOff
          ? 'pointer-events-none scale-0 rotate-[480deg] opacity-0'
          : 'scale-100 rotate-0 opacity-100'
      }`}
      style={{
        transitionDuration: isSpinningOff ? `${IN_MEETING_SPIN_OFF_DURATION_MS}ms` : '0ms',
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`In meeting: ${meetingTitle}`}
    >
      <header className="flex h-[52px] shrink-0 items-center justify-between border-b border-white/10 px-5">
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className="inline-flex size-7 items-center justify-center rounded-full bg-rose-500/90 text-[11px] font-semibold leading-none"
          >
            <span className="size-2 rounded-full bg-white" />
          </span>
          <div className="flex flex-col">
            <span className="text-[13px] font-semibold leading-4">{meetingTitle}</span>
            <span className="text-[11px] text-white/60">In progress · 4 attendees</span>
          </div>
        </div>
        <div className="flex items-center gap-3 text-[12px] text-white/70">
          <span className="font-mono tabular-nums" aria-live="polite">
            {elapsedLabel} <span className="text-white/40">/ 30:00</span>
          </span>
          <span className="hidden text-white/40 sm:inline">·</span>
          <span className="hidden text-white/60 sm:inline">9:00 AM – 9:30 AM</span>
        </div>
      </header>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-6 py-6">
        <div className="grid w-full max-w-[1100px] grid-cols-2 grid-rows-2 gap-3">
          <MeetingTile
            initials="JS"
            tint="bg-violet-500"
            name="Julie Sweet"
            role="Salesforce · AE (you)"
            speaking
          />
          <MeetingTile
            initials="JS"
            tint="bg-amber-500"
            name="Jane Smith"
            role="Pinnacle Industries · VP Sales Ops"
          />
          <MeetingTile
            initials="SP"
            tint="bg-emerald-500"
            name="Stan Patel"
            role="Pinnacle Industries · CIO"
          />
          <MeetingTile
            initials="MN"
            tint="bg-sky-500"
            name="Marie Ng"
            role="Salesforce · Solution Engineer"
          />
        </div>
      </div>

      <footer className="flex shrink-0 items-center justify-between border-t border-white/10 px-6 py-4">
        <div className="text-[12px] text-white/50">Meeting started at 9:00 AM</div>
        <div className="flex items-center gap-3">
          <MeetingControlBtn aria-label="Toggle camera">
            <VideoOff20Regular className="size-5" aria-hidden />
          </MeetingControlBtn>
          <MeetingControlBtn aria-label="Toggle mic">
            <MicOff20Regular className="size-5" aria-hidden />
          </MeetingControlBtn>
          <MeetingControlBtn aria-label="Share screen">
            <Share20Regular className="size-5" aria-hidden />
          </MeetingControlBtn>
          <MeetingControlBtn aria-label="More">
            <MoreHorizontal20Regular className="size-5" aria-hidden />
          </MeetingControlBtn>
          <button
            type="button"
            aria-label="Leave meeting"
            disabled
            className="inline-flex h-9 items-center gap-2 rounded-md bg-rose-600/80 px-4 text-[13px] font-semibold text-white"
          >
            <Call20Regular className="size-4 rotate-[135deg]" aria-hidden />
            Leave
          </button>
        </div>
        <div className="text-[12px] text-white/50">
          Auto-ending in a few seconds…
        </div>
      </footer>

      {/*
        "30 min later…" time-jump caption (Jun 25) — full-screen
        translucent overlay that fades in at t=4 s over the dark
        meeting grid.  Stays visible through the spin-off
        animation so the spinning surface carries the caption
        with it as one unit.  `pointer-events-none` keeps the
        underlying meeting UI from being click-blocked even
        though the caption is visually full-bleed.
      */}
      <div
        aria-hidden={!showTimeJump}
        className={`pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/60 backdrop-blur-[2px] transition-opacity duration-700 ease-out ${
          showTimeJump ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <p className="select-none text-center text-[clamp(48px,8vw,96px)] font-bold tracking-tight text-white drop-shadow-[0_4px_24px_rgb(0_0_0/0.5)]">
          30 min later<span className="text-white/60">…</span>
        </p>
      </div>
    </div>
  )
}

function MeetingTile({
  initials,
  tint,
  name,
  role,
  speaking = false,
}: {
  initials: string
  tint: string
  name: string
  role: string
  speaking?: boolean
}) {
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-lg bg-[#2a2a2c] ${
        speaking ? 'ring-2 ring-teams-brand' : 'ring-1 ring-white/5'
      }`}
    >
      <span
        aria-hidden
        className={`flex size-16 items-center justify-center rounded-full text-[20px] font-semibold leading-none text-white shadow-[0_8px_16px_rgb(0_0_0/0.45)] ${tint}`}
      >
        {initials}
      </span>
      <div className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-md bg-black/55 px-2 py-1 text-[11px] text-white">
        <MicOff20Regular className="size-3" aria-hidden />
        <span className="font-medium">{name}</span>
        <span className="text-white/60">— {role}</span>
      </div>
      {speaking ? (
        <div className="absolute top-2 right-2 rounded bg-teams-brand px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide">
          Speaking
        </div>
      ) : null}
    </div>
  )
}

function MeetingControlBtn({
  children,
  ...rest
}: {
  children: ReactNode
  'aria-label': string
}) {
  return (
    <button
      type="button"
      disabled
      className="grid size-9 place-items-center rounded-md bg-white/10 text-white/85 transition-colors hover:bg-white/15 disabled:cursor-default"
      {...rest}
    >
      {children}
    </button>
  )
}

function PreJoinToggle({
  label,
  on,
  onToggle,
  iconOff,
  iconOn,
}: {
  label: string
  on: boolean
  onToggle: () => void
  iconOff: ReactNode
  iconOn: ReactNode
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onToggle}
      className="flex items-center gap-2 text-white/80 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      <span aria-hidden>{on ? iconOn : iconOff}</span>
      <span
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
          on ? 'bg-teams-brand' : 'bg-white/25'
        }`}
        aria-hidden
      >
        <span
          className={`absolute size-4 rounded-full bg-white shadow-[0_1px_2px_rgb(0_0_0/0.35)] transition-transform ${
            on ? 'translate-x-[18px]' : 'translate-x-[2px]'
          }`}
        />
      </span>
    </button>
  )
}

function OtherJoinOption({
  label,
  icon,
  disabled = false,
}: {
  label: string
  icon: ReactNode
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      className={`inline-flex h-9 items-center gap-2 rounded-md border px-3 text-[13px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand ${
        disabled
          ? 'cursor-not-allowed border-[#e5e5e5] bg-white text-[#bdbdbd]'
          : 'border-[#d1d1d1] bg-white text-teams-text-primary hover:bg-[#f5f5f5]'
      }`}
    >
      <span aria-hidden className={disabled ? 'text-[#bdbdbd]' : 'text-teams-text-secondary'}>
        {icon}
      </span>
      {label}
    </button>
  )
}
