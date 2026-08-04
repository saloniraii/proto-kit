import type { ChatMessage, SalesforceAccountCard } from './chatTypes'

export type ChatThreadId = string

export type ChatListEntry = {
  id: ChatThreadId
  name: string
  time: string
  snippet: string
  pinned?: boolean
  /**
   * Optional override for the avatar initials shown in the chat list and
   * conversation header. When the chat label diverges from the underlying
   * person's name (e.g. "Cassidy Records (v1)" but the contact is still
   * Cassidy Alvarez → "CA"), set this so the bubble keeps the right
   * letters.
   */
  avatarInitials?: string
}

export const CHRISTY_RECORDS_V1_CHAT_ID: ChatThreadId = 'christy-fair'
export const CHRISTY_RECORDS_V2_CHAT_ID: ChatThreadId = 'christy-records-v2'

/**
 * Read-only archived snapshot of the Cassidy Alvarez conversation.
 * The thread is seeded with the initial 4 messages plus every timelapse
 * step already played out (steps 1–4) so the user can browse the
 * complete deal lifecycle without clicking the Time Lapse button.
 *
 * Not a member of `CHRISTY_TIMELAPSE_CHAT_IDS` in `TeamsChrome.tsx`,
 * so no Time Lapse button is shown when this chat is active.
 */
export const CASSIDY_ARCHIVED_CHAT_ID: ChatThreadId = 'cassidy-archived'

/**
 * Archived v3 — frozen snapshot of the original adaptive-card
 * experience: same seed + timelapse content as every other Cassidy
 * chat (split unfurl bubbles for Account / Contact / Opportunity /
 * Plan), rendered with the adaptive layout where clicking a record
 * card opens the right-rail Salesforce detail panel. Sits between
 * the older legacy variants and the live experiments below so the
 * demo can show the panel-on-click flow side-by-side with the newer
 * expand/collapse and modal designs.
 */
export const CASSIDY_ARCHIVED_V3_CHAT_ID: ChatThreadId = 'cassidy-archived-v3'

/**
 * Cassidy Alvarez — the live experience the demo is iterating on
 * (user-facing name is just "Cassidy Alvarez" now that the four v[#]
 * archived snapshots are hidden from the default chat list). Renders
 * adaptive Lead / Account / Contact / Opportunity / Account Plan
 * unfurls with a stacked label-over-value field grid and a Salesforce
 * attribution footer ("Data provided by Salesforce" + "Last updated
 * <time>" + refresh icon). Card clicks no longer launch a side panel
 * or modal — the footer Refresh button is the only mutating action
 * surfaced inline.
 *
 * The constant name is retained from the prior "modal" iteration
 * (it used to launch a Microsoft Teams task-module style modal) so
 * call-sites in MainStage don't churn while we keep evolving the
 * surface. The user-facing name updates with each iteration.
 */
export const CASSIDY_MODAL_CHAT_ID: ChatThreadId = 'cassidy-modal'

/**
 * Chat surfaced when the app loads at the bare URL — points at the
 * "Cassidy Alvarez" thread so visitors land on the live
 * adaptive-card build the demo is currently iterating on. Earlier
 * defaults pointed at `marie-beaudouin` (a generic teammate thread)
 * and then `CHRISTY_RECORDS_V2_CHAT_ID` (the v4 expand/collapse
 * archived snapshot); the current target is the canonical
 * Salesforce attribution-footer build hosted by `CASSIDY_MODAL_CHAT_ID`.
 */
export const DEFAULT_CHAT_ID: ChatThreadId = CASSIDY_MODAL_CHAT_ID

/** @deprecated Renamed to {@link CHRISTY_RECORDS_V1_CHAT_ID}. Kept as an alias. */
export const CHRISTY_FAIR_CHAT_ID: ChatThreadId = CHRISTY_RECORDS_V1_CHAT_ID

/**
 * Synthetic chat-id for the "Omega - Salesforce Account" Teams
 * channel surfaced in the Chat → Channels filter pill. The id is
 * routed by `MainStage` to render `OmegaChannelStage` instead of
 * the regular conversation pane. Lives here (rather than in
 * `TeamsChrome`) to avoid the `MainStage <-> TeamsChrome` import
 * cycle that would otherwise be introduced.
 */
export const OMEGA_CHANNEL_ID: ChatThreadId = 'omega-salesforce-account'

/**
 * Synthetic chat-id for the "Pinnacle Customer Collab" Teams
 * channel surfaced in the Chat → Channels rail under the Chats
 * accordion (PrimaryRail row id `channel-pinnacle-shared`).
 * Routed by `MainStage` to render the
 * `PinnacleCustomerCollabStage` — a Teams meeting-channel
 * style stage that hosts the post-meeting recap conversation
 * between Jane Smith (Pinnacle customer contact) and Julie
 * Sweet (Salesforce seller).  Lives here (rather than in
 * `PrimaryRail` or the new stage file) so the constant is
 * reachable by both the routing host and any future cross-
 * surface hand-off that needs to navigate the user here.
 */
export const PINNACLE_CUSTOMER_COLLAB_CHANNEL_ID: ChatThreadId = 'pinnacle-customer-collab'

/**
 * Synthetic chat-id for the **internal** Pinnacle Industries
 * Teams channel — the pinned `channel-pinnacle-internal` row
 * in the Channels rail.  Routed by `MainStage` to render the
 * `PinnacleInternalChannelStage`, which hosts the seller-side
 * sales team's prep / coaching conversations (Julie Sweet +
 * Marie Ng + Brian Wright + Alex McKinney) ahead of the
 * customer-facing QBR that ends up in the
 * {@link PINNACLE_CUSTOMER_COLLAB_CHANNEL_ID} channel.
 */
export const PINNACLE_INTERNAL_CHANNEL_ID: ChatThreadId = 'pinnacle-internal-team'

export const CHAT_LIST: ChatListEntry[] = [
  { id: 'ray-tanaka', name: 'Ray Tanaka', time: '1:47 PM', snippet: 'Sounds good — I will update the deck.', pinned: true },
  { id: 'beth-davies', name: 'Beth Davies', time: '1:43 PM', snippet: 'Can we sync tomorrow morning?', pinned: true },
  { id: 'kayo-miwa', name: 'Kayo Miwa', time: 'Yesterday', snippet: 'Thanks for the quick turnaround!' },
  { id: 'will-group', name: 'Will, Kayo, Eric, +2', time: '12:00 PM', snippet: 'Emiliano: shared July_Promotion.xlsx' },
  { id: 'marie-beaudouin', name: 'Marie Beaudouin', time: '1:00 PM', snippet: 'Thank you for always being so positive!' },
  { id: 'oscar-krogh', name: 'Oscar Krogh', time: '11:02 AM', snippet: 'Cupcake ipsum dolor sit amet…' },
  // Cassidy variants — only the live "Cassidy Alvarez" thread shows
  // by default in PrimaryRail. The four archived snapshots (v1–v4)
  // listed below are hidden from the chat list at boot and surfaced
  // one-at-a-time through the top-right Demo Links menu
  // ("v[#] Record Summary in Chat"). The reveal helper
  // {@link getVisibleChatList} drops everything in
  // {@link ARCHIVED_CASSIDY_CHAT_IDS} and pins the currently-revealed
  // entry (if any) at the bottom of the rail. They're still defined
  // here in their historical order so the constants + history map
  // stay readable side-by-side:
  //   archived v1     → original stacked-layout reference build
  //   archived v2     → fully played-out FactSet build (final state of
  //                     the 4-step timelapse, frozen as a snapshot)
  //   archived v3     → adaptive build with click-through into the
  //                     right-rail detail panel
  //   v4 archived,    → adaptive cards with an inline expand toggle
  //   expand/collapse   (Show More / Show Less footer) — no side
  //                     panel or modal; the panel field set is
  //                     surfaced directly inside the card
  //   current         → adaptive cards with a stacked-field layout
  //                     and a Salesforce attribution footer
  //                     ("Data provided by Salesforce" + Last
  //                     updated <time> + refresh icon). Cards are
  //                     non-interactive surfaces; the footer
  //                     Refresh button is the only inline action.
  {
    id: CHRISTY_RECORDS_V1_CHAT_ID,
    name: 'Cassidy Alvarez (v1 archived)',
    time: '2 weeks ago',
    snippet: 'Just sent over a new Lead — Jordan Reeves at Northwind Foods.',
    avatarInitials: 'CA',
  },
  {
    id: CASSIDY_ARCHIVED_CHAT_ID,
    name: 'Cassidy Alvarez (v2 archived)',
    time: 'Last week',
    snippet: 'Also — just took a look at the Northwind Foods Account plan…',
    avatarInitials: 'CA',
  },
  {
    id: CASSIDY_ARCHIVED_V3_CHAT_ID,
    name: 'Cassidy Alvarez (v3 archived)',
    time: 'Yesterday',
    snippet: 'Also — just took a look at the Northwind Foods Account plan…',
    avatarInitials: 'CA',
  },
  {
    id: CHRISTY_RECORDS_V2_CHAT_ID,
    name: 'Cassidy Alvarez (v4 archived, expand/collapse)',
    time: '9:05 AM',
    snippet: 'Just sent over a new Lead — Jordan Reeves at Northwind Foods.',
    avatarInitials: 'CA',
  },
  {
    id: CASSIDY_MODAL_CHAT_ID,
    name: 'Cassidy Alvarez',
    time: '10:48 AM',
    snippet: 'Also — just took a look at the Northwind Foods Account plan…',
    avatarInitials: 'CA',
  },
]

/**
 * Cassidy archive snapshots that are hidden from the default chat
 * list. Surfaced one-at-a-time via the Demo Links menu
 * ("v[#] Record Summary in Chat") — see {@link getVisibleChatList}
 * for the filtering helper consumed by `PrimaryRail`.
 */
export const ARCHIVED_CASSIDY_CHAT_IDS: ReadonlySet<ChatThreadId> = new Set([
  CHRISTY_RECORDS_V1_CHAT_ID,
  CASSIDY_ARCHIVED_CHAT_ID,
  CASSIDY_ARCHIVED_V3_CHAT_ID,
  CHRISTY_RECORDS_V2_CHAT_ID,
])

/**
 * Returns the chat list to render in `PrimaryRail`, with all archived
 * Cassidy snapshots filtered out by default. When the user picks a
 * "v[#] Record Summary in Chat" item from Demo Links, the matching
 * snapshot is appended at the bottom of the list so it appears as a
 * temporary, demo-driven addition rather than weaving back into its
 * historical position. Passing `null` returns the rail without any
 * archived entries.
 */
export function getVisibleChatList(
  revealedArchivedId: ChatThreadId | null,
): ChatListEntry[] {
  const base = CHAT_LIST.filter((entry) => !ARCHIVED_CASSIDY_CHAT_IDS.has(entry.id))
  if (!revealedArchivedId) return base
  const pinned = CHAT_LIST.find((entry) => entry.id === revealedArchivedId)
  if (!pinned || !ARCHIVED_CASSIDY_CHAT_IDS.has(pinned.id)) return base
  return [...base, pinned]
}

export function chatTitleForId(id: ChatThreadId): string {
  return CHAT_LIST.find((c) => c.id === id)?.name ?? 'Chat'
}

export function avatarInitialsForChat(id: ChatThreadId, fallbackName?: string): string {
  const entry = CHAT_LIST.find((c) => c.id === id)
  if (entry?.avatarInitials) return entry.avatarInitials
  return peerInitials(entry?.name ?? fallbackName ?? 'Chat')
}

export function peerInitials(displayName: string): string {
  const parts = displayName.replace(/\+.*$/, '').trim().split(/\s+/)
  const a = parts[0]?.[0] ?? '?'
  const b = parts[1]?.[0] ?? ''
  return (a + b).toUpperCase()
}

const MARIE_MESSAGES: ChatMessage[] = [
  {
    id: 'marie-seed-sys',
    meta: '',
    body: 'Krystal Park was added to the chat.',
    system: true,
  },
  {
    id: 'marie-seed-1',
    meta: 'Marie Beaudouin · 9:00 AM',
    body: 'Thank you for always being so positive! I pushed the latest numbers to Krystal.',
  },
  {
    id: 'marie-seed-2',
    meta: 'You · 9:02 AM',
    body: 'Great — I will review July_Promotion.xlsx after standup.',
    mine: true,
  },
  {
    id: 'marie-seed-3',
    meta: 'Marie Beaudouin · 9:15 AM',
    body:
      'Cupcake ipsum dolor sit amet muffin sesame snaps caramels. Gingerbread chupa chups cupcake tiramisu croissant.',
  },
  {
    id: 'marie-seed-tableau',
    meta: 'Marie Beaudouin · 9:22 AM',
    body: 'Sharing the escalation metric we reviewed: https://tableau.next/metric/escalation-rate',
  },
  {
    id: 'marie-seed-unfurl-hero',
    meta: 'Marie Beaudouin · 9:30 AM',
    body: 'Tableau Next unfurl (adaptive-style card under this message). Link:\nhttps://tableau.next/metric/escalation-rate',
  },
]

/** Distinct seed copy per chat — varied length, speakers, Tableau link kinds, and system rows (prototype). */
const THREADS_BY_ID: Record<string, ChatMessage[]> = {
  /** Sparse: 2 bubbles only. */
  'beth-davies': [
    {
      id: 'beth-1',
      meta: 'Beth Davies · 1:15 PM',
      body: 'Can we sync tomorrow morning? I blocked 9:30–10 but can slide if Copilot notes conflict.',
    },
    {
      id: 'beth-2',
      meta: 'You · 1:16 PM',
      body: '9:30 works — invite on the way.',
      mine: true,
    },
  ],
  /** Short arc: 3 bubbles, mostly theirs. */
  'kayo-miwa': [
    {
      id: 'kayo-1',
      meta: 'Kayo Miwa · Yesterday 4:12 PM',
      body: 'Incident bridge is closed. Root cause write-up is in the channel wiki — thanks for jumping in last night.',
    },
    {
      id: 'kayo-2',
      meta: 'You · Yesterday 4:18 PM',
      body: 'Glad it landed. I will skim the timeline tonight and add the customer comms snippet you asked for.',
      mine: true,
    },
    {
      id: 'kayo-3',
      meta: 'Kayo Miwa · Yesterday 4:21 PM',
      body: 'You went way above. Seriously — thanks for the quick turnaround!',
    },
  ],
  /** Longer 1:1: system + many turns + multiline + dashboard unfurl. */
  'ray-tanaka': [
    {
      id: 'ray-sys',
      meta: '',
      body: 'Ray Tanaka renamed the chat to "Q3 exec readout — deck".',
      system: true,
    },
    {
      id: 'ray-0',
      meta: 'Ray Tanaka · Mon 3:40 PM',
      body: 'FYI — finance might still tweak the close. Do not lock charts until I ping.',
    },
    {
      id: 'ray-1',
      meta: 'Ray Tanaka · 1:28 PM',
      body: 'Exec QBR moved to Friday 9am PT. I need one slide on regional variance — can you own that section?',
    },
    {
      id: 'ray-2',
      meta: 'You · 1:29 PM',
      body: 'On it.',
      mine: true,
    },
    {
      id: 'ray-3',
      meta: 'Ray Tanaka · 1:31 PM',
      body: `Deck checklist from last time (so we do not get dinged in review):
• Title slide + exec summary
• North America vs EMEA variance (one chart)
• Footnotes on data freshness

Ping me if anything is unclear.`,
    },
    {
      id: 'ray-4',
      meta: 'You · 1:35 PM',
      body: 'Will mirror April layout and pull last week’s close for the variance chart.',
      mine: true,
    },
    {
      id: 'ray-5',
      meta: 'Ray Tanaka · 1:38 PM',
      body: 'Latest pipeline snapshot for talking points:\nhttps://tableau.next/dashboard/Sales-Overview',
    },
    {
      id: 'ray-6',
      meta: 'You · 1:39 PM',
      body: 'Opened — looks directionally right vs what I had in Sheets.',
      mine: true,
    },
    {
      id: 'ray-7',
      meta: 'Ray Tanaka · 1:47 PM',
      body: 'Sounds good — I will update the deck. Send me the chart when you have a draft?',
    },
    {
      id: 'ray-8',
      meta: 'You · 1:48 PM',
      body: 'Will do — EOD unless finance drops new cuts.',
      mine: true,
    },
  ],
  /** Group: system + metric unfurl + multi-speaker mix of one-liners and a long bubble. */
  'will-group': [
    {
      id: 'grp-sys',
      meta: '',
      body: 'Emiliano Cortez shared July_Promotion.xlsx in this chat.',
      system: true,
    },
    {
      id: 'grp-1',
      meta: 'Emiliano Cortez · 11:58 AM',
      body: 'Dropped the workbook in Files — second tab has the promo calendar.',
    },
    {
      id: 'grp-1b',
      meta: 'Emiliano Cortez · 11:59 AM',
      body: 'Attribution slice for leadership (same numbers, different cut):\nhttps://tableau.next/metric/promo-attribution',
    },
    {
      id: 'grp-2',
      meta: 'Will Anders · 12:01 PM',
      body: 'Nice.',
    },
    {
      id: 'grp-3',
      meta: 'You · 12:02 PM',
      body: 'Same — I will flag anything that looks off on margin. @Eric when you are back can you own store comms?',
      mine: true,
    },
    {
      id: 'grp-4',
      meta: 'Kayo Miwa · 12:05 PM',
      body:
        'Eric is OOO until Thursday. I can draft the store blurb tonight and drop it in the promo channel thread so retail sees one voice. If anyone wants a second pair of eyes on tab three before standup, ping me — I am blocking 20 minutes after this.',
    },
    {
      id: 'grp-5',
      meta: 'Will Anders · 12:07 PM',
      body: 'Pinned the file to the chat header for mobile.',
    },
  ],
  /** New Lead unfurl scenario — main user (You) shares a Salesforce Lead with Cassidy. */
  [CHRISTY_RECORDS_V1_CHAT_ID]: buildChristySeedMessages('v1'),
  /** v2 — same scripted convo but cards render with Teams FactSet layout (see MainStage.cardLayout). */
  [CHRISTY_RECORDS_V2_CHAT_ID]: buildChristySeedMessages('v2'),
  /**
   * archived v3 — adaptive build with click-through into the
   * right-rail detail panel. Same seed content as every other
   * Cassidy chat; timelapse messages use the v2-style split unfurl
   * bubbles. See `buildCassidyArchivedV3Thread`.
   */
  [CASSIDY_ARCHIVED_V3_CHAT_ID]: buildChristySeedMessages('archived-v3'),
  /**
   * current — live time-lapse-enabled chat. Seeds with the same
   * split adaptive unfurls as archived v3, then progresses through
   * the same 4-step arc as v4 archived when the Time Lapse button
   * is clicked. Every adaptive card renders the new
   * "Data provided by Salesforce · Last refresh Today, <time>"
   * attribution footer. See `buildCassidyModalThread`.
   */
  [CASSIDY_MODAL_CHAT_ID]: buildChristySeedMessages('modal'),
  /** Mix of short pings, ramble, and a viz unfurl — 6 bubbles. */
  'oscar-krogh': [
    {
      id: 'osc-1',
      meta: 'Oscar Krogh · 10:44 AM',
      body: 'Snack budget still ours or facilities?',
    },
    {
      id: 'osc-2',
      meta: 'You · 10:47 AM',
      body: 'Pretty sure facilities took it in May. I can forward the procurement thread if useful.',
      mine: true,
    },
    {
      id: 'osc-3',
      meta: 'Oscar Krogh · 10:48 AM',
      body: 'Perfect.',
    },
    {
      id: 'osc-4',
      meta: 'Oscar Krogh · 10:51 AM',
      body: 'Cupcake ipsum dolor sit amet… sorry, voice-to-text went rogue. Ignore the pastry part.',
    },
    {
      id: 'osc-5',
      meta: 'Oscar Krogh · 10:58 AM',
      body: 'For the vendor visit I need a sanity check on travel spend — viz here:\nhttps://tableau.next/viz/travel-spend-q3',
    },
    {
      id: 'osc-6',
      meta: 'You · 11:04 AM',
      body: 'Send the exception form — under $2k I can approve same day.',
      mine: true,
    },
  ],
}

/**
 * Seed messages for the Cassidy conversation. Both v1 and v2 share the same
 * scripted dialogue and the same Lead unfurl payload — what differs is the
 * card layout (stacked for v1, FactSet for v2), which is decided at render
 * time in `MainStage` based on the active chat id.
 */
function buildChristySeedMessages(
  suffix: 'v1' | 'v2' | 'archived' | 'archived-v3' | 'modal',
): ChatMessage[] {
  const idP = (s: string) => `cf-${suffix}-${s}`
  return [
    {
      id: idP('sys'),
      meta: '',
      body: 'You and Cassidy Alvarez started a new chat.',
      system: true,
    },
    {
      id: idP('1'),
      meta: 'You · 10:42 AM',
      body: 'Hey Cassidy — got a fresh inbound Lead this morning that should land with your team. Sharing the record below.',
      mine: true,
    },
    {
      id: idP('2-lead'),
      meta: 'You · 10:48 AM',
      body: 'https://salesforce.sales.lead.87216',
      bodyAsLink: true,
      mine: true,
      salesforceLead: {
        id: 'L-00428',
        name: 'Jordan Reeves',
        firstName: 'Jordan',
        lastName: 'Reeves',
        salutation: 'Mr.',
        company: 'Northwind Foods',
        companyUrl: 'https://salesforce.com/account/A-01294',
        title: 'VP of Operations',
        status: 'New',
        rating: 'Warm',
        source: 'Web — Demo Request',
        email: 'j.reeves@northwindfoods.com',
        phone: '(415) 555-2103',
        website: 'northwindfoods.com',
        industry: 'Food & Beverage',
        owner: 'Cassidy Alvarez',
        ownerUrl: 'https://salesforce.com/user/cassidy-alvarez',
        ownerIsCurrentUser: false,
        estimatedRevenue: '$120K',
        employees: 4200,
        street: '4030 Marina Way',
        city: 'San Francisco',
        stateProvince: 'CA',
        zipPostalCode: '94105',
        country: 'USA',
        decisionMaker: true,
        decisionMakerScore: 5,
        hasBudget: true,
        hasBudgetScore: 5,
        decisionTimeframe: '1-3 Months',
        decisionTimeframeScore: 10,
        accountEngagementScore: 160,
        accountEngagementGrade: 'B-',
        totalLeadScore: 20,
        relationshipTip:
          'Relationship-building tip: Jordan is an avid home brewer — they ran a craft beer pop-up last summer.',
        createdAt: 'Today, 10:34 AM',
        url: 'https://salesforce.com/lead/L-00428',
      },
    },
    {
      id: idP('3'),
      meta: 'Cassidy Alvarez · 10:51 AM',
      body: 'Got it — let me skim the details and route to AE coverage. Will follow up.',
    },
  ]
}

function fallbackThread(entry: ChatListEntry): ChatMessage[] {
  const { id, name, snippet } = entry
  return [
    { id: `${id}-a`, meta: `${name} · 9:10 AM`, body: `Hey — quick note in this prototype thread. ${snippet}` },
    { id: `${id}-b`, meta: 'You · 9:12 AM', body: 'Sounds good, thanks for sending.', mine: true },
    { id: `${id}-c`, meta: `${name} · 9:14 AM`, body: 'Perfect. Ping me if anything shifts on your side.' },
  ]
}

/**
 * Full archived snapshot of the Cassidy Alvarez conversation: the
 * initial 4 seed messages followed by every timelapse step already
 * played out in order (1 → 2 → 3 → 4). Reusing the existing builders
 * keeps the archived snapshot in lockstep with whatever the live
 * Cassidy demo emits — change either function and the archive picks
 * up the updates automatically.
 */
function buildCassidyArchivedThread(): ChatMessage[] {
  return [
    ...buildChristySeedMessages('archived'),
    ...buildChristyFairTimelapseMessages(1, CASSIDY_ARCHIVED_CHAT_ID),
    ...buildChristyFairTimelapseMessages(2, CASSIDY_ARCHIVED_CHAT_ID),
    ...buildChristyFairTimelapseMessages(3, CASSIDY_ARCHIVED_CHAT_ID),
    ...buildChristyFairTimelapseMessages(4, CASSIDY_ARCHIVED_CHAT_ID),
  ]
}

/**
 * Full archived snapshot of the current-explore Cassidy Alvarez
 * conversation — same content the live v2/current-explore chat
 * delivers, played out through every timelapse step so the user can
 * browse the entire close cycle without clicking the Time Lapse
 * button. Uses the v2-style split unfurl bubbles (one card per posted
 * URL) so the snapshot reads identically to the live chat.
 */
function buildCassidyArchivedV3Thread(): ChatMessage[] {
  return [
    ...buildChristySeedMessages('archived-v3'),
    ...buildChristyFairTimelapseMessages(1, CASSIDY_ARCHIVED_V3_CHAT_ID),
    ...buildChristyFairTimelapseMessages(2, CASSIDY_ARCHIVED_V3_CHAT_ID),
    ...buildChristyFairTimelapseMessages(3, CASSIDY_ARCHIVED_V3_CHAT_ID),
    ...buildChristyFairTimelapseMessages(4, CASSIDY_ARCHIVED_V3_CHAT_ID),
  ]
}

/**
 * Initial state of the Cassidy Alvarez ("current") conversation —
 * seed messages only (the initial Lead handoff, Cassidy's
 * acknowledgement, and the first round of unfurled record cards).
 *
 * The chat is wired up for live time-lapse playback in
 * `TeamsChrome.tsx` via {@link CHRISTY_TIMELAPSE_CHAT_IDS}, so the
 * follow-up arc (discovery scheduled → meeting day → deal closed →
 * cheers from the team + Account Plan) is appended one chunk at a
 * time as the user clicks the bottom-right "Time lapse" button.
 * Every adaptive card rendered by the playback inherits the
 * "Data provided by Salesforce · Last refresh Today, <time>"
 * attribution footer (see `MainStage`'s `cardSalesforceFooter`
 * branch), so the live demo doubles as a showcase of the latest
 * card chrome.
 */
function buildCassidyModalThread(): ChatMessage[] {
  return buildChristySeedMessages('modal')
}

export function buildInitialThreads(): Record<ChatThreadId, ChatMessage[]> {
  const out: Record<ChatThreadId, ChatMessage[]> = {}
  for (const entry of CHAT_LIST) {
    if (entry.id === 'marie-beaudouin') {
      out[entry.id] = MARIE_MESSAGES.map((m) => ({ ...m }))
    } else if (entry.id === CASSIDY_ARCHIVED_CHAT_ID) {
      out[entry.id] = buildCassidyArchivedThread().map((m) => ({ ...m }))
    } else if (entry.id === CASSIDY_ARCHIVED_V3_CHAT_ID) {
      out[entry.id] = buildCassidyArchivedV3Thread().map((m) => ({ ...m }))
    } else if (entry.id === CASSIDY_MODAL_CHAT_ID) {
      out[entry.id] = buildCassidyModalThread().map((m) => ({ ...m }))
    } else {
      const thread = THREADS_BY_ID[entry.id]
      out[entry.id] = (thread ?? fallbackThread(entry)).map((m) => ({ ...m }))
    }
  }
  return out
}

/**
 * Step labels for the Cassidy "time lapse" demo. Surfaced on the
 * bottom-right Time Lapse button in {@link TeamsChrome} so the user
 * can see which time-delta is about to play when they click; the
 * centered "N days later · Discovery scheduled" pill that previously
 * appeared inside the chat is no longer emitted (see
 * {@link buildChristyFairTimelapseMessages}).
 */
export const CHRISTY_TIMELAPSE_STEP_LABELS: Record<1 | 2 | 3 | 4, string> = {
  1: '2 days later',
  2: 'Meeting day',
  3: '4 days later',
  4: 'Later that day',
}

/**
 * Build the next batch of messages for the Cassidy "time lapse" demo,
 * given the step the user just advanced TO:
 *   1 = "2 days later" — discovery scheduled
 *   2 = "Meeting day" — discovery call complete
 *   3 = "4 days later" — deal closed + Lead → Account/Contact/Opp conversion
 *   4 = "Later that day" — logged-in user congratulates Cassidy and team
 *       (v2 only — see {@link CHRISTY_TIMELAPSE_MAX_STEP_BY_CHAT} in
 *       `TeamsChrome.tsx`)
 *
 * Time-delta context is no longer rendered inline in the chat — the
 * centered "N DAYS LATER · Discovery scheduled" marker pills have been
 * removed from every step's output. The same labels are now surfaced
 * on the Time Lapse button itself (see
 * {@link CHRISTY_TIMELAPSE_STEP_LABELS}).
 *
 * IDs are namespaced by `chatId` so v1 and v2 chats can each maintain their
 * own independent timelapse playback without React key collisions when both
 * chats append into the shared `chatAppendByThread` map.
 */
/**
 * Single source-of-truth Northwind Foods Account record. Used by the
 * step-3 closing announcement (Account adaptive card) AND attached to
 * the step-4 Account Plan unfurl as `accountRecord` so clicking the
 * plan in chat opens the Account panel on its Account Plan tab.
 */
const NORTHWIND_ACCOUNT_PAYLOAD: SalesforceAccountCard = {
  id: 'A-01294',
  name: 'Northwind Foods',
  type: 'Customer - Direct',
  industry: 'Food & Beverage',
  website: 'northwindfoods.com',
  phone: '(415) 555-0100',
  billingAddress: '4030 Marina Way, San Francisco, CA 94105',
  annualRevenue: '$48M',
  employees: '320',
  owner: 'Cassidy Alvarez',
  ownerUrl: 'https://salesforce.com/user/geeta-joshi',
  parentAccount: '—',
  createdAt: 'Today, 11:08 AM',
  url: 'https://salesforce.com/account/A-01294',
}

export function buildChristyFairTimelapseMessages(
  step: 1 | 2 | 3 | 4,
  chatId: ChatThreadId = CHRISTY_RECORDS_V1_CHAT_ID,
): ChatMessage[] {
  const idP = (s: string) => `${chatId}-tl${s}`
  if (step === 1) {
    return [
      {
        id: idP('1-msg'),
        meta: 'Cassidy Alvarez · Thu 9:14 AM',
        body:
          'Quick update — meeting confirmed with Jordan tomorrow at 2:00 PM PT. Sent over the discovery deck and the Northwind onboarding overview ahead of the call.',
      },
    ]
  }
  if (step === 2) {
    return [
      {
        id: idP('2-msg'),
        meta: 'Cassidy Alvarez · Fri 3:42 PM',
        body:
          'Great call with Jordan! Walked through pilot scope, the integration approach, and rough pricing. He’s looping in his CFO and will follow up early next week with go/no-go.',
      },
    ]
  }
  if (step === 3) {
    const accountPayload = NORTHWIND_ACCOUNT_PAYLOAD
    const contactPayload = {
      id: 'C-04472',
      name: 'Jordan Reeves',
      title: 'VP of Operations',
      account: 'Northwind Foods',
      accountUrl: 'https://salesforce.com/account/A-01294',
      email: 'j.reeves@northwindfoods.com',
      phone: '(415) 555-2103',
      mobile: '(415) 555-7842',
      mailingAddress: '4030 Marina Way, San Francisco, CA 94105',
      reportsTo: 'Priya Shah (CEO)',
      owner: 'Cassidy Alvarez',
      ownerUrl: 'https://salesforce.com/user/geeta-joshi',
      department: 'Operations',
      createdAt: 'Today, 11:08 AM',
      url: 'https://salesforce.com/contact/C-04472',
    }
    const opportunityPayload = {
      id: 'O-08812',
      name: 'Northwind Foods — Q4 Pilot Expansion',
      account: 'Northwind Foods',
      accountUrl: 'https://salesforce.com/account/A-01294',
      stage: 'Closed Won' as const,
      amount: '$148,500',
      closeDate: 'Today',
      type: 'New Business' as const,
      probability: '100%',
      forecastCategory: 'Closed',
      owner: 'Cassidy Alvarez',
      ownerUrl: 'https://salesforce.com/user/geeta-joshi',
      source: 'Web — Demo Request',
      nextStep: 'Kickoff scheduled — provisioning + onboarding handoff to CS.',
      createdAt: 'Today, 11:10 AM',
      url: 'https://salesforce.com/opportunity/O-08812',
    }

    const celebration: ChatMessage[] = [
      {
        id: idP('3-celebration'),
        meta: '',
        body: '',
        celebration: {
          headline: 'Deal closed — Northwind Foods',
          sub: 'Lead converted into Account, Contact, and Opportunity records.',
        },
      },
    ]

    /*
     * Every adaptive-layout chat (current explore, archived v3, and
     * the modal variant) splits Cassidy's announcement into four
     * separate bubbles so each record card renders as its own
     * Salesforce-link unfurl (matches Slack/Teams behavior of one
     * unfurl per posted URL):
     *   1. Plain text intro ("deal closed — winner winner!")
     *   2. Account URL  → Account adaptive unfurl
     *   3. Contact URL  → Contact adaptive unfurl
     *   4. Opportunity URL → Opportunity adaptive unfurl
     */
    if (
      chatId === CHRISTY_RECORDS_V2_CHAT_ID ||
      chatId === CASSIDY_ARCHIVED_V3_CHAT_ID ||
      chatId === CASSIDY_MODAL_CHAT_ID
    ) {
      return [
        ...celebration,
        {
          id: idP('3-msg-text'),
          meta: 'Cassidy Alvarez · Tue 11:08 AM',
          body:
            'So excited to share that the Northwind Foods deal closed — winner winner! 🎉',
        },
        {
          id: idP('3-msg-account'),
          meta: 'Cassidy Alvarez · Tue 11:09 AM',
          body: 'https://salesforce.sales.account.31294',
          bodyAsLink: true,
          salesforceAccount: accountPayload,
        },
        {
          id: idP('3-msg-contact'),
          meta: 'Cassidy Alvarez · Tue 11:09 AM',
          body: 'https://salesforce.sales.contact.44721',
          bodyAsLink: true,
          salesforceContact: contactPayload,
        },
        {
          id: idP('3-msg-opportunity'),
          meta: 'Cassidy Alvarez · Tue 11:10 AM',
          body: 'https://salesforce.sales.opportunity.88129',
          bodyAsLink: true,
          salesforceOpportunity: opportunityPayload,
        },
      ]
    }

    // Legacy v1 / archived-v2 chats — keep the original combined
    // bubble that hosts all three record cards under one message,
    // since the legacy stacked / factset card chrome is designed
    // around the "show more" footer and doesn't need split messages.
    return [
      ...celebration,
      {
        id: idP('3-msg'),
        meta: 'Cassidy Alvarez · Tue 11:08 AM',
        body:
          'So excited to share that the Northwind Foods deal closed — winner winner! 🎉',
        salesforceAccount: accountPayload,
        salesforceContact: contactPayload,
        salesforceOpportunity: opportunityPayload,
      },
    ]
  }
  // step 4 — v2-only: same day as the closing news, the logged-in user
  // congratulates Cassidy and the team for winning the Northwind deal,
  // and a follow-up message reacts to the Account Plan she put together
  // (rendered with an inline `salesforceAccountPlan` unfurl card).
  const accountPlanPayload = {
    id: 'AP-00112',
    name: 'Northwind Foods Account Plan',
    account: 'Northwind Foods',
    accountUrl: 'https://salesforce.com/account/A-01294',
    status: 'In Progress' as const,
    annualRevenue: '$48M',
    employees: '320',
    industry: 'Food & Beverage',
    vision:
      'Become the data and analytics partner Northwind relies on to run a unified retail + DTC operation — replacing legacy spreadsheets with always-on visibility, enabling category leaders to act on demand signals in hours instead of weeks.',
    strategicPriorities: [
      'Land the Q4 pilot expansion across the western-region distribution centers',
      'Standardize on a unified analytics layer for retail + DTC channels',
      'Reduce reliance on legacy spreadsheets for monthly forecasting',
    ],
    customerKpis: [
      'Projected pilot revenue $148.5K in FY26',
      'Time-to-first-insight under 30 days from kickoff',
      'Expand from 1 BU to 4 within the first 12 months',
    ],
    customerChallenges: [
      'Legacy ERP exports lack real-time visibility into store-level demand',
      'Cross-functional analytics is owned by 3 different vendors today',
    ],
    industryTrends: [
      'Specialty grocers consolidating onto unified data platforms',
      'AI-driven demand forecasting becoming a competitive baseline',
    ],
    strengths: [
      'Strong executive sponsorship from VP Operations Jordan Reeves',
      'Existing data infrastructure compatible with our connectors',
    ],
    weaknesses: [
      'Limited internal data engineering bandwidth',
      'Procurement gates sub-$50K spend at multiple steps',
    ],
    opportunities: [
      'Expand into the Northwind retail comms suite next FY',
      'Reference customer for the broader specialty grocer cohort',
    ],
    threats: [
      'Incumbent BI vendor renewing in Q1 with aggressive discounting',
      'Macro headwinds in West Coast supplier base',
    ],
    owner: 'Cassidy Alvarez',
    ownerUrl: 'https://salesforce.com/user/geeta-joshi',
    createdAt: 'Today, 11:42 AM',
    url: 'https://salesforce.com/account-plan/AP-00112',
    /*
     * Parent Account record — clicking the Plan unfurl in the
     * current-explore chat opens this Account's right-rail panel
     * defaulting to the Account Plan tab, where the plan is
     * rendered in full as an adaptive card.
     */
    accountRecord: NORTHWIND_ACCOUNT_PAYLOAD,
  }

  const congrats: ChatMessage = {
    id: idP('4-msg'),
    meta: 'You · Tue 12:14 PM',
    body:
      'Huge congrats, Cassidy — and to the whole team! 🎉 What a phenomenal close on Northwind. The discovery turnaround and the way you brought their CFO along was textbook.',
    mine: true,
  }

  /*
   * Every adaptive-layout chat (current explore, archived v3, and
   * the modal variant) splits the Account-Plan announcement into
   * two separate bubbles so the plan card renders as its own
   * Salesforce-link unfurl (matches the Slack/Teams "one unfurl per
   * posted URL" convention used by the step-3 split above):
   *   1. Plain text intro ("just took a look at the Account plan…")
   *   2. Plan URL → Account Plan adaptive unfurl (clicks open the
   *      Account panel's Account Plan tab).
   */
  if (
    chatId === CHRISTY_RECORDS_V2_CHAT_ID ||
    chatId === CASSIDY_ARCHIVED_V3_CHAT_ID ||
    chatId === CASSIDY_MODAL_CHAT_ID
  ) {
    return [
      congrats,
      {
        id: idP('4-msg-plan-text'),
        meta: 'You · Tue 12:18 PM',
        body:
          'Also — just took a look at the Northwind Foods Account plan you put together. It is killer. Sharing it here so the team can rally around it.',
        mine: true,
      },
      {
        id: idP('4-msg-plan-card'),
        meta: 'You · Tue 12:18 PM',
        body: 'https://salesforce.com/account-plan/AP-00112',
        bodyAsLink: true,
        mine: true,
        salesforceAccountPlan: accountPlanPayload,
      },
    ]
  }

  // Legacy archived chats keep the single combined bubble — the
  // legacy stacked / factset Plan chrome is designed around the
  // "show more" footer and reads better as one message.
  return [
    congrats,
    {
      id: idP('4-msg-plan'),
      meta: 'You · Tue 12:18 PM',
      body:
        'Also — just took a look at the Northwind Foods Account plan you put together. It is killer. Sharing it here so the team can rally around it.',
      mine: true,
      salesforceAccountPlan: accountPlanPayload,
    },
  ]
}
