import { useCallback, useLayoutEffect, useMemo, useRef, useState, type SetStateAction } from 'react'
import type { ShellNavId } from './nav'
import { createAgentClient } from '../lib/agent/createAgentClient'
import type {
  ChatMessage,
  SalesforceAccountCard,
  SalesforceAccountPlanCard,
  SalesforceContactCard,
  SalesforceLeadCard,
  SalesforceOpportunityCard,
} from './chatTypes'
import {
  avatarInitialsForChat,
  buildInitialThreads,
  CASSIDY_ARCHIVED_CHAT_ID,
  CASSIDY_ARCHIVED_V3_CHAT_ID,
  CASSIDY_MODAL_CHAT_ID,
  chatTitleForId,
  CHRISTY_RECORDS_V1_CHAT_ID,
  CHRISTY_RECORDS_V2_CHAT_ID,
  DEFAULT_CHAT_ID,
  OMEGA_CHANNEL_ID,
  PINNACLE_CUSTOMER_COLLAB_CHANNEL_ID,
  PINNACLE_INTERNAL_CHANNEL_ID,
} from './chatThreads'
import { ActivityStage } from './ActivityStage'
import { AppsStage } from './AppsStage'
import { CalendarStage } from './CalendarStage'
import { ComplianceAgentStage } from './ComplianceAgentStage'
import { ChatComposer } from './ChatComposer'
import { ChatConversationHeader } from './ChatConversationHeader'
import type { AppNotification } from './notificationPrototype'
import type { SalesListLead } from './salesforceSalesData'
import type { ExternalPinnedSalesObject } from './SalesforceSalesStage'
import { SalesforceAccountDetailPanel } from './SalesforceAccountDetailPanel'
import { SalesforceAccountPlanUnfurlCard } from './SalesforceAccountPlanUnfurlCard'
import { SalesforceAccountUnfurlCard } from './SalesforceAccountUnfurlCard'
import { SalesforceAppStage, type SalesforceTabId } from './SalesforceAppStage'
import { SalesforceContactDetailPanel } from './SalesforceContactDetailPanel'
import { SalesforceContactUnfurlCard } from './SalesforceContactUnfurlCard'
import { SalesforceLeadDetailPanel } from './SalesforceLeadDetailPanel'
import { SalesforceLeadUnfurlCard, type LeadCardLayout } from './SalesforceLeadUnfurlCard'
import {
  applyAccountPatch,
  applyContactPatch,
  applyLeadPatch,
  applyOpportunityPatch,
} from './recordPatchMergers'
import { SalesforceOpportunityDetailPanel } from './SalesforceOpportunityDetailPanel'
import { SalesforceOpportunityUnfurlCard } from './SalesforceOpportunityUnfurlCard'
import {
  SalesforceRecordTaskModuleModal,
  type RecordTaskModuleContent,
} from './SalesforceRecordTaskModuleModal'
import { CelebrationRow, TimelapseMarkerRow } from './ChatTimelineRows'
import { CopilotStage } from './CopilotStage'
import { MessageHoverReactions } from './MessageHoverReactions'
import { OmegaChannelStage } from './OmegaChannelStage'
import { OneDriveStage } from './OneDriveStage'
import { PinnacleCustomerCollabStage } from './PinnacleCustomerCollabStage'
import { PinnacleInternalChannelStage } from './PinnacleInternalChannelStage'
import { TableauUnfurlCard } from './TableauUnfurlCard'
import { YourTeamsAndChannelsStage } from './YourTeamsAndChannelsStage'
import { findFirstTableauUrl, parseTableauNextUnfurl, splitBodyForTableauLinks } from './tableauUnfurl'
import { consumeRecordMentionScene } from './recordMentionScene'
import {
  RecordMentionAppPickerOverlay,
  type AppPickerAnchorRect,
} from './RecordMentionAppPickerOverlay'
import { RecordMentionSearchModal } from './RecordMentionSearchModal'
import sfConnectorAppIcon from '../assets/salesforce/sf-connector-app-icon.png'
import opportunityIconUrl from '../assets/salesforce/opportunity.png'

function newMessageId() {
  return globalThis.crypto?.randomUUID?.() ?? `m-${Date.now()}`
}

function formatSentMeta() {
  const t = new Date().toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
  return `You · ${t}`
}

/**
 * Peer-authored meta for scripted DM replies (Beth Davies' "Fantastic,
 * thanks!" ack after the seller's Omega record-mention lands — see
 * {@link RECORD_MENTION_BETH_REPLY_BODY}).  Kept a plain helper so we
 * time-stamp with `new Date()` at reply-fire time (feels like Beth
 * genuinely just typed it) rather than at page-load time.
 */
function formatPeerMeta(name: string) {
  const t = new Date().toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
  return `${name} · ${t}`
}

/**
 * Canonical Beth Davies auto-reply body — fires ~1.4s after the
 * seller's Omega record-mention bubble lands so the flow feels
 * like a natural back-and-forth (seller says "FYI to reference
 * for our meeting tomorrow" + attached Opportunity → Beth ACKs
 * with a warm one-liner) rather than a one-shot fire-and-forget
 * send that leaves the DM feeling half-finished at demo time.
 * Kept as a module-level constant so the timer callback closes
 * over a stable value and the string is trivially editable
 * without hunting inside `sendChatMessage`.
 */
const RECORD_MENTION_BETH_REPLY_BODY = 'Fantastic, thanks!'
/** Delay before Beth's ACK lands (ms). */
const RECORD_MENTION_BETH_REPLY_DELAY_MS = 1400

/**
 * Sparse Beth Davies DM thread rewritten for the GA + Post-GA
 * "Record Mention" scripted flow (see {@link recordMentionScene}).
 * Beth's opening bubble pivots the ask from a generic "sync
 * tomorrow morning" to specifically syncing on the latest Omega
 * account opportunity; the user's reply relaxes from the terse
 * "9:30 works — invite on the way." to the friendlier
 * "you got it, 9:30 tomorrow works great" so the flow feels like
 * a natural pre-meeting exchange that the seller then supplements
 * with an Omega record mention.  Meta timestamps + `mine` flags
 * match the default `beth-davies` seed for wire-compatible
 * message spacing.
 */
const RECORD_MENTION_BETH_MESSAGES: ChatMessage[] = [
  {
    id: 'beth-record-mention-1',
    meta: 'Beth Davies · 1:15 PM',
    body:
      'Hey — can we sync tomorrow morning on the latest opportunity on the Omega account? I blocked 9:30–10 but can slide if Copilot notes conflict.',
  },
  {
    id: 'beth-record-mention-2',
    meta: 'You · 1:16 PM',
    body: 'you got it, 9:30 tomorrow works great',
    mine: true,
  },
]

/**
 * Auto-typewriter payload played into the composer's draft after
 * the seller commits a Salesforce mention via
 * {@link RecordMentionSearchModal}.  The string is written one
 * character at a time by `playRecordMentionTypewriter` inside
 * {@link ChatMainStage} (220ms initial delay + 32ms per character,
 * mirroring the OmegaChannelStage / CopilotStage / Agentforce
 * typewriter cadence — Jul 12 late-late-evening bump from the
 * original instant-set implementation), so the seller watches the
 * copy type itself in real time before pressing Send.  Matches
 * the reference `Record_Mention_4_Mention_drafted` attachment;
 * the seller then hits Send and the draft renders as the `mine`
 * bubble with the attached Omega opportunity card (matches
 * `Record_Mention_5_Sent`).
 *
 * The typewriter is interrupt-safe: any user keystroke whose
 * resulting draft length doesn't match the last character the
 * typewriter emitted cancels the in-flight animation (see
 * `setDraftFromComposer` inside {@link ChatMainStage}).  Chat
 * switch, attachment-remove, and Send also drain the pending
 * timers via `cancelRecordMentionTypewriter`.
 */
const RECORD_MENTION_AUTO_DRAFT = 'FYI to reference for our meeting tomorrow'

type Props = {
  nav: ShellNavId
  activeChatId: string
  /**
   * Sub-view for the chat surface. `'thread'` (default) renders the
   * regular conversation pane; `'all-teams'` switches the main stage
   * to the "Your teams and channels" admin view triggered from the
   * primary rail's Channels → "See all your Teams" link.
   */
  chatStageView?: 'thread' | 'all-teams'
  notifications: AppNotification[]
  selectedNotificationId: string | null
  simulateLoading: boolean
  deliveryStampAt: number | null
  salesforceActiveTab: SalesforceTabId
  onSalesforceTabChange: (t: SalesforceTabId) => void
  onMarkNotificationRead: (id: string, surface: 'activity' | 'salesforce') => void
  onNavigateFromCard: (target: ShellNavId, chatId?: string) => void
  chatAppendByThread: Record<string, ChatMessage[]>
  /**
   * When set for `activeChatId`, the chat view scrolls that message-id
   * element to the top of the scroll container instead of doing the
   * default scroll-to-bottom on append. Used by the Christy time-lapse
   * to land readers on the "4 days later" marker.
   */
  pendingScrollMarkerByChat: Record<string, string | null>
  /** Called by the chat view once it has consumed the scroll request. */
  onConsumeScrollMarker: (chatId: string) => void
  /* Sales-alert demo plumbing — threaded into the Salesforce Sales tab. */
  extraNewLeads?: SalesListLead[]
  salesAlertVisible?: boolean
  salesAlertAddedAt?: string
  onDismissSalesAlert?: () => void
  pinnedSalesObject?: ExternalPinnedSalesObject
  onPinnedSalesObjectConsumed?: () => void
  salesTabBadgeCount?: number
  /**
   * Hands the Agentforce flow-complete event up to TeamsChrome so
   * it can badge Activity + Chat and queue the Omega channel
   * hand-off. Fires automatically 4s after the "do these all
   * look correct?" ASSIGN_REPLY lands so the seller sees the
   * cross-surface handoff while still on the assign step
   * (rather than after the later "Yes, those look great" confirm
   * round-trip).
   */
  onAgentforceFlowComplete?: () => void
  /**
   * When set, TeamsChrome is asking the Agentforce stage to auto-fire
   * the named scripted demo flow (e.g. "Pull all of my open
   * opportunities"). Cleared by `onAgentforceAutoFlowConsumed` once
   * the stage starts the flow.
   */
  pendingAgentforceAutoFlow?: import('./AgentforceStage').AgentforceAutoFlow | null
  onAgentforceAutoFlowConsumed?: () => void
  /** "Julie Sweet's Sweet Day" Scene 4 — see {@link SalesforceAppStage}. */
  onJulieSweetCreateOppConfirmed?: () => void
  /**
   * Bump-counter forwarded straight through to {@link AgentforceStage}
   * as its React `key`. When TeamsChrome increments it (every Demo
   * Links → Agentforce entry), the stage remounts and returns to the
   * empty "Let's get started" hero regardless of any prior in-flight
   * conversation.
   */
  agentforceResetKey?: number
  /**
   * Auto-flow + reset trio for {@link CopilotStage} — twins of the
   * Agentforce trio above.  `pendingCopilotAutoFlow` is set by
   * Demo Links → "Copilot Chat" so the CopilotStage knows to
   * typewriter the scripted prompt on mount; `onCopilotAutoFlow-
   * Consumed` lets the stage tell the host "I started — clear
   * the request"; `copilotResetKey` is a remount-key bumped on
   * every Copilot Chat activation so the stage's transcript /
   * draft / demoStep / status patches all reset.
   */
  pendingCopilotAutoFlow?: import('./CopilotStage').CopilotAutoFlow | null
  onCopilotAutoFlowConsumed?: () => void
  copilotResetKey?: number
  /**
   * When `true`, the {@link CopilotStage} renders with the full
   * M365 Copilot product chrome (agents sidebar + chats history).
   * Used by the "End User Setup in Teams (Option B)" Demo Links
   * flow so the seller sees the full Copilot UX while talking to
   * the Agentforce agent.  Defaults to `false` (bare-hero
   * Copilot, as used by the MVP "Agentforce Chat • In Copilot"
   * flow).
   */
  copilotShowAgentsSidebar?: boolean
  /**
   * Fires when the {@link CopilotStage} sees the user send
   * `Help me log into Salesforce` (the prompt typed by the
   * `'salesforce-account-link'` auto-flow).  Host opens the
   * {@link SalesforceAccountLinkModal} in response.
   */
  onCopilotAccountLinkRequested?: () => void
  /**
   * Consume-once follow-up notice for the
   * {@link CopilotStage} — host sets this to push an extra
   * Copilot bubble into the transcript without going through
   * the user-send → reply round-trip.  Today only the End
   * User Setup Option B flow uses it: when the user closes
   * the {@link SalesforceAccountLinkModal} success step the
   * host sets this to "accounts are linked and good to go!"
   * and clears it via {@link onCopilotFollowupNoticeConsumed}.
   */
  pendingCopilotFollowupNotice?: string | null
  /** Called after the stage appends the followup notice. */
  onCopilotFollowupNoticeConsumed?: () => void
  /**
   * Remount-key for {@link OmegaChannelStage} (the `NW Sales Team`
   * channel).  Bumped by Demo Links → "Agentforce Chat • In
   * Channel" so the channel stage reinitialises with a fresh
   * seed transcript and the scripted `before-pull-opportunities`
   * typewriter cued up — without this, re-clicking the menu item
   * while already on the channel would land the user on whatever
   * in-flight conversation they left behind.
   */
  omegaChannelResetKey?: number
  /**
   * Picks which channel seed transcript renders at the top of the
   * NW Sales Team channel when the user lands on `OMEGA_CHANNEL_ID`.
   *
   *   - `'mvp'` (default) — 4-message clean team thread used by
   *     every plain landing and the MVP `Agentforce Chat • In
   *     Channel` Demo Links entry.
   *   - `'ga'` — 8-message thread that culminates in an Agentforce
   *     bubble sharing the newly-created Omega upgrade Opportunity
   *     card.  Surfaced when the user reaches the channel via the
   *     GA `Agentforce • Top 5 Leads` hand-off (Agentforce assigns
   *     leads → Chat-tab badge → user clicks Chat).
   */
  omegaChannelSeedVariant?: 'mvp' | 'ga'
  /**
   * Forwarded into {@link SalesforceAppStage} so the Salesforce
   * app → Chat tab swaps its welcome-bubble body for the
   * {@link SalesforceAppAgentforceChatPanel} (Teams composer +
   * scripted two-turn @agentforce workflow) when the MVP
   * "Agentforce Chat • In Salesforce App" Demo Links entry is
   * armed.  Also forces the Chat tab itself to be visible
   * regardless of whether any welcome notifications are present.
   */
  salesforceAppAgentforceArmed?: boolean
  /**
   * Forwarded into {@link SalesforceAppStage} as the React `key`
   * of the {@link SalesforceAppAgentforceChatPanel}.  Bumped by
   * Demo Links → "Agentforce Chat • In Salesforce App" so the
   * panel returns to an empty transcript with the
   * `before-pull-opportunities` typewriter cued up on every
   * activation.
   */
  salesforceAppAgentforceResetKey?: number
  /**
   * Fired when the user clicks "Open" on the install success view
   * of {@link TeamsAppInstallModal} (Apps stage → Salesforce app
   * → install).  Threads up to TeamsChrome where the welcome
   * notification is created and dropped on the Activity + Salesforce
   * surfaces.
   */
  onSalesforceInstallOpened?: () => void
  /**
   * Fired the instant the install spinner completes (modal
   * `installing → added`).  TeamsChrome flips the "Salesforce app
   * installed" flag here so the AppRail icon re-materialises in
   * lock-step with the success view appearing.
   */
  onSalesforceInstallAdded?: () => void
  /**
   * Welcome chat group "Open Salesforce" CTA — pivots the user out
   * of the Teams chrome into the full-viewport Salesforce Go
   * overlay (handled at the chrome root in {@link TeamsChrome}).
   * Forwarded into both ActivityStage and SalesforceAppStage so
   * either welcome surface can drive the same overlay.
   */
  /**
   * Welcome chat group "Proceed to User Setup" CTA on the
   * install bubble — runs the same routing as the Demo Links
   * "User Setup" entry.  Forwarded into both ActivityStage and
   * SalesforceAppStage so either welcome surface can drive the
   * admin → seller hand-off in-chat.
   */
  onProceedToUserSetup?: () => void
  /**
   * Welcome chat group "Log in to Salesforce" CTA on the
   * loginPrompt bubble — opens the {@link SalesforceLoginModal}
   * mounted at the chrome root in {@link TeamsChrome}.  Only
   * the Salesforce-app Chat tab uses this (Activity feed only
   * surfaces the install bubble).
   */
  onOpenSalesforceLogin?: () => void
  /**
   * Active release-track mode picked from the Demo Links menu's
   * tab strip.  Forwarded into {@link SalesforceAppStage} so the
   * SF app drops to a 2-tab "Chat / Notifications" strip in MVP
   * mode.  No effect on other stages (yet).
   */
  releaseMode?: 'mvp' | 'ga'
  /**
   * Monotonically-bumped signal from {@link TeamsChrome} whenever
   * the GA + Post-GA `record-summary-mention` Demo Link is picked.
   * Forwarded straight into {@link ChatMainStage} where a
   * `useEffect` keyed on the signal consumes the
   * {@link recordMentionScene} arm + overrides the Beth Davies
   * thread + activates the composer's `+` → app-picker → search
   * modal choreography.  Left `undefined` on every other Demo
   * Link path so the Beth Davies chat renders untouched.
   */
  recordMentionResetKey?: number
  /**
   * Called by {@link ChatMainStage} whenever the seller's cursor
   * enters or leaves the chat composer bar's container.  Only wired
   * for the standard 1:1 chat surface — Copilot / Agentforce /
   * Omega channel / Salesforce app stages each host their own
   * composer chrome and don't route through this callback.
   *
   * Consumed by {@link TeamsChrome} to reveal the bottom-right
   * "Time Lapse • Nd later" pill (hidden by default now — Jul 12
   * late-late-evening bump so it stops competing with the DM for
   * the seller's attention when the walkthrough isn't the focus
   * of the moment).  `true` on enter, `false` on leave; the pill
   * ALSO owns its own hover handlers so a diagonal cursor sweep
   * from composer → pill doesn't flicker the affordance out
   * mid-click.
   */
  onComposerHoverChange?: (hovered: boolean) => void
}

const agent = createAgentClient()

export function MainStage({
  nav,
  activeChatId,
  chatStageView = 'thread',
  notifications,
  selectedNotificationId,
  simulateLoading,
  deliveryStampAt,
  salesforceActiveTab,
  onSalesforceTabChange,
  onMarkNotificationRead,
  onNavigateFromCard,
  chatAppendByThread,
  pendingScrollMarkerByChat,
  onConsumeScrollMarker,
  extraNewLeads,
  salesAlertVisible,
  salesAlertAddedAt,
  onDismissSalesAlert,
  pinnedSalesObject,
  onPinnedSalesObjectConsumed,
  salesTabBadgeCount,
  onAgentforceFlowComplete,
  onJulieSweetCreateOppConfirmed,
  pendingAgentforceAutoFlow,
  onAgentforceAutoFlowConsumed,
  agentforceResetKey,
  pendingCopilotAutoFlow,
  onCopilotAutoFlowConsumed,
  copilotResetKey,
  copilotShowAgentsSidebar,
  onCopilotAccountLinkRequested,
  pendingCopilotFollowupNotice,
  onCopilotFollowupNoticeConsumed,
  omegaChannelResetKey,
  omegaChannelSeedVariant,
  salesforceAppAgentforceArmed,
  salesforceAppAgentforceResetKey,
  onSalesforceInstallOpened,
  onSalesforceInstallAdded,
  onProceedToUserSetup,
  onOpenSalesforceLogin,
  releaseMode = 'ga',
  recordMentionResetKey,
  onComposerHoverChange,
}: Props) {
  if (nav === 'chat') {
    if (chatStageView === 'all-teams') {
      return <YourTeamsAndChannelsStage />
    }
    if (activeChatId === OMEGA_CHANNEL_ID) {
      return (
        <OmegaChannelStage
          key={omegaChannelResetKey ?? 0}
          seedVariant={omegaChannelSeedVariant}
        />
      )
    }
    if (activeChatId === PINNACLE_CUSTOMER_COLLAB_CHANNEL_ID) {
      return <PinnacleCustomerCollabStage />
    }
    if (activeChatId === PINNACLE_INTERNAL_CHANNEL_ID) {
      return <PinnacleInternalChannelStage />
    }
    return (
      <ChatMainStage
        activeChatId={activeChatId}
        chatAppendByThread={chatAppendByThread}
        pendingScrollMarkerByChat={pendingScrollMarkerByChat}
        onConsumeScrollMarker={onConsumeScrollMarker}
        recordMentionResetKey={recordMentionResetKey}
        onComposerHoverChange={onComposerHoverChange}
      />
    )
  }
  if (nav === 'activity') {
    return (
      <ActivityStage
        notifications={notifications}
        simulateLoading={simulateLoading}
        deliveryStampAt={deliveryStampAt}
        onMarkRead={(id) => onMarkNotificationRead(id, 'activity')}
        onNavigate={onNavigateFromCard}
        onProceedToUserSetup={onProceedToUserSetup}
        selectedNotificationId={selectedNotificationId}
      />
    )
  }
  if (nav === 'salesforce') {
    return (
      <SalesforceAppStage
        activeTab={salesforceActiveTab}
        onTabChange={onSalesforceTabChange}
        onProceedToUserSetup={onProceedToUserSetup}
        onOpenSalesforceLogin={onOpenSalesforceLogin}
        releaseMode={releaseMode}
        extraNewLeads={extraNewLeads}
        salesAlertVisible={salesAlertVisible}
        salesAlertAddedAt={salesAlertAddedAt}
        onDismissSalesAlert={onDismissSalesAlert}
        pinnedSalesObject={pinnedSalesObject}
        onPinnedSalesObjectConsumed={onPinnedSalesObjectConsumed}
        salesTabBadgeCount={salesTabBadgeCount}
        onAgentforceFlowComplete={onAgentforceFlowComplete}
        onJulieSweetCreateOppConfirmed={onJulieSweetCreateOppConfirmed}
        pendingAgentforceAutoFlow={pendingAgentforceAutoFlow}
        onAgentforceAutoFlowConsumed={onAgentforceAutoFlowConsumed}
        agentforceResetKey={agentforceResetKey}
        notifications={notifications}
        onMarkNotificationRead={onMarkNotificationRead}
        salesforceAppAgentforceArmed={salesforceAppAgentforceArmed}
        salesforceAppAgentforceResetKey={salesforceAppAgentforceResetKey}
      />
    )
  }
  if (nav === 'apps') {
    return (
      <AppsStage
        onSalesforceInstallOpened={onSalesforceInstallOpened}
        onSalesforceInstallAdded={onSalesforceInstallAdded}
      />
    )
  }
  if (nav === 'files') {
    return <OneDriveStage />
  }
  if (nav === 'calendar') {
    return <CalendarStage />
  }
  if (nav === 'compliance') {
    return <ComplianceAgentStage />
  }
  if (nav === 'teams' || nav === 'copilot') {
    return (
      <CopilotStage
        key={copilotResetKey ?? 0}
        pendingAutoFlow={pendingCopilotAutoFlow ?? null}
        onAutoFlowConsumed={onCopilotAutoFlowConsumed}
        showAgentsSidebar={copilotShowAgentsSidebar}
        onAccountLinkRequested={onCopilotAccountLinkRequested}
        pendingFollowupNotice={pendingCopilotFollowupNotice ?? null}
        onFollowupNoticeConsumed={onCopilotFollowupNoticeConsumed}
      />
    )
  }
  return (
    <main
      className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-teams-surface"
      data-name="MainStage"
    >
      <header className="flex h-12 shrink-0 items-center border-b border-teams-border bg-teams-surface-strong px-4">
        <h1 className="text-sm font-semibold capitalize text-teams-text-primary">{nav}</h1>
      </header>
      <div className="flex flex-1 items-center justify-center p-8 text-center text-sm text-teams-text-secondary">
        <div>
          <p className="mb-1 font-medium text-teams-text-primary">Placeholder</p>
          <p>This area will host Tableau embeds, unfurls, and agent-driven UI in later phases.</p>
        </div>
      </div>
    </main>
  )
}

function ChatMainStage({
  activeChatId,
  chatAppendByThread,
  pendingScrollMarkerByChat,
  onConsumeScrollMarker,
  recordMentionResetKey,
  onComposerHoverChange,
}: {
  activeChatId: string
  chatAppendByThread: Record<string, ChatMessage[]>
  pendingScrollMarkerByChat: Record<string, string | null>
  onConsumeScrollMarker: (chatId: string) => void
  recordMentionResetKey?: number
  onComposerHoverChange?: (hovered: boolean) => void
}) {
  const [threads, setThreads] = useState<Record<string, ChatMessage[]>>(() => buildInitialThreads())
  const [draftByThread, setDraftByThread] = useState<Record<string, string>>({})
  /*
   * ------------------------------------------------------------------
   * GA + Post-GA "Record Mention" scripted flow state — see
   * {@link recordMentionScene}.  Consumed on demand when the
   * corresponding Demo Link fires (`TeamsChrome` bumps
   * `recordMentionResetKey` after arming the scene singleton).
   * ------------------------------------------------------------------
   *
   *   recordMentionActive — flips true when the flow arms so the
   *     Beth Davies chat suppresses its `Test agent` affordance and
   *     the composer's `+` icon opens the app-picker overlay.
   *   recordMentionStep  — 'idle' / 'app-picker' / 'search' /
   *     'attached' — drives the visible overlay + attachment slot.
   *   recordMentionAnchor — screen-space rect of the composer's
   *     `+` icon at the time of click; used to anchor the app-picker
   *     overlay above the icon.
   *   attachedMention — the picked Salesforce opportunity payload
   *     rendered inside the composer's attachment slot; cleared on
   *     Send / dismiss.
   */
  const [recordMentionActive, setRecordMentionActive] = useState(false)
  const [recordMentionStep, setRecordMentionStep] = useState<
    'idle' | 'app-picker' | 'search' | 'attached'
  >('idle')
  const [recordMentionAnchor, setRecordMentionAnchor] = useState<AppPickerAnchorRect | null>(null)
  const [attachedMention, setAttachedMention] = useState<SalesforceOpportunityCard | null>(null)
  /*
   * Record-Mention typewriter refs — mirror the scripted-typewriter
   * pattern used by {@link OmegaChannelStage} + {@link CopilotStage}
   * + {@link SalesforceAppAgentforceChatPanel} + {@link AgentforceStage}
   * so the chat composer's Record-Mention auto-draft
   * ({@link RECORD_MENTION_AUTO_DRAFT} — "FYI to reference for our
   * meeting tomorrow") types itself out one character at a time
   * after the seller picks the Omega opportunity in
   * {@link RecordMentionSearchModal}, rather than snapping in all at
   * once.  Matches the reference `Record_Mention_4_Mention_drafted`
   * pacing where the seller watches the copy appear.
   *
   *   recordMentionTypewriterTimersRef — timer handles queued by the
   *     tick loop; drained by {@link cancelRecordMentionTypewriter}
   *     so a chat switch, attachment-remove, Send, or interrupting
   *     keystroke doesn't leave orphaned timers writing into a stale
   *     draft.
   *   expectedRecordMentionDraftLenRef — the exact draft length the
   *     typewriter last wrote; `setDraftFromComposer` reads this to
   *     tell "typewriter tick" apart from "user typed into the
   *     composer".  Any composer-driven `setDraft(next)` whose
   *     `next.length` doesn't match this expected value is treated
   *     as manual input and cancels the in-flight script (same
   *     invariant as OmegaChannelStage line 1915).
   */
  const recordMentionTypewriterTimersRef = useRef<number[]>([])
  const expectedRecordMentionDraftLenRef = useRef<number | null>(null)
  /*
   * Handle for the scripted Beth Davies auto-reply timer queued by
   * `sendChatMessage` after the seller commits the Omega record
   * mention.  Retained so a chat-switch off Beth Davies, a re-arm
   * of the scene, or a rapid double-Send doesn't stack orphan
   * timers writing "Fantastic, thanks!" into a reset thread (or
   * multiple copies of the reply into the same thread).  Cleared
   * by {@link cancelRecordMentionBethReply}.
   */
  const recordMentionBethReplyTimerRef = useRef<number | null>(null)
  const messages = useMemo(() => {
    const base = threads[activeChatId] ?? threads[DEFAULT_CHAT_ID] ?? []
    const extra = chatAppendByThread[activeChatId] ?? []
    return [...base, ...extra]
  }, [threads, activeChatId, chatAppendByThread])
  const draft = draftByThread[activeChatId] ?? ''

  function setMessages(updater: SetStateAction<ChatMessage[]>) {
    setThreads((prev) => {
      const cur = prev[activeChatId] ?? []
      const next = typeof updater === 'function' ? (updater as (m: ChatMessage[]) => ChatMessage[])(cur) : updater
      return { ...prev, [activeChatId]: next }
    })
  }

  function setDraft(v: string | ((prev: string) => string)) {
    setDraftByThread((prev) => {
      const cur = prev[activeChatId] ?? ''
      const next = typeof v === 'function' ? (v as (s: string) => string)(cur) : v
      return { ...prev, [activeChatId]: next }
    })
  }

  /*
   * ------------------------------------------------------------------
   * Record-Mention typewriter — see refs declared above.
   * ------------------------------------------------------------------
   *
   * `cancelRecordMentionTypewriter` drains every queued timer and
   * nulls the expected-length ref so `setDraftFromComposer` stops
   * treating draft updates as scripted, and so the next
   * `playRecordMentionTypewriter` call starts from a clean slate.
   *
   * `playRecordMentionTypewriter` walks `text` one character at a
   * time (220ms initial delay + 32ms per keystroke, matching the
   * OmegaChannelStage cadence at line 1889-1908), publishing each
   * intermediate slice through `setDraft` so the composer paints
   * the growing string in real time.  Bails out early if a prior
   * step nulled `expectedRecordMentionDraftLenRef` (i.e. the user
   * cancelled mid-stream), and calls `onComplete?.()` after the
   * final tick lands so callers can chain follow-up state
   * transitions.  All handles push into the timers ref so
   * `cancelRecordMentionTypewriter` can dispose of every pending
   * tick together.
   *
   * `setDraftFromComposer` is the composer-facing setDraft: routes
   * to the raw `setDraft` after nulling the typewriter's
   * expected-length watch IF the incoming length doesn't match the
   * typewriter's last-emitted value.  This lets any user keystroke
   * (backspace, extra char, edit) interrupt the scripted animation
   * without also cancelling the typewriter's own intermediate
   * writes (which set `expectedRecordMentionDraftLenRef` to the
   * new length just before calling `setDraft`, so the guard passes).
   */
  const cancelRecordMentionTypewriter = useCallback(() => {
    expectedRecordMentionDraftLenRef.current = null
    for (const t of recordMentionTypewriterTimersRef.current) {
      window.clearTimeout(t)
    }
    recordMentionTypewriterTimersRef.current = []
  }, [])

  /*
   * Drain the pending Beth Davies auto-reply timer (if any).  Called
   * whenever the record-mention scene tears down or re-arms so an
   * in-flight scheduled reply doesn't land in a thread that's
   * about to be reset out from under it, and so a re-arm followed
   * by a fresh Send doesn't stack two replies.
   */
  const cancelRecordMentionBethReply = useCallback(() => {
    if (recordMentionBethReplyTimerRef.current !== null) {
      window.clearTimeout(recordMentionBethReplyTimerRef.current)
      recordMentionBethReplyTimerRef.current = null
    }
  }, [])

  const playRecordMentionTypewriter = useCallback(
    (text: string, onComplete?: () => void) => {
      cancelRecordMentionTypewriter()
      let i = 0
      expectedRecordMentionDraftLenRef.current = 0
      setDraft('')
      const tick = () => {
        if (expectedRecordMentionDraftLenRef.current === null) return
        i += 1
        const next = text.slice(0, i)
        expectedRecordMentionDraftLenRef.current = next.length
        setDraft(next)
        if (i < text.length) {
          const timer = window.setTimeout(tick, 32)
          recordMentionTypewriterTimersRef.current.push(timer)
        } else {
          expectedRecordMentionDraftLenRef.current = null
          onComplete?.()
        }
      }
      const initial = window.setTimeout(tick, 220)
      recordMentionTypewriterTimersRef.current.push(initial)
    },
    [cancelRecordMentionTypewriter],
  )

  const setDraftFromComposer = useCallback(
    (v: string | ((prev: string) => string)) => {
      if (expectedRecordMentionDraftLenRef.current !== null) {
        const cur = draftByThread[activeChatId] ?? ''
        const nextValue = typeof v === 'function' ? (v as (s: string) => string)(cur) : v
        if (nextValue.length !== expectedRecordMentionDraftLenRef.current) {
          cancelRecordMentionTypewriter()
        }
      }
      setDraft(v)
    },
    // draftByThread + activeChatId are read via closure at call time
    // (not deps we want to rebind on) — the ref-based guard is what
    // actually protects correctness; if we listed them here, this
    // callback would rebind on every draft keystroke which we don't
    // need since the underlying `setDraft` closure also reads latest.
    [cancelRecordMentionTypewriter, activeChatId, draftByThread],
  )

  const conversationTitle = chatTitleForId(activeChatId)
  const peerAvatarInitials = avatarInitialsForChat(activeChatId, conversationTitle)
  /*
   * Cassidy chats ship distinct record-card designs:
   *   archived v1 (CHRISTY_RECORDS_V1_CHAT_ID) → original Slack-style
   *     stacked grid (label above value).
   *   archived v2 (CASSIDY_ARCHIVED_CHAT_ID)   → Teams Adaptive Card
   *     FactSet (label-left / value-right pairs).
   *   archived v3 (CASSIDY_ARCHIVED_V3_CHAT_ID) → adaptive card flow
   *     where clicking a card opens the right-rail detail panel.
   *   modal (CASSIDY_MODAL_CHAT_ID) → same adaptive cards as v3, but
   *     clicking opens a Microsoft Teams task-module style modal
   *     rendering the fully-expanded card (driven by `cardModalMode`).
   *   expand/collapse (CHRISTY_RECORDS_V2_CHAT_ID) → adaptive cards
   *     with an inline Show More / Show Less footer; clicking
   *     expands the card to surface the full panel field set
   *     underneath (driven by `cardInlineExpand`).
   *
   * `cardLayout` spans all four record types (Lead / Account / Contact
   * / Opportunity); `accountPlanCardLayout` follows the same split so
   * the Account Plan card stays in lockstep.
   */
  const isAdaptiveChat =
    activeChatId === CHRISTY_RECORDS_V2_CHAT_ID ||
    activeChatId === CASSIDY_ARCHIVED_V3_CHAT_ID ||
    activeChatId === CASSIDY_MODAL_CHAT_ID
  const cardLayout: 'stacked' | 'factset' | 'adaptive' = (() => {
    if (activeChatId === CHRISTY_RECORDS_V1_CHAT_ID) return 'stacked'
    if (isAdaptiveChat) return 'adaptive'
    return 'factset'
  })()
  const accountPlanCardLayout: 'stacked' | 'factset' | 'adaptive' = (() => {
    if (activeChatId === CHRISTY_RECORDS_V1_CHAT_ID) return 'stacked'
    if (isAdaptiveChat) return 'adaptive'
    return 'factset'
  })()
  const leadCardLayout: LeadCardLayout = (() => {
    if (activeChatId === CHRISTY_RECORDS_V1_CHAT_ID) return 'stacked'
    if (activeChatId === CASSIDY_ARCHIVED_CHAT_ID) return 'factset'
    if (isAdaptiveChat) return 'adaptive'
    return 'stacked'
  })()
  /*
   * Only the expand/collapse chat uses inline expansion. The modal
   * chat instead routes card clicks to a task-module style modal —
   * `cardModalMode` controls that branch in the open* handlers
   * below. Archived v3 keeps the legacy right-rail panel flow so
   * the demo can compare all three click-through experiences
   * side-by-side.
   */
  const cardInlineExpand = activeChatId === CHRISTY_RECORDS_V2_CHAT_ID
  const cardModalMode = activeChatId === CASSIDY_MODAL_CHAT_ID
  const [reply, setReply] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [activeConversationTab, setActiveConversationTab] = useState('chat')
  /**
   * Record-detail right-rail panels — only one is open at a time.
   * Clicking a Lead / Account / Contact / Opportunity unfurl card
   * sets the corresponding detail and clears the others; the panel
   * slides in next to the chat column (pushes chat content left)
   * and is dismissed by its `X` button or a chat switch.
   */
  const [leadDetail, setLeadDetail] = useState<SalesforceLeadCard | null>(null)
  const [accountDetail, setAccountDetail] = useState<SalesforceAccountCard | null>(null)
  const [contactDetail, setContactDetail] = useState<SalesforceContactCard | null>(null)
  const [opportunityDetail, setOpportunityDetail] =
    useState<SalesforceOpportunityCard | null>(null)
  /**
   * Account Plan rolled up onto the active Account panel — when set,
   * the Account Plan tab is rendered in the panel's tab strip and
   * the plan body is shown in full as an adaptive card. `null` hides
   * the tab.
   */
  const [accountDetailPlan, setAccountDetailPlan] =
    useState<SalesforceAccountPlanCard | null>(null)
  /**
   * Initial tab id for the Account panel — when an Account Plan
   * unfurl is clicked we want the panel to open directly on the
   * Account Plan tab rather than the default Details tab.
   */
  const [accountDetailDefaultTabId, setAccountDetailDefaultTabId] =
    useState<'details' | 'plan'>('details')
  /**
   * Task-module modal content — populated when the user clicks a
   * record card in the Cassidy (modal) chat. The modal renders the
   * fully-expanded card and dismisses the rest of the page until
   * closed; right-rail detail panels stay closed in that mode.
   */
  const [cardModal, setCardModal] = useState<RecordTaskModuleContent | null>(null)
  const closeCardModal = useCallback(() => setCardModal(null), [])
  const openLeadDetail = useCallback(
    (lead: SalesforceLeadCard) => {
      setLeadDetail(lead)
      setAccountDetail(null)
      setAccountDetailPlan(null)
      setContactDetail(null)
      setOpportunityDetail(null)
    },
    [],
  )
  const closeLeadDetail = useCallback(() => setLeadDetail(null), [])
  const openAccountDetail = useCallback(
    (account: SalesforceAccountCard) => {
      setAccountDetail(account)
      setAccountDetailPlan(null)
      setAccountDetailDefaultTabId('details')
      setLeadDetail(null)
      setContactDetail(null)
      setOpportunityDetail(null)
    },
    [],
  )
  const closeAccountDetail = useCallback(() => {
    setAccountDetail(null)
    setAccountDetailPlan(null)
  }, [])
  /**
   * Open the right-rail Account panel for the plan's parent Account,
   * surface the Account Plan tab (with the full plan canvas), and
   * land the panel on that tab on first open. In modal mode, route
   * to the task-module modal instead so the plan canvas renders
   * inside a centered dialog.
   */
  const openAccountPlanDetail = useCallback(
    (plan: SalesforceAccountPlanCard) => {
      if (!plan.accountRecord) return
      setAccountDetail(plan.accountRecord)
      setAccountDetailPlan(plan)
      setAccountDetailDefaultTabId('plan')
      setLeadDetail(null)
      setContactDetail(null)
      setOpportunityDetail(null)
    },
    [],
  )
  const openContactDetail = useCallback(
    (contact: SalesforceContactCard) => {
      setContactDetail(contact)
      setLeadDetail(null)
      setAccountDetail(null)
      setAccountDetailPlan(null)
      setOpportunityDetail(null)
    },
    [],
  )
  const closeContactDetail = useCallback(() => setContactDetail(null), [])
  const openOpportunityDetail = useCallback(
    (opp: SalesforceOpportunityCard) => {
      setOpportunityDetail(opp)
      setLeadDetail(null)
      setAccountDetail(null)
      setAccountDetailPlan(null)
      setContactDetail(null)
    },
    [],
  )
  const closeOpportunityDetail = useCallback(() => setOpportunityDetail(null), [])
  const scrollRef = useRef<HTMLDivElement>(null)
  const composerRef = useRef<HTMLTextAreaElement>(null)
  /** Message count after last scroll-to-bottom; avoids jumping when only the tab switches. */
  const messageCountAtLastScrollRef = useRef(0)
  const prevChatIdRef = useRef(activeChatId)

  const pendingScrollMarkerId = pendingScrollMarkerByChat[activeChatId] ?? null

  /*
   * Adjust state on prop change — clear any open right-rail detail
   * panel when the user switches chats. Following the React
   * "Adjusting state when a prop changes" pattern (a state setter
   * called inline during render with a guard derived from props +
   * state), so we don't pay the cost of an effect + cascading
   * render. See: https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes
   */
  const [prevDetailChatId, setPrevDetailChatId] = useState(activeChatId)
  if (prevDetailChatId !== activeChatId) {
    setPrevDetailChatId(activeChatId)
    if (leadDetail) setLeadDetail(null)
    if (accountDetail) setAccountDetail(null)
    if (accountDetailPlan) setAccountDetailPlan(null)
    if (contactDetail) setContactDetail(null)
    if (opportunityDetail) setOpportunityDetail(null)
    if (cardModal) setCardModal(null)
    /*
      Leaving the Beth Davies DM disarms the Record Mention scripted
      state so a subsequent return to the chat re-renders the
      canonical stub thread (unless the seller re-arms via the
      Demo Link).  Also resets step + attachment so a partially-
      completed flow doesn't survive a chat pivot.
    */
    if (recordMentionActive && activeChatId !== 'beth-davies') {
      setRecordMentionActive(false)
      setRecordMentionStep('idle')
      setRecordMentionAnchor(null)
      setAttachedMention(null)
      /*
        Leaving Beth Davies mid-typewriter — drain any queued
        typewriter timers so a stale tick doesn't fire against the
        wrong chat's draft (per-thread drafts are scoped by
        `activeChatId`, so a tick that resolves post-switch would
        write "FYI to reference..." into whichever chat the seller
        just landed on).  Same idea for Beth's queued ACK — the
        thread is about to be reset a few lines down, so a reply
        landing after that reset would look orphaned; drain it
        here instead.
      */
      cancelRecordMentionTypewriter()
      cancelRecordMentionBethReply()
      setThreads((prev) => {
        const next = { ...prev }
        delete next['beth-davies']
        return next
      })
    }
  }

  /*
   * Consume the {@link recordMentionScene} arm on every reset-key
   * bump: activate the local scripted-flow state + overwrite the
   * Beth Davies thread with the Omega-flavoured messages + reset
   * any lingering composer draft.  Keyed on the reset signal so
   * the effect re-fires even if the seller was already viewing the
   * Beth Davies chat when they picked the Demo Link.
   */
  useLayoutEffect(() => {
    if (recordMentionResetKey == null) return
    const armed = consumeRecordMentionScene()
    if (!armed) return
    setRecordMentionActive(true)
    setRecordMentionStep('idle')
    setRecordMentionAnchor(null)
    setAttachedMention(null)
    /*
      Re-arming the scene while a previous typewriter is still
      running (e.g. seller reloaded the Demo Link mid-flow) would
      leave orphan timers writing into the freshly-blanked draft;
      drain them here so the composer stays truly empty until the
      seller reaches the search-modal → mention → typewriter step.
      Same story for a queued Beth reply — a re-arm blows away the
      thread and reseeds `RECORD_MENTION_BETH_MESSAGES`, so a
      pending "Fantastic, thanks!" append would tack itself onto
      the fresh seed and read as an orphan ack for a Send that
      no longer exists.
    */
    cancelRecordMentionTypewriter()
    cancelRecordMentionBethReply()
    setThreads((prev) => ({
      ...prev,
      'beth-davies': RECORD_MENTION_BETH_MESSAGES,
    }))
    setDraftByThread((prev) => ({ ...prev, 'beth-davies': '' }))
    /*
      Reset the internal scroll-tracking ref so the effect below
      lands the seller at the top of the freshly-rewritten thread
      instead of skipping the scroll because "count didn't change".
    */
    messageCountAtLastScrollRef.current = 0
  }, [recordMentionResetKey])

  useLayoutEffect(() => {
    if (activeConversationTab !== 'chat') return
    const root = scrollRef.current
    if (!root) return
    const len = messages.length
    const prev = messageCountAtLastScrollRef.current
    const chatSwitched = prevChatIdRef.current !== activeChatId
    prevChatIdRef.current = activeChatId
    const firstChatPaint = prev === 0 && len > 0
    const newMessages = len > prev
    if (!firstChatPaint && !newMessages && !chatSwitched) return
    messageCountAtLastScrollRef.current = len
    if (pendingScrollMarkerId) return
    /*
     * On page refresh (the very first time this component paints
     * messages for any chat), land the user at the *top* of the
     * conversation so it reads from the beginning — they see the
     * "You and X started a new chat" system row first and can
     * scroll forward through the timeline. For subsequent appends
     * (new incoming messages, the user sending a message, or
     * switching to another chat that already has messages on
     * screen) we keep the standard Teams scroll-to-bottom behavior.
     */
    requestAnimationFrame(() => {
      if (firstChatPaint) {
        root.scrollTop = 0
      } else {
        root.scrollTop = root.scrollHeight
      }
    })
  }, [messages, activeConversationTab, activeChatId, pendingScrollMarkerId])

  /**
   * When a scroll-to-marker request is pending for this chat, position
   * the marker element at the top of the scroll container instead of
   * scrolling to the bottom. Runs after messages have rendered (the
   * `messages` dep ensures the effect fires once the new marker DOM
   * exists).
   */
  useLayoutEffect(() => {
    if (activeConversationTab !== 'chat') return
    if (!pendingScrollMarkerId) return
    const root = scrollRef.current
    if (!root) return
    const el = document.getElementById(pendingScrollMarkerId)
    if (!el) return
    requestAnimationFrame(() => {
      const rootRect = root.getBoundingClientRect()
      const elRect = el.getBoundingClientRect()
      const delta = elRect.top - rootRect.top
      const target = Math.max(0, root.scrollTop + delta - 8)
      root.scrollTo({ top: target, behavior: 'smooth' })
      onConsumeScrollMarker(activeChatId)
    })
  }, [pendingScrollMarkerId, activeConversationTab, activeChatId, messages, onConsumeScrollMarker])

  function sendChatMessage() {
    const text = draft.trim()
    /*
      Record Mention flow (GA + Post-GA): if the seller has attached
      an Omega opportunity mention via the search modal, allow Send
      to fire even when the draft is empty — the attached record IS
      the message payload.  Otherwise fall back to the historical
      "no draft = no-op" behaviour so other chats aren't affected.
    */
    if (!text && !attachedMention) return
    const id = newMessageId()
    const hasTableauUnfurl = parseTableauNextUnfurl(text) !== null
    const delayMs = 3000 + Math.floor(Math.random() * 1000)

    setMessages((prev) => [
      ...prev,
      {
        id,
        meta: formatSentMeta(),
        body: text,
        mine: true,
        tableauUnfurlPending: hasTableauUnfurl ? true : undefined,
        salesforceOpportunity: attachedMention ?? undefined,
        salesforceRecordMention: attachedMention ? true : undefined,
      },
    ])
    setDraft('')
    /*
      Consume the record-mention attachment on Send so the composer
      snaps back to its resting state (no attachment slot, no
      auto-draft) after the bubble lands.  Step drops to 'idle' so
      the seller can start a fresh mention flow if they want to
      repeat the demo.
    */
    if (attachedMention) {
      setAttachedMention(null)
      setRecordMentionStep('idle')
      /*
        Belt-and-braces: the typewriter's `onComplete` usually leaves
        `expectedRecordMentionDraftLenRef` null already (last tick
        nulls it), but if the seller hits Send while the animation
        is still mid-stream (unlikely — the draft is empty until
        the typewriter finishes so `sendChatMessage` would only pass
        the `!text && !attachedMention` guard because the attachment
        is present), stop the remaining ticks so they don't over-
        write the just-cleared `''` draft with a stale partial.
      */
      cancelRecordMentionTypewriter()
      /*
        Queue Beth Davies' scripted ACK so the DM closes with a
        friendly acknowledgement rather than a naked one-shot Send
        from the seller.  Guard against stacking replies (rapid
        double-Send / re-arm mid-timer) by draining any pending
        handle first, and pin the append to the `beth-davies`
        thread directly via `setThreads` so a chat-switch between
        Send and the reply doesn't accidentally write into the
        seller's currently-visible chat.  Timer handle is stored
        in a ref so cross-thread cleanup (chat-switch, scene
        re-arm) can drain it — see `cancelRecordMentionBethReply`.
      */
      cancelRecordMentionBethReply()
      recordMentionBethReplyTimerRef.current = window.setTimeout(() => {
        recordMentionBethReplyTimerRef.current = null
        setThreads((prev) => ({
          ...prev,
          'beth-davies': [
            ...(prev['beth-davies'] ?? []),
            {
              id: newMessageId(),
              meta: formatPeerMeta('Beth Davies'),
              body: RECORD_MENTION_BETH_REPLY_BODY,
            },
          ],
        }))
      }, RECORD_MENTION_BETH_REPLY_DELAY_MS)
    }

    if (hasTableauUnfurl) {
      window.setTimeout(() => {
        void (async () => {
          let tableauUnfurlMetadata: ChatMessage['tableauUnfurlMetadata']
          const link = findFirstTableauUrl(text)
          if (link) {
            try {
              const r = await fetch(`/api/tableau/unfurl?url=${encodeURIComponent(link)}`)
              if (r.ok) tableauUnfurlMetadata = await r.json()
            } catch {
              /* Static preview build has no API route */
            }
          }
          setMessages((prev) =>
            prev.map((m) =>
              m.id === id
                ? { ...m, tableauUnfurlPending: undefined, tableauUnfurlMetadata }
                : m,
            ),
          )
          queueMicrotask(() => {
            const root = scrollRef.current
            if (!root) return
            root.scrollTop = root.scrollHeight
          })
        })()
      }, delayMs)
    }

    queueMicrotask(() => {
      const el = composerRef.current
      if (!el) return
      el.style.height = 'auto'
      el.style.height = `${Math.min(el.scrollHeight, 120)}px`
      el.focus()
    })
  }

  async function tryAgent() {
    setLoading(true)
    setReply(null)
    try {
      const msg = await agent.send([{ role: 'user', content: 'Hello from Teams prototype.' }])
      setReply(msg.content)
    } catch (e) {
      setReply(e instanceof Error ? e.message : 'Request failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-0 min-w-0 flex-1 overflow-hidden" data-name="MainStage-Chat">
      <main
        className="flex min-h-0 min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-hidden bg-white"
        data-name="MainStage-Chat-Column"
      >
      <ChatConversationHeader
        conversationTitle={conversationTitle}
        peerInitials={peerAvatarInitials}
        activeTabId={activeConversationTab}
        onTabChange={setActiveConversationTab}
      />

      <div
        ref={scrollRef}
        className="min-h-0 min-w-0 flex-1 scroll-pt-2 overflow-y-auto overscroll-y-contain px-4 pt-4 pb-6 sm:px-8 lg:px-10"
      >
        {activeConversationTab === 'shared' ? (
          <div className="mx-auto flex max-w-[720px] flex-col items-center px-4 py-16 text-center">
            <p className="text-sm font-semibold text-teams-text-primary">Shared</p>
            <p className="mt-2 max-w-md text-sm text-teams-text-secondary">
              Files and links shared in this chat will appear here. This area is a placeholder until shared
              content is wired up.
            </p>
          </div>
        ) : (
          <div className="mx-auto w-full min-w-0 max-w-[720px] space-y-4">
            {messages.map((m) => {
              if (m.timelapse) {
                return <TimelapseMarkerRow key={m.id} id={m.id} marker={m.timelapse} />
              }
              if (m.celebration) {
                return (
                  <CelebrationRow
                    key={m.id}
                    headline={m.celebration.headline}
                    sub={m.celebration.sub}
                  />
                )
              }
              if (m.system) {
                return <SystemActivityRow key={m.id} body={m.body} />
              }
              return (
                <MessageBubble
                  key={m.id}
                  meta={m.meta}
                  body={m.body}
                  bodyAsLink={m.bodyAsLink}
                  mine={m.mine}
                  peerInitials={peerAvatarInitials}
                  tableauUnfurlPending={m.tableauUnfurlPending}
                  tableauUnfurlMetadata={m.tableauUnfurlMetadata}
                  salesforceLead={m.salesforceLead}
                  salesforceAccount={m.salesforceAccount}
                  salesforceContact={m.salesforceContact}
                  salesforceOpportunity={m.salesforceOpportunity}
                  salesforceAccountPlan={m.salesforceAccountPlan}
                  salesforceRecordMention={m.salesforceRecordMention}
                  cardLayout={cardLayout}
                  accountPlanCardLayout={accountPlanCardLayout}
                  leadCardLayout={leadCardLayout}
                  cardInlineExpand={cardInlineExpand}
                  cardStackedFields={cardModalMode}
                  cardSalesforceFooter={cardModalMode}
                  /*
                   * Click handlers wire to the right-rail panel for
                   * every chat except cardInlineExpand (v4 archived)
                   * where cards manage expansion locally.
                   */
                  onOpenLeadDetail={cardInlineExpand ? undefined : openLeadDetail}
                  onOpenAccountDetail={cardInlineExpand ? undefined : openAccountDetail}
                  onOpenContactDetail={cardInlineExpand ? undefined : openContactDetail}
                  onOpenOpportunityDetail={cardInlineExpand ? undefined : openOpportunityDetail}
                  onOpenAccountPlanDetail={cardInlineExpand ? undefined : openAccountPlanDetail}
                />
              )
            })}
          </div>
        )}
      </div>

      {activeConversationTab === 'chat' ? (
        <div
          className="relative min-w-0 shrink-0 border-t border-teams-border-subtle bg-teams-surface-strong px-4 pb-3 pt-3 shadow-[var(--shadow-teams-compose)] sm:px-8 lg:px-10"
          /*
            Report hover-in / hover-out so {@link TeamsChrome} can
            reveal the bottom-right "Time Lapse • Nd later" pill
            only while the seller's cursor is on the composer bar
            (hidden by default per the Jul 12 late-late-evening
            pass so the pill doesn't compete with the DM for
            visual weight when the walkthrough isn't the focus of
            the moment).  Enter fires immediately; leave fires
            when the cursor exits the container's bounding box —
            the pill in TeamsChrome ALSO reports its own hover
            state so a diagonal sweep from composer → pill keeps
            the pill on-screen (no flicker mid-click).
          */
          onMouseEnter={() => onComposerHoverChange?.(true)}
          onMouseLeave={() => onComposerHoverChange?.(false)}
        >
          <ChatComposer
            ref={composerRef}
            draft={draft}
            /*
              Guarded setDraft — cancels an in-flight Record-Mention
              typewriter if the user starts editing the composer
              mid-animation.  For every other chat (and every other
              flow in Beth Davies before the typewriter fires), this
              is a straight passthrough to the raw `setDraft` since
              `expectedRecordMentionDraftLenRef.current` stays null.
            */
            setDraft={setDraftFromComposer}
            onSend={sendChatMessage}
            reply={reply}
            loading={loading}
            onTryAgent={() => void tryAgent()}
            /*
             * Suppress the legacy "Test agent" demo affordance on
             * the live Cassidy Alvarez chat AND while the Record
             * Mention scripted flow is armed on the Beth Davies
             * chat — the polished demo thread is what visitors
             * land on by default, and a developer-only test
             * button beneath the composer reads as scaffolding
             * rather than product.  Archived Cassidy variants
             * and every other chat keep the affordance.
             */
            showTestAgent={activeChatId !== CASSIDY_MODAL_CHAT_ID && !recordMentionActive}
            /*
              Record Mention flow — wire the composer's `+` button
              to open the app-picker overlay, and render the
              attached opportunity card inside the composer's
              above-textarea slot once the seller has completed the
              search modal step.  Both props are `undefined` on
              every other chat so the historical composer chrome
              stays unchanged.
            */
            onAddClick={
              recordMentionActive
                ? (rect) => {
                    setRecordMentionAnchor({
                      top: rect.top,
                      left: rect.left,
                      right: rect.right,
                      bottom: rect.bottom,
                      width: rect.width,
                      height: rect.height,
                    })
                    setRecordMentionStep('app-picker')
                  }
                : undefined
            }
            attachmentSlot={
              recordMentionActive && attachedMention ? (
                <ComposerMentionAttachment
                  opportunity={attachedMention}
                  onRemove={() => {
                    setAttachedMention(null)
                    setRecordMentionStep('idle')
                    /*
                      Dismissing the attachment mid-typewriter also
                      cancels the scripted "FYI to reference..."
                      animation and clears the composer, so the
                      seller isn't left with a half-typed line they
                      didn't ask for.
                    */
                    cancelRecordMentionTypewriter()
                    setDraft('')
                  }}
                />
              ) : undefined
            }
          />
        </div>
      ) : null}
      </main>
      {recordMentionActive && recordMentionStep === 'app-picker' && recordMentionAnchor ? (
        <RecordMentionAppPickerOverlay
          anchor={recordMentionAnchor}
          onClose={() => {
            setRecordMentionStep('idle')
            setRecordMentionAnchor(null)
          }}
          /*
            Picking Salesforce pivots the flow to the search
            modal (`step === 'search'`).  We also null out the
            anchor here so a stale `getBoundingClientRect()` from
            the `+` button doesn't linger on the state tree past
            its useful life — the anchor is only meaningful while
            the overlay is mounted, and the modal (which mounts
            next) is centered in the viewport, not anchored to
            anything.  Batching-safe: both updates are queued in
            the same event handler and React commits a single
            render with `step='search'` and `anchor=null`, so the
            app-picker guard (`step === 'app-picker' && anchor`)
            evaluates false and the picker unmounts cleanly on
            the same render the modal mounts.
          */
          onSelectSalesforce={() => {
            setRecordMentionStep('search')
            setRecordMentionAnchor(null)
          }}
        />
      ) : null}
      {recordMentionActive && recordMentionStep === 'search' ? (
        <RecordMentionSearchModal
          onClose={() => setRecordMentionStep('idle')}
          onMention={(record) => {
            /*
              Attach the picked Opportunity record to the composer
              and pivot state to 'attached' so the composer paints
              the attachment slot.  Auto-type the canonical draft
              copy immediately after so the composer lands in the
              exact state shown in `Record_Mention_4_Mention_
              drafted` — the seller only has to press Send to
              complete the flow.
            */
            setAttachedMention(record)
            setRecordMentionStep('attached')
            setRecordMentionAnchor(null)
            /*
              Focus the composer BEFORE the typewriter starts so the
              caret is visible from the very first character rather
              than snapping in mid-animation.  `queueMicrotask`
              defers the focus until React has committed the
              `step='attached'` render (which mounts the composer's
              attachment slot + gives the composer stable dimensions
              so focus doesn't scroll it back into view mid-tick).
              The typewriter is queued in the same microtask so it
              starts drawing characters into the now-focused
              textarea; the ~220ms initial delay in
              `playRecordMentionTypewriter` gives the search modal's
              unmount transition time to settle so the seller's eye
              is on the composer when the first character lands.
            */
            queueMicrotask(() => {
              composerRef.current?.focus()
              playRecordMentionTypewriter(RECORD_MENTION_AUTO_DRAFT)
            })
          }}
        />
      ) : null}
      {leadDetail ? (
        <SalesforceLeadDetailPanel
          lead={leadDetail}
          onClose={closeLeadDetail}
          /*
           * Confirm changes: project the patch back onto the
           * in-flight Lead so the panel re-renders with the saved
           * values once `usePanelEdits` clears.  No upstream
           * listview round-trip from this surface — the panel is
           * the sole consumer of the record on the MainStage host.
           */
          onSaveChanges={(patch) =>
            setLeadDetail((prev) => (prev ? applyLeadPatch(prev, patch) : prev))
          }
        />
      ) : null}
      {accountDetail ? (
        <SalesforceAccountDetailPanel
          /*
           * Re-mount the panel whenever the underlying Account or its
           * default tab changes so the panel's local `activeTabId`
           * state initializes from the new `defaultTabId` prop. Without
           * this, switching from a Details-first open to a Plan-first
           * open would keep the previously selected tab.
           */
          key={`${accountDetail.id}:${accountDetailDefaultTabId}`}
          account={accountDetail}
          accountPlan={accountDetailPlan ?? undefined}
          defaultTabId={accountDetailDefaultTabId}
          onClose={closeAccountDetail}
          onSaveChanges={(patch) =>
            setAccountDetail((prev) => (prev ? applyAccountPatch(prev, patch) : prev))
          }
        />
      ) : null}
      {contactDetail ? (
        <SalesforceContactDetailPanel
          contact={contactDetail}
          onClose={closeContactDetail}
          onSaveChanges={(patch) =>
            setContactDetail((prev) => (prev ? applyContactPatch(prev, patch) : prev))
          }
        />
      ) : null}
      {opportunityDetail ? (
        <SalesforceOpportunityDetailPanel
          opportunity={opportunityDetail}
          onClose={closeOpportunityDetail}
          /*
           * Confirm changes: project the patch back onto the
           * in-flight Opportunity so the sticky footer can commit
           * and the panel re-renders with the saved values once
           * `usePanelEdits` clears.  Without this prop the panel
           * suppresses the footer entirely, which makes the
           * record read as un-editable from chat-side hosts.
           */
          onSaveChanges={(patch) =>
            setOpportunityDetail((prev) => (prev ? applyOpportunityPatch(prev, patch) : prev))
          }
        />
      ) : null}
      {cardModal ? (
        <SalesforceRecordTaskModuleModal content={cardModal} onClose={closeCardModal} />
      ) : null}
    </div>
  )
}

function SystemActivityRow({ body }: { body: string }) {
  return (
    <div className="flex justify-center py-0.5" role="status">
      <p className="max-w-[min(100%,36rem)] rounded-md bg-[#f3f3f6] px-3 py-1.5 text-center text-xs leading-snug text-teams-text-secondary">
        {body}
      </p>
    </div>
  )
}

function TableauUnfurlLoadingPlaceholder({ mine }: { mine?: boolean }) {
  return (
    <div
      className={`min-w-0 space-y-3 rounded-md border p-4 animate-pulse ${
        mine
          ? 'border-[#c8cadf] bg-white/70 shadow-[0_1px_2px_rgb(0_0_0/0.04)]'
          : 'border-teams-border-subtle bg-white/70 shadow-[0_1px_2px_rgb(0_0_0/0.05)]'
      }`}
      role="status"
      aria-live="polite"
      aria-label="Loading link preview"
    >
      <div className="flex gap-3">
        <div className={`size-10 shrink-0 rounded-lg ${mine ? 'bg-[#d4d6ea]' : 'bg-[#e8e8e8]'}`} />
        <div className="min-w-0 flex-1 space-y-2 pt-0.5">
          <div className={`h-4 max-w-[200px] rounded ${mine ? 'bg-[#d4d6ea]' : 'bg-[#e0e0e0]'}`} />
          <div className={`h-3 max-w-[260px] rounded ${mine ? 'bg-[#e0e2f0]' : 'bg-[#ececec]'}`} />
        </div>
      </div>
      <div className={`h-[88px] w-full rounded ${mine ? 'bg-[#eceef5]' : 'bg-[#f3f3f3]'}`} />
      <p className="text-xs text-teams-text-secondary">Fetching preview…</p>
    </div>
  )
}

function MessageBodyWithLinks({
  body,
  mine,
  asLink,
}: {
  body: string
  mine?: boolean
  /**
   * When true, `body` is rendered as a single styled hyperlink span
   * (Teams accent blue, underlined) but is NOT navigable — clicks are
   * swallowed. Used for "this is a Salesforce record URL" demo
   * messages.
   */
  asLink?: boolean
}) {
  if (asLink) {
    const linkClass = mine
      ? 'break-all font-medium text-teams-brand underline decoration-teams-brand/40 underline-offset-2 hover:opacity-90'
      : 'break-all text-teams-accent underline decoration-teams-accent/50 underline-offset-2 hover:opacity-90'
    return (
      <p className="whitespace-pre-wrap text-sm leading-5 text-teams-text-primary">
        <span
          className={`${linkClass} cursor-pointer`}
          role="link"
          onClick={(event) => event.preventDefault()}
        >
          {body}
        </span>
      </p>
    )
  }
  const parts = splitBodyForTableauLinks(body)
  return (
    <p className="whitespace-pre-wrap text-sm leading-5 text-teams-text-primary">
      {parts.map((part, i) => {
        if (parseTableauNextUnfurl(part)) {
          const href = /^https?:\/\//i.test(part) ? part : `https://${part}`
          return (
            <a
              key={i}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={
                mine
                  ? 'break-all font-medium text-teams-brand underline decoration-teams-brand/40 underline-offset-2 hover:opacity-90'
                  : 'break-all text-teams-accent underline decoration-teams-accent/50 underline-offset-2 hover:opacity-90'
              }
            >
              {part}
            </a>
          )
        }
        return <span key={i}>{part}</span>
      })}
    </p>
  )
}

function MessageBubble({
  meta,
  body,
  bodyAsLink,
  mine,
  peerInitials,
  tableauUnfurlPending,
  tableauUnfurlMetadata,
  salesforceLead,
  salesforceAccount,
  salesforceContact,
  salesforceOpportunity,
  salesforceAccountPlan,
  salesforceRecordMention,
  cardLayout = 'stacked',
  accountPlanCardLayout = 'stacked',
  leadCardLayout,
  cardInlineExpand,
  cardStackedFields,
  cardSalesforceFooter,
  onOpenLeadDetail,
  onOpenAccountDetail,
  onOpenContactDetail,
  onOpenOpportunityDetail,
  onOpenAccountPlanDetail,
}: {
  meta: string
  body: string
  bodyAsLink?: boolean
  mine?: boolean
  peerInitials: string
  tableauUnfurlPending?: boolean
  tableauUnfurlMetadata?: ChatMessage['tableauUnfurlMetadata']
  salesforceLead?: ChatMessage['salesforceLead']
  salesforceAccount?: ChatMessage['salesforceAccount']
  salesforceContact?: ChatMessage['salesforceContact']
  salesforceOpportunity?: ChatMessage['salesforceOpportunity']
  salesforceAccountPlan?: ChatMessage['salesforceAccountPlan']
  /**
   * When `true`, the attached Salesforce card is rendered as a
   * record MENTION (small "Salesforce" attribution row above the
   * card, body text moves BELOW the card) instead of the default
   * unfurl chrome (border-top divider above the card, body text
   * above).  Mirrors the reference `Record_Mention_5_Sent`
   * treatment.
   */
  salesforceRecordMention?: ChatMessage['salesforceRecordMention']
  /**
   * Field layout for the four primary record cards (Lead / Account /
   * Contact / Opportunity). Adds a third `'adaptive'` variant used by
   * the current-explore chat — clickable card that opens a
   * right-rail detail panel.
   */
  cardLayout?: 'stacked' | 'factset' | 'adaptive'
  /**
   * Field layout for the Account Plan card. Same three-way split as
   * `cardLayout` so the current-explore chat can render the plan as
   * an adaptive card whose click target is the right-rail Account
   * panel (defaulted to the new Account Plan tab).
   */
  accountPlanCardLayout?: 'stacked' | 'factset' | 'adaptive'
  /**
   * Lead-card layout — extends `cardLayout` with a third `'adaptive'`
   * variant (current-explore chat). Falls back to `cardLayout` for
   * back-compat when not set.
   */
  leadCardLayout?: LeadCardLayout
  /**
   * When `true`, every adaptive record card (Lead / Account / Contact /
   * Opportunity / Account Plan) switches from the right-rail
   * panel-on-click experience to inline expansion — clicking the card
   * (or its Show More footer button) reveals the full detail body
   * underneath the card without opening a side panel. Set for the
   * current-explore chat; left undefined for every other chat so the
   * legacy panel flow remains intact.
   */
  cardInlineExpand?: boolean
  /**
   * When `true`, the four primary adaptive record cards (Lead /
   * Account / Contact / Opportunity) switch their body field grid
   * from the compact two-column FactSet to a stacked label-over-
   * value layout, and their header gains an explicit expand button
   * to the immediate left of the kebab menu. Set only for the
   * Cassidy Alvarez (modal) chat — every other surface keeps the
   * FactSet rendering and the implicit whole-card click target as
   * the only expand affordance.
   */
  cardStackedFields?: boolean
  /**
   * When `true`, each adaptive record card (Lead / Account /
   * Contact / Opportunity / Account Plan) renders a Salesforce
   * attribution footer beneath the body: "Data provided by
   * Salesforce" on the left, "Last updated <message-meta>" plus a
   * Refresh icon button on the right. Set only for the current
   * chat — the timestamp is sourced from the chat message's `meta`
   * string so it visually reflects when the unfurl bubble landed.
   */
  cardSalesforceFooter?: boolean
  /** Click handlers — open the right-rail detail panel for each record type. */
  onOpenLeadDetail?: (lead: SalesforceLeadCard) => void
  onOpenAccountDetail?: (account: SalesforceAccountCard) => void
  onOpenContactDetail?: (contact: SalesforceContactCard) => void
  onOpenOpportunityDetail?: (opportunity: SalesforceOpportunityCard) => void
  /**
   * Click handler for the Account Plan adaptive unfurl — opens the
   * right-rail Account panel for the plan's parent Account on its
   * Account Plan tab. No-op for legacy stacked / factset layouts.
   */
  onOpenAccountPlanDetail?: (plan: SalesforceAccountPlanCard) => void
}) {
  const unfurl = parseTableauNextUnfurl(body)
  const hasSalesforceCard =
    Boolean(salesforceLead) ||
    Boolean(salesforceAccount) ||
    Boolean(salesforceContact) ||
    Boolean(salesforceOpportunity) ||
    Boolean(salesforceAccountPlan)
  const showUnfurlSlot = Boolean(unfurl) || hasSalesforceCard
  const showUnfurlCard = Boolean(unfurl) && !tableauUnfurlPending
  const showUnfurlLoading = Boolean(unfurl) && tableauUnfurlPending

  return (
    <div className={`flex min-w-0 gap-2 ${mine ? 'flex-row-reverse' : ''}`}>
      {/*
       * Avatar only renders on incoming messages. "Mine" rows omit
       * the avatar entirely — the bubble's right-bias plus the rose
       * `bg-teams-bubble-mine` already encode the user's authorship,
       * so an avatar on the right adds visual noise and breaks
       * parity with the rest of the Teams surfaces.
       *
       * Top offset = `mt-5` (20px) so the avatar's top edge lines
       * up with the bubble's top edge. The meta line ("Sender · time")
       * sits above the bubble at ~20px tall (text-xs leading-4 +
       * mb-1), so the avatar drops one meta-row to stay flush with
       * the rounded bubble container instead of the sender label.
       */}
      {!mine ? (
        <div className="mt-5 size-9 shrink-0 rounded-full bg-violet-200 text-center text-xs font-bold leading-9 text-violet-900">
          {peerInitials}
        </div>
      ) : null}
      <div className={`flex min-w-0 flex-1 flex-col ${mine ? 'items-end' : 'items-start'}`}>
        <p className="mb-1 text-xs text-teams-text-secondary">{meta}</p>
        <div
          className={`group/msgwrap relative min-w-0 ${
            showUnfurlSlot ? 'max-w-[min(95%,600px)]' : 'max-w-[min(85%,28rem)]'
          } ${mine ? 'self-end' : 'self-start'}`}
        >
          <MessageHoverReactions />
          <div
            className={`rounded-lg px-4 py-3 ${
              mine
                ? 'rounded-br-sm bg-teams-bubble-mine text-teams-text-primary'
                : 'rounded-bl-sm bg-teams-surface text-teams-text-primary shadow-[0_1px_2px_rgb(0_0_0/0.06)]'
            }`}
          >
            {/*
              Record-mention chrome flips the body / card order so
              the Salesforce attribution row + opportunity card land
              ABOVE the seller's typed text (matches the reference
              `Record_Mention_5_Sent`).  Default unfurl chrome
              keeps the historical body-then-card layout.
            */}
            {salesforceRecordMention && salesforceOpportunity ? (
              <>
                <div className="mb-2 flex items-center gap-1.5">
                  <img
                    src={sfConnectorAppIcon}
                    alt=""
                    aria-hidden
                    className="size-4 shrink-0 object-contain"
                  />
                  <span className="text-[12px] leading-4 text-teams-text-secondary">
                    Salesforce
                  </span>
                </div>
                <div className="min-w-0">
                  {/*
                    Record-mention chrome renders the compact factset
                    card ({@link RecordMentionOpportunityCard} —
                    header icon + name + Opportunity subtitle + "Open
                    in Salesforce" trigger; 2-column dl grid of
                    Type / Owner / Close Date / Stage / Account /
                    Amount / Next Step; NO footer, NO stage tracker,
                    NO "Show more" / "Update stage" / more-actions
                    row) so the sent bubble reads as a discrete
                    record attachment rather than the historical
                    unfurl chrome with its Legacy `Show more` +
                    `Update stage` footer band.  Matches the
                    reference `Record_Mention_5_Sent` attachment.
                  */}
                  <RecordMentionOpportunityCard
                    opportunity={salesforceOpportunity}
                  />
                </div>
                {body ? (
                  <div className="mt-2">
                    <MessageBodyWithLinks body={body} mine={mine} asLink={bodyAsLink} />
                  </div>
                ) : null}
              </>
            ) : (
              <>
                <MessageBodyWithLinks body={body} mine={mine} asLink={bodyAsLink} />
                {showUnfurlLoading ? (
                  <div
                    className={`mt-3 min-w-0 border-t pt-3 ${mine ? 'border-[#d4d6ea]' : 'border-teams-border-subtle'}`}
                  >
                    <TableauUnfurlLoadingPlaceholder mine={mine} />
                  </div>
                ) : null}
                {showUnfurlCard && unfurl ? (
                  <div
                    className={`mt-3 min-w-0 border-t pt-3 ${mine ? 'border-[#d4d6ea]' : 'border-teams-border-subtle'}`}
                  >
                    <TableauUnfurlCard
                      unfurl={unfurl}
                      embedded
                      previewMetadata={tableauUnfurlMetadata ?? null}
                    />
                  </div>
                ) : null}
                {salesforceLead ? (
                  <div
                    className={`mt-3 min-w-0 border-t pt-3 ${mine ? 'border-[#d4d6ea]' : 'border-teams-border-subtle'}`}
                  >
                    <SalesforceLeadUnfurlCard
                      lead={salesforceLead}
                      embedded={mine}
                      layout={leadCardLayout ?? cardLayout}
                      onOpenDetail={onOpenLeadDetail ? () => onOpenLeadDetail(salesforceLead) : undefined}
                      inlineExpand={cardInlineExpand}
                      stackedFields={cardStackedFields}
                      attributionUpdatedAt={cardSalesforceFooter ? meta : undefined}
                    />
                  </div>
                ) : null}
                {salesforceAccount ? (
                  <div
                    className={`mt-3 min-w-0 border-t pt-3 ${mine ? 'border-[#d4d6ea]' : 'border-teams-border-subtle'}`}
                  >
                    <SalesforceAccountUnfurlCard
                      account={salesforceAccount}
                      embedded={mine}
                      layout={cardLayout}
                      onOpenDetail={
                        onOpenAccountDetail
                          ? () => onOpenAccountDetail(salesforceAccount)
                          : undefined
                      }
                      inlineExpand={cardInlineExpand}
                      stackedFields={cardStackedFields}
                      attributionUpdatedAt={cardSalesforceFooter ? meta : undefined}
                    />
                  </div>
                ) : null}
                {salesforceContact ? (
                  <div
                    className={`mt-3 min-w-0 border-t pt-3 ${mine ? 'border-[#d4d6ea]' : 'border-teams-border-subtle'}`}
                  >
                    <SalesforceContactUnfurlCard
                      contact={salesforceContact}
                      embedded={mine}
                      layout={cardLayout}
                      onOpenDetail={
                        onOpenContactDetail
                          ? () => onOpenContactDetail(salesforceContact)
                          : undefined
                      }
                      inlineExpand={cardInlineExpand}
                      stackedFields={cardStackedFields}
                      attributionUpdatedAt={cardSalesforceFooter ? meta : undefined}
                    />
                  </div>
                ) : null}
                {salesforceOpportunity ? (
                  <div
                    className={`mt-3 min-w-0 border-t pt-3 ${mine ? 'border-[#d4d6ea]' : 'border-teams-border-subtle'}`}
                  >
                    <SalesforceOpportunityUnfurlCard
                      opportunity={salesforceOpportunity}
                      embedded={mine}
                      layout={cardLayout}
                      onOpenDetail={
                        onOpenOpportunityDetail
                          ? () => onOpenOpportunityDetail(salesforceOpportunity)
                          : undefined
                      }
                      inlineExpand={cardInlineExpand}
                      stackedFields={cardStackedFields}
                      attributionUpdatedAt={cardSalesforceFooter ? meta : undefined}
                    />
                  </div>
                ) : null}
                {salesforceAccountPlan ? (
                  <div
                    className={`mt-3 min-w-0 border-t pt-3 ${mine ? 'border-[#d4d6ea]' : 'border-teams-border-subtle'}`}
                  >
                    <SalesforceAccountPlanUnfurlCard
                      plan={salesforceAccountPlan}
                      embedded={mine}
                      layout={accountPlanCardLayout}
                      onOpenDetail={
                        onOpenAccountPlanDetail && salesforceAccountPlan.accountRecord
                          ? () => onOpenAccountPlanDetail(salesforceAccountPlan)
                          : undefined
                      }
                      inlineExpand={cardInlineExpand}
                      attributionUpdatedAt={cardSalesforceFooter ? meta : undefined}
                    />
                  </div>
                ) : null}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Above-the-textarea composer attachment used by the GA + Post-GA
 * "Record Mention" scripted flow (see {@link recordMentionScene}).
 * Renders the picked Salesforce opportunity card inside the
 * composer's bordered shell so the seller can preview the record
 * that'll be attached to their outgoing message before pressing
 * Send.  A small remove-button in the top-right corner lets the
 * seller detach the mention without abandoning the drafted body
 * copy.
 *
 * Chrome kept minimal — the card carries its own bordered chrome,
 * so this wrapper only reserves the vertical space and paints the
 * dismiss affordance.  Matches the reference `Record_Mention_4_
 * Mention_drafted` attachment layout (record card above the
 * textarea; text draft below).
 */
function ComposerMentionAttachment({
  opportunity,
  onRemove,
}: {
  opportunity: SalesforceOpportunityCard
  onRemove: () => void
}) {
  return (
    <div className="relative min-w-0">
      <div className="min-w-0 pr-8">
        {/*
          Composer preview renders the same compact factset card
          used by the sent-message bubble ({@link
          RecordMentionOpportunityCard}) so the seller sees a
          truthful preview of exactly what will land in the
          conversation on Send.  The legacy `SalesforceOpportunity
          UnfurlCard` (which was previously mounted here with
          `layout='factset'`) rendered the Legacy stage-tracker +
          "Show more" / "Update stage" / more-actions footer band
          that reads as chat-attachment noise for a mention preview.
        */}
        <RecordMentionOpportunityCard opportunity={opportunity} />
      </div>
      <button
        type="button"
        onClick={onRemove}
        aria-label="Remove Salesforce mention"
        className="absolute right-0 top-0 grid size-6 place-items-center rounded text-teams-text-secondary hover:bg-teams-surface"
      >
        <svg viewBox="0 0 20 20" className="size-3.5" fill="none" aria-hidden>
          <path
            d="M5 5l10 10M15 5L5 15"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>
  )
}

/**
 * Compact "factset" opportunity card used by the GA + Post-GA
 * "Record Mention" scripted flow — both by the composer
 * attachment preview ({@link ComposerMentionAttachment}) and by
 * the sent-message bubble mention chrome (see the
 * `salesforceRecordMention` branch inside {@link MessageBubble}).
 *
 * Pixel-mirrors the `AgentforceOpportunityRecordDetailCard` read-
 * mode chrome but strips out every interactive affordance
 * (`Edit` footer, inline `<input>` swaps, close-date editor) so
 * the card reads as a static reference attachment.  Layout matches
 * the reference `Record_Mention_5_Sent` attachment:
 *
 *   ┌──────────────────────────────────────────────────────┐
 *   │  [icon]  <opportunity name>                    [ ↗ ] │
 *   │          Opportunity                                 │
 *   ├──────────────────────────────────────────────────────┤
 *   │  Type            Owner                               │
 *   │  <value>         <value>                             │
 *   │  Close Date      Stage                               │
 *   │  <value>         <value>                             │
 *   │  Account         Amount                              │
 *   │  <value>         <value>                             │
 *   │  Next Step                                           │
 *   │  <value>                                             │
 *   └──────────────────────────────────────────────────────┘
 *
 * Cross-variant safe — reused verbatim on `gadesign` and
 * `productdesign` (the two lenses that surface the Record
 * Mention flow); every other lens never mounts this component
 * because the flow's demo-link is gated at the menu level.
 */
function RecordMentionOpportunityCard({
  opportunity,
}: {
  opportunity: SalesforceOpportunityCard
}) {
  const fields: Array<{ label: string; value: string | undefined; wide?: boolean }> = [
    { label: 'Type', value: opportunity.type },
    { label: 'Owner', value: opportunity.owner },
    { label: 'Close Date', value: opportunity.closeDate },
    { label: 'Stage', value: opportunity.stage },
    { label: 'Account', value: opportunity.account },
    { label: 'Amount', value: opportunity.amount },
    { label: 'Next Step', value: opportunity.nextStep, wide: true },
  ]
  return (
    <article
      className="relative w-full max-w-[640px] overflow-hidden rounded-[8px] border border-[#d1d1d1] bg-white text-teams-text-primary shadow-[0_2px_4px_rgba(0,0,0,0.04),0_0_2px_rgba(0,0,0,0.06)]"
      aria-label={`${opportunity.name} Opportunity record card`}
    >
      <header className="flex items-start gap-3 px-5 pt-5 pb-4">
        <img
          src={opportunityIconUrl}
          alt=""
          aria-hidden
          draggable={false}
          className="size-9 shrink-0 select-none"
        />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[16px] font-semibold leading-[22px] text-[#242424]">
            {opportunity.name}
          </h3>
          <p className="truncate text-[13px] leading-[18px] text-[#616161]">
            Opportunity
          </p>
        </div>
        {opportunity.url ? (
          <a
            href={opportunity.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${opportunity.name} in Salesforce`}
            className="grid size-7 shrink-0 place-items-center rounded text-teams-text-secondary transition-colors hover:bg-black/[0.05] hover:text-teams-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
          >
            <svg viewBox="0 0 16 16" className="size-4" fill="none" aria-hidden>
              <path
                d="M6.5 3.5H4a1 1 0 0 0-1 1V12a1 1 0 0 0 1 1h7.5a1 1 0 0 0 1-1V9.5"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <path
                d="M9 3.5h3.5V7"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="m8 8 4.5-4.5"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>
          </a>
        ) : null}
      </header>
      <div className="border-t border-[#e0e0e0] px-5 py-5">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-5 text-[13px] leading-[18px]">
          {fields.map((f) => (
            <div
              key={f.label}
              className={`min-w-0 ${f.wide ? 'col-span-2' : ''}`}
            >
              <dt className="text-[12px] font-semibold leading-[16px] text-[#616161]">
                {f.label}
              </dt>
              <dd className="mt-1 truncate text-[13px] leading-[18px] text-[#242424]">
                {f.value && f.value.length > 0 ? f.value : '—'}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </article>
  )
}
