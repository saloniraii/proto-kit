import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  FluentProvider,
  teamsDarkTheme,
  teamsLightTheme,
} from '@fluentui/react-components'
import type { ShellNavId } from './nav'
import type { ChatMessage } from './chatTypes'
import type { ChatThreadId } from './chatThreads'
import {
  CASSIDY_MODAL_CHAT_ID,
  CHRISTY_RECORDS_V1_CHAT_ID,
  CHRISTY_RECORDS_V2_CHAT_ID,
  CHRISTY_TIMELAPSE_STEP_LABELS,
  OMEGA_CHANNEL_ID,
  buildChristyFairTimelapseMessages,
  getVisibleChatList,
} from './chatThreads'
import type { AgentforceAutoFlow } from './AgentforceStage'
import { AppRail } from './AppRail'
import type { CopilotAutoFlow } from './CopilotStage'
/*
 * `CoverPageModal` import was removed Jun 19 — the React cover
 * is no longer rendered (variants land straight on the
 * Agentforce surface).  Restore from git history if a future
 * surface ever wants to remount the in-app cover.
 */
import { MainStage } from './MainStage'
import { SalesforceAccountLinkModal } from './SalesforceAccountLinkModal'
import {
  createDemoSalesforceMvpAlertNotification,
  createOpportunityCloseAlertNotification,
  createSalesforceLoginCompleteNotification,
  createDemoActivityFeedSeed,
  createSalesforceLoginPromptNotification,
  unreadCountForSurface,
  type AppNotification,
} from './notificationPrototype'
import { PrimaryRail, type ChatPrimaryFilter } from './PrimaryRail'
import type { SalesforceTabId } from './SalesforceAppStage'
import { SalesforceLoginModal } from './SalesforceLoginModal'
import type { ExternalPinnedSalesObject } from './SalesforceSalesStage'
import {
  SAMPLE_OPPORTUNITIES,
  type SalesListLead,
} from './salesforceSalesData'
import { TitleBar } from './TitleBar'

/**
 * Per-chat max step for the Cassidy "time lapse" demo.
 *
 * v1 stops after step 3 (deal closed → record conversion). v2 / v4
 * archived and the live "current" chat both play a 4th step on the
 * same day as the closing news, in which the logged-in user
 * congratulates Cassidy and team for winning the deal and reacts to
 * her Account Plan. The current chat additionally renders the new
 * Salesforce attribution footer on each adaptive card produced by
 * the playback.
 */
/**
 * Body string for the follow-up Copilot bubble that lands when
 * the user closes the {@link SalesforceAccountLinkModal} success
 * step (End User Setup Option B).  Pushed into the
 * {@link CopilotStage} transcript via the
 * `pendingCopilotFollowupNotice` plumbing.  Kept at module scope
 * (rather than inline at the callsite) so the copy is greppable
 * for design reviews and easy to localize later.
 */
const ACCOUNT_LINK_COMPLETE_NOTICE =
  'Your Salesforce and Microsoft accounts are linked and good to go!  You can ask me anything about your Salesforce pipeline now.'

const CHRISTY_TIMELAPSE_MAX_STEP_BY_CHAT: Record<string, number> = {
  [CHRISTY_RECORDS_V1_CHAT_ID]: 3,
  [CHRISTY_RECORDS_V2_CHAT_ID]: 4,
  [CASSIDY_MODAL_CHAT_ID]: 4,
}

function maxStepForChat(chatId: string): number {
  return CHRISTY_TIMELAPSE_MAX_STEP_BY_CHAT[chatId] ?? 3
}

type ChristyTimelapseStep = 0 | 1 | 2 | 3 | 4

/**
 * Chats that expose the Time Lapse button. v1 (3 steps) and v4
 * archived (4 steps) keep their step counters independently, and
 * the "current" chat (`CASSIDY_MODAL_CHAT_ID`) plays the same
 * 4-step v4-style arc as a live demo of the latest card chrome
 * (split adaptive unfurls + Salesforce attribution footer).
 */
const CHRISTY_TIMELAPSE_CHAT_IDS = new Set<string>([
  CHRISTY_RECORDS_V1_CHAT_ID,
  CHRISTY_RECORDS_V2_CHAT_ID,
  CASSIDY_MODAL_CHAT_ID,
])

/*
 * The one-shot `msteams-landing-route` sessionStorage flag (written
 * by the `CoverPageModal` variant buttons) and the
 * `consumeLandingRoute()` helper that drained it on boot were
 * retired on Jun 19 alongside the React cover modal.  Every
 * variant URL (`/accenture/`, `/demo/`, `/productdesign/`) now
 * lands the user directly on GA → Salesforce → Lists (the
 * default landing surface) — no cover modal interception, no
 * flag to read.
 * The base URL's static-HTML hub (`scripts/write-landing-page.mjs`)
 * is the canonical variant picker; variant deep-links are direct
 * entry points into the proto for external shares.
 */


export function TeamsChrome() {
  /*
   * Prototype landing surface.
   *
   *  - Accenture variant: land on the Copilot rail tab.  The
   *    seller arrives to a "morning open" canvas with notification
   *    badges already lit on Activity (1), Chat (1) and
   *    Salesforce (2) — they choose which thread to engage with
   *    first rather than being dropped into a single scene.
   *    Nav id is `'teams'` (not `'copilot'`) on purpose: the
   *    AppRail's "Copilot" row is registered under `id: 'teams'`
   *    (see `nav.ts`) so a `'copilot'` default would render the
   *    Copilot stage without lighting the rail button.
   *  - All other variants: keep the historical Salesforce-app
   *    landing on the Agentforce sub-tab so the orchestration-
   *    agent empty state is the first thing reviewers see.
   */
  const [nav, setNav] = useState<ShellNavId>('salesforce')
  // Land on the Omega - Salesforce Account channel by default
  // because the Chat surface defaults to the Channels filter pill
  // (see `PrimaryRail`) — Omega is the top row in that list. Users
  // who switch to the Chats filter and pick a thread still get the
  // expected thread routing because clicking a chat row replaces
  // `activeChatId`.
  const [activeChatId, setActiveChatId] = useState<string>(OMEGA_CHANNEL_ID)
  /**
   * Active filter pill on the Chat surface — `'channels'` (default,
   * shows Omega and other Teams channels) or `'chats'` (1:1 / group
   * conversations like Cassidy Alvarez). Lifted out of `PrimaryRail`
   * so the Demo Links handlers can snap to `'chats'` before routing
   * to the Cassidy chat (Time Lapse) or an archived exploration —
   * otherwise the user would land on the Chat surface but only see
   * the Channels list, with no visible Cassidy row.
   */
  /*
   * Default landing state is `'all'` (Jun 25) so the Chat rail
   * lands with the unified "All" view active — matches the Teams
   * Chat rail's `All` default and the parallel Activity-rail
   * strip that also leads with `All`.  Demo Links handlers below
   * still snap the rail to `'chats'` or `'channels'` when they
   * need to focus the seller on a specific row.
   */
  const [chatPrimaryFilter, setChatPrimaryFilter] =
    useState<ChatPrimaryFilter>('all')
  /**
   * Sub-view for the Chat surface. `'thread'` is the regular
   * conversation pane; `'all-teams'` is the "Your teams and channels"
   * admin view rendered when the user clicks "See all your Teams" at
   * the bottom of the Channels filter in the chat primary rail.
   *
   * The view auto-resets to `'thread'` whenever the active chat
   * changes or the user navigates away from the chat surface.
   */
  const [chatStageView, setChatStageView] = useState<'thread' | 'all-teams'>('thread')

  /**
   * Agentforce → Omega channel hand-off flow. State machine:
   *
   *   `idle` (default)
   *   `pending` — user has 👍-reacted to the agent's "Top 5 Leads"
   *               message. Activity + Chat rails get a (1) badge.
   *               The next click on the Chat rail icon detours to
   *               the Omega - Salesforce Account channel.
   *   `consumed` — user has visited the Omega channel; badges cleared.
   */
  const [agentforceFlow, setAgentforceFlow] = useState<'idle' | 'pending' | 'consumed'>('idle')

  /*
   * Initial notifications — pre-seed the Salesforce welcome
   * thread to the "pre-login User Setup" state so the cover
   * page's first dismissal lands the user on a Salesforce app →
   * Chat tab that reads as a fresh "Welcome to Salesforce —
   * log in to continue" moment.  Only the `loginPrompt` bubble
   * is seeded; the `loginComplete` "You're all set!" follow-up
   * is appended later by `completeSalesforceLogin()` after the
   * SalesforceLoginModal flow finishes (so the demoer can
   * actually walk through the login interaction without the
   * resolved state already sitting on screen).  The `install`
   * welcome stays out of the seed because that one is admin-
   * only and only fires from the Admin Setup • In Teams flow.
   *
   * The seeded bubble arrives with its factory's default read
   * state (`read.salesforce: false`) so both the AppRail
   * Salesforce badge and the in-stage Chat-tab badge come up
   * showing `1` — signaling "you have one pending setup
   * action".  Welcome bubbles are excluded from the auto-
   * mark-read-on-nav effect (see `markAllReadForSurface`
   * below), so the badges persist as the user lands on the
   * app and only drain once the `loginPrompt` CTA ("Log in
   * to Salesforce") is clicked.
   */
  /*
   * Boot seed for the Notifications store.
   *
   * Shared across every variant (Jun 24 Activity-feed rework,
   * Phase 2 cascade):
   *   - the Salesforce app's `loginPrompt` alert — scoped to
   *     `surfaces: ['salesforce']`, so it never lands in the
   *     Activity rail and only drives the Salesforce-app
   *     `Notifications` tab chip; and
   *   - the decorative `createDemoActivityFeedSeed()` roster —
   *     12 Activity-bell-only alerts (Salesforce / Teams-native
   *     app / channel-chat) so the Activity rail reads as a
   *     believable inbox out of the box and picks up the
   *     scroll + per-message-reader chrome.
   *
   * The fakes lifecycle through the existing mark-read /
   * scroll-into-view / per-message-reader paths without any
   * per-variant branching — every surface that consumes
   * `notifications` already respects the `surfaces` / `kind`
   * discriminators.
   */
  const [notifications, setNotifications] = useState<AppNotification[]>(() => [
    createSalesforceLoginPromptNotification(),
    ...createDemoActivityFeedSeed(),
  ])
  const [selectedNotificationId, setSelectedNotificationId] = useState<string | null>(null)
  /*
   * Default Salesforce sub-tab is `sales` (the Lists tab) so every
   * variant deep-link (`/accenture/`, `/demo/`, `/productdesign/`)
   * lands the user directly on the Lists landing surface — the
   * "Julie Sweet's Sweet Day" walkthrough opens here so the
   * audience reads the seller's pipeline before pivoting into
   * Agentforce.  Other Demo Links flows route to `chat` /
   * `agentforce` / `notifications` explicitly via
   * `setSalesforceTab(...)` so the Lists default doesn't pin
   * them once they pick a different flow.  Pairs with
   * `releaseTab='ga'` below — without that, the MVP auto-route
   * guard inside `SalesforceAppStage` bounces the tab back to
   * `'chat'` on mount.
   */
  const [salesforceTab, setSalesforceTab] = useState<SalesforceTabId>('sales')
  /*
   * Active end-user persona — drives the TitleBar account avatar
   * (initials + accessible label) so the chrome reads as the
   * correct persona for whichever demo flow is in play.
   *
   *   'geeta' (default)       → seller persona (GJ initials,
   *                              Figma avatar photo).  Used for
   *                              the post-login default landing
   *                              and every Runtime E2E flow.
   *   'erik'                  → admin persona (ES initials, no
   *                              photo — initials-only).  Set by
   *                              the Admin Setup • In Teams demo
   *                              link so the admin flow's chrome
   *                              shows Erik throughout.
   */
  const [currentUser, setCurrentUser] = useState<'geeta' | 'erik'>('geeta')
  /**
   * When set, the Agentforce stage auto-fires the named demo flow on
   * its next mount/render. Used by the Demo Links → "Agentforce •
   * Opportunities" item to simulate the user typing "Pull all of my
   * open opportunities" and pressing Enter.
   */
  const [pendingAgentforceAutoFlow, setPendingAgentforceAutoFlow] =
    useState<AgentforceAutoFlow | null>(null)
  /**
   * Bump-counter passed as a React `key` to {@link AgentforceStage}.
   * Incrementing it force-remounts the stage so its internal
   * transcript / draft / demoStep state resets to the empty hero
   * page (the canonical "Let's get started" landing) — every Demo
   * Links → Agentforce entry uses it so the user always returns to
   * a fresh conversation regardless of where they were beforehand
   * or which Agentforce flow they last ran.
   */
  const [agentforceResetKey, setAgentforceResetKey] = useState(0)
  /**
   * When set, the Copilot stage auto-fires the named demo flow on
   * its next mount/render.  Used by Demo Links → "Copilot Chat"
   * (MVP) to simulate the user typing "Show me my top 5 Leads"
   * into the composer.  Cleared by `onCopilotAutoFlowConsumed`
   * once the stage starts the typewriter.
   */
  const [pendingCopilotAutoFlow, setPendingCopilotAutoFlow] =
    useState<CopilotAutoFlow | null>(null)
  /**
   * Bump-counter passed as a React `key` to {@link CopilotStage} —
   * twin of {@link agentforceResetKey}.  Every Demo Links → Copilot
   * Chat activation increments this so the stage remounts and
   * returns to the empty "Welcome, how can I help?" hero,
   * regardless of any prior in-flight conversation or partial
   * status patches accumulated from a previous run.
   */
  const [copilotResetKey] = useState(0)
  /**
   * Bump-counter passed as a React `key` to {@link OmegaChannelStage}
   * (the renamed `NW Sales Team` channel) — twin of
   * {@link copilotResetKey}.  Every Demo Links → "Agentforce Chat •
   * In Channel" activation increments this so the channel stage
   * remounts: the appended-messages array clears, the scripted
   * `demoStep` machine snaps back to `before-pull-opportunities`,
   * and the played-script latches reset.  Without this, re-clicking
   * the menu item while already on the channel would land the user
   * on whatever in-flight transcript they left behind.
   */
  const [omegaChannelResetKey, setOmegaChannelResetKey] = useState(0)
  /**
   * GA + Post-GA `Record Mention` Demo Link reset signal.  Bumped
   * every time the seller picks the `Chats → Record Mention` row
   * in the top-right droplist.  Forwarded to {@link MainStage}
   * (and from there to {@link ChatMainStage}) so a `useEffect`
   * keyed on this signal consumes the one-shot
   * {@link recordMentionScene} arm + overrides the Beth Davies
   * thread + wires the composer's `+` icon to the app-picker
   * overlay.  Bump-only counter (no accessors) — the consumer
   * clears the scene singleton itself.
   */
  const [recordMentionResetKey] = useState(0)
  /**
   * Composer-bar hover watch for the bottom-right "Time Lapse •
   * Nd later" pill.  Pill is hidden by default (Jul 12 late-late-
   * evening bump so it stops competing with the DM for the
   * seller's attention when the walkthrough isn't the focus of
   * the moment) and only revealed while:
   *   - the seller's cursor is inside the chat composer container
   *     ({@link ChatMainStage} fires `onComposerHoverChange` on
   *     enter/leave), OR
   *   - the seller's cursor is directly on the pill (the pill
   *     wrapper below re-reports its own hover state so a
   *     diagonal sweep from composer → pill doesn't flicker the
   *     affordance out mid-click).
   *
   * OR'd inside the render so either half of the trigger keeps
   * the pill visible.  `isOnChristyChat` still gates whether the
   * pill *mounts at all* — hover state is only meaningful on
   * Christy time-lapse chats.
   */
  const [composerHovered, setComposerHovered] = useState(false)
  const [timelapsePillHovered, setTimelapsePillHovered] = useState(false)
  /**
   * MVP "Agentforce Chat • In Salesforce App" Demo Links state.
   *
   * `salesforceAppAgentforceArmed` flips the Salesforce app →
   * Chat tab body from the welcome-bubble feed to the
   * {@link SalesforceAppAgentforceChatPanel} (Teams composer +
   * the same two-turn @agentforce workflow the NW Sales Team
   * channel runs).  Stays armed for the rest of the session so
   * the user can navigate away and come back without losing the
   * panel — only Demo Links → "Agentforce Chat • In Salesforce
   * App" arms (or re-arms) it.
   *
   * `salesforceAppAgentforceResetKey` is bumped alongside each
   * activation, threaded down as the panel's React `key` so
   * re-clicking the menu item always returns the panel to an
   * empty transcript regardless of where in the scripted flow
   * the previous run was abandoned.
   */
  const [salesforceAppAgentforceArmed, setSalesforceAppAgentforceArmed] =
    useState(false)
  // Reset key is no longer bumped now that the MVP-only arming path
  // is gone (the panel stays remount-stable); the value is still
  // threaded to MainStage as the panel's React `key`.
  const [salesforceAppAgentforceResetKey] = useState(0)
  const [chatAppendByThread, setChatAppendByThread] = useState<Record<string, ChatMessage[]>>({})
  const [simulateLoading, setSimulateLoading] = useState(false)
  const [deliveryStampAt, setDeliveryStampAt] = useState<number | null>(null)
  const deliveryTimerRef = useRef<number | null>(null)

  /**
   * Cumulative batch of "newly added" Leads injected at the top of the
   * Salesforce → Sales tab listview. Each click of "Simulate alert →
   * Sales" appends another batch of 5 freshly stamped Leads. Lives at
   * this level so the data persists across nav / tab changes.
   */
  const [extraSalesLeads, setExtraSalesLeads] = useState<SalesListLead[]>([])
  const [salesAlertVisible, setSalesAlertVisible] = useState(false)
  const [salesAlertAddedAt, setSalesAlertAddedAt] = useState<string | null>(null)
  const [pinnedSalesObject, setPinnedSalesObject] =
    useState<ExternalPinnedSalesObject | null>(null)
  /**
   * Chat-rail badge bump tied to the GA "Alerts • Sales Simulation"
   * Demo Link. The simulated Sales alert already surfaces Activity
   * and Salesforce via its `salesLeads` notification; adding this
   * synthetic chat-rail bump lets the menu-driven flow reproduce
   * the full three-badge end state that the manual "Agentforce •
   * Top 5 Leads → Send" workflow lights up. Clears the next time
   * the user opens the Chat rail (mirrors the activity/salesforce
   * read-on-visit semantics) and on `resetDemoState`.
   */
  const [salesSimChatBadgeActive, setSalesSimChatBadgeActive] = useState(false)

  /**
   * Per-chat timelapse progression. 0 = idle, 1 = "2 days later" played,
   * 2 = "Meeting day" played, 3 = "4 days later" played, 4 = "Later
   * that day · Cheers from the team" played. Every chat that exposes
   * the Time Lapse button (v1, v4 archived, and the live "current"
   * chat) tracks its own counter so the button can be played
   * independently in each conversation.
   */
  const [christyTimelapseStepByChat, setChristyTimelapseStepByChat] = useState<
    Record<string, ChristyTimelapseStep>
  >({})

  /**
   * Per-chat scroll anchor. When set to a message id, the chat view will
   * scroll that element to the top of the visible area (instead of doing
   * the default scroll-to-bottom). Used to land on the "4 days later"
   * marker when the user advances to the deal-closed step so they read
   * the celebration → message → unfurls in order.
   */
  const [pendingScrollMarkerByChat, setPendingScrollMarkerByChat] = useState<
    Record<string, string | null>
  >({})

  /**
   * Demo Links "intents" — both null/false by default; toggled when
   * the user picks an entry from the top-right Demo Links menu and
   * cleared automatically by {@link useEffect} below whenever the
   * route no longer matches their target chat.
   *
   *   `revealedArchivedChat` — id of the one archived Cassidy chat
   *     (v1 / v2 / v3 / v4) currently pinned at the bottom of the
   *     {@link PrimaryRail} list via {@link getVisibleChatList}.
   *     `null` keeps the rail clean (default state).
   *   `timelapseDemoArmed` — gates the bottom-right Time Lapse
   *     button. The button only shows when this is true AND the
   *     active chat has time-lapse content wired
   *     ({@link CHRISTY_TIMELAPSE_CHAT_IDS}).
   *
   * Activations originate from {@link activateTimelapseDemo} and
   * {@link revealArchivedDemo} (both of which call
   * {@link resetDemoState} first to start the playback clean).
   */
  const [revealedArchivedChat, setRevealedArchivedChat] = useState<ChatThreadId | null>(null)
  const [timelapseDemoArmed, setTimelapseDemoArmed] = useState(false)

  /**
   * Notification "flash" — toggled on for ~500ms while Demo Links →
   * Simulate Alerts (Sales / Tableau) wipes the prior demo state
   * before firing the new alert. Drives the centered "Refreshing
   * notifications…" toast rendered at the bottom of {@link TeamsChrome}
   * so the user sees an explicit beat of motion between "click" and
   * the next "Delivering alert…" skeleton.
   */
  const [notificationFlash] = useState(false)
  /*
   * Cover-page overlay was retired Jun 19 — every variant URL
   * (`/accenture/`, `/demo/`, `/productdesign/`) now lands the
   * user directly on the Lists landing surface (see the
   * `salesforceTab='sales'` + `releaseTab='ga'` defaults
   * above).  The canonical cover lives at the *base* URL
   * (`scripts/write-landing-page.mjs`), which is a static-HTML
   * hub presenting the three variant buttons.  `setCoverPageOpen`
   * stays as a no-op stub so the `setCoverPageOpen(false)` call
   * inside `resetDemoState()` keeps compiling without flipping
   * any visible state.
   */
  const setCoverPageOpen = (_open: boolean) => {}
  const flashTimerRef = useRef<number | null>(null)

  /*
   * "User Setup • In Teams" entry point — also reached from the
   * install welcome bubble's "Proceed to User Setup" CTA so the
   * admin → seller hand-off plays out as a single click without
   * the demoer reaching for Demo Links again.  Both call sites
   * share the same body so the routing / persona / notification-
   * stream effects stay in lock-step.
   *
   * Drops the user on the Salesforce app's Chat tab with a single
   * `loginPrompt` welcome bubble waiting (one unread on the
   * Salesforce AppRail badge).  Clicking "Log in to Salesforce"
   * opens the SalesforceLoginModal pre-filled with
   * `geeta.joshi@acme.com`; completion appends the
   * `loginComplete` "You're all set!" bubble so the thread reads
   * as a full onboarding moment.  Persona is always Geeta — this
   * is the seller's flow.
   */
  function startUserSetupInTeams() {
    resetDemoState()
    setNav('salesforce')
    setSalesforceTab('chat')
    setNotifications((prev) => {
      /* Strip any prior welcome bubbles so the User Setup flow
         starts from a clean Salesforce Chat tab with only the
         loginPrompt visible — replays of the demo then play out
         the login → loginComplete sequence without piling onto
         residue from a prior run (e.g. the post-install welcome
         bubble that the admin flow leaves behind). */
      const filtered = prev.filter((n) => n.kind !== 'salesforceWelcome')
      return [...filtered, createSalesforceLoginPromptNotification()]
    })
  }

  /*
   * Visibility state for the {@link SalesforceAccountLinkModal}
   * Connect → Success choreography.  Opened by the Copilot
   * stage when the user sends `Help me log into Salesforce`
   * (see `onCopilotAccountLinkRequested` wiring in MainStage).
   */
  const [accountLinkModalOpen, setAccountLinkModalOpen] = useState(false)

  /*
   * Drives the {@link CopilotStage}'s `showAgentsSidebar` prop —
   * `true` only when the Option B flow is active so the bare-
   * hero Copilot demos stay visually minimal.
   */
  const [copilotShowAgentsSidebar] = useState(false)

  /*
   * Consume-once follow-up bubble the {@link CopilotStage} should
   * append on the next render — set by the
   * {@link SalesforceAccountLinkModal}'s `onSuccessCompleted`
   * hook to land an Agentforce confirmation in the transcript
   * the moment the user closes the success step ("Your
   * Salesforce and Microsoft accounts are linked and good to
   * go!").  Cleared by the stage via the
   * `onCopilotFollowupNoticeConsumed` callback once the
   * bubble lands so the same notice doesn't re-fire on
   * subsequent renders.
   */
  const [pendingCopilotFollowupNotice, setPendingCopilotFollowupNotice] = useState<
    string | null
  >(null)

  /*
   * Salesforce Login modal — opened by the welcome-chat
   * `loginPrompt` bubble's "Log in to Salesforce" CTA.  When the
   * modal completes its 3-click choreography (open → fill →
   * loading → done) the host appends the `loginComplete` bubble
   * to the welcome thread, which advances the Salesforce setup
   * progression to its final step.
   */
  const [salesforceLoginOpen, setSalesforceLoginOpen] = useState(false)

  /*
   * Release mode is pinned to GA — the single-variant shell only
   * ships the GA scope.  Forwarded to {@link MainStage} (and on to
   * `SalesforceAppStage`, which still branches its MVP tab strip on
   * `releaseMode === 'mvp'`).
   */
  const releaseMode = 'ga' as const

  /**
   * "Salesforce app installed?" toggle.  Defaults `true` so every
   * regular surface in the prototype (Demo Links → records, Sales
   * tab, Agentforce) works without an extra install gesture — the
   * prototype's persona is a seller whose admin has long since
   * configured Salesforce for Teams.
   *
   * The Admin Setup → Teams demo flow flips this to `false` to
   * mimic the moment *before* the IT admin has installed the
   * Salesforce app in the tenant; the Salesforce icon disappears
   * from the AppRail, and clicking Add → success in the install
   * modal flips it back to `true` so the icon re-materialises in
   * lock-step with the user finishing the install.
   */
  const [salesforceAppInstalled, setSalesforceAppInstalled] = useState(true)

  /**
   * MS Teams Fluent 2 dark mode toggle.
   *
   * Sticky user preference, driven by the Theme tab strip at the
   * top of the Demo Links popover (Light mode (default) / Dark
   * mode segmented control).  Persists across Demo Links picks
   * — {@link resetDemoState} intentionally does NOT reset
   * `darkMode` so the demoer can toggle between any flow in
   * either theme without re-clicking the Theme pill each time.
   *
   * The state drives two things in lock-step:
   *   1. A `data-theme="dark"` attribute on the chrome root, which
   *      activates the `[data-theme="dark"]` CSS-variable
   *      overrides in `index.css` (canvas / surface / text /
   *      border tokens all flip to the Teams dark palette).
   *   2. A nested `<FluentProvider theme={teamsDarkTheme}>` that
   *      wraps the chrome so Fluent v9 components (Menu, Tooltip,
   *      Tab, Input, Button, …) inherit the canonical Teams dark
   *      design tokens for their internal styling.
   *
   * Earlier revisions of this state were a per-flow override —
   * flipped by `(dark mode)` sibling rows under MVP → RUNTIME
   * E2E FLOWS, reset by every other handler.  Both behaviours
   * have been retired in favour of the single global toggle.
   */
  const [darkMode] = useState(false)

  const consumeScrollMarker = useCallback((chatId: string) => {
    setPendingScrollMarkerByChat((prev) => {
      if (!prev[chatId]) return prev
      const next = { ...prev }
      next[chatId] = null
      return next
    })
  }, [])

  const markNotificationRead = useCallback((id: string, surface: 'activity' | 'salesforce') => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: { ...n.read, [surface]: true } } : n)),
    )
  }, [])

  const activityNotificationList = useMemo(
    () =>
      notifications
        .filter((x) => x.surfaces.includes('activity'))
        .sort((a, b) => a.createdAt - b.createdAt),
    [notifications],
  )

  const effectiveSelectedNotificationId = useMemo(() => {
    if (nav !== 'activity') {
      return null
    }
    if (activityNotificationList.length === 0) {
      return null
    }
    if (selectedNotificationId && activityNotificationList.some((x) => x.id === selectedNotificationId)) {
      return selectedNotificationId
    }
    return activityNotificationList[activityNotificationList.length - 1].id
  }, [nav, activityNotificationList, selectedNotificationId])

  /**
   * Drops the Accenture-only "Opportunity closing this week"
   * Activity-bell alert that anchors Scene 1 of "Julie Sweet's
   * Sweet Day".  Sync push (no `simulateLoading` skeleton) so
   * the card materialises the instant the walkthrough enters
   * the scene — same posture as the MVP Salesforce alert.
   * Sources the featured opp from the `SAMPLE_OPPORTUNITIES`
   * fixture's Acme Q4 Expansion row (`O-70001`) because that's
   * the same record powering the `closing-this-week` listview
   * scope; both surfaces stay in sync via the
   * `CLOSING_THIS_WEEK_OPP_IDS` set.
   */
  function pushOpportunityCloseAlertNotification() {
    /*
     * Single Activity-bell close-date alert on Scene 1 entry —
     * the canonical Acme Q4 Expansion deal that anchors the
     * walkthrough's "deal closing this week" framing.  The
     * record itself is sourced from `SAMPLE_OPPORTUNITIES` so
     * the alert's embedded record summary stays in sync with
     * whichever fixture row the `CLOSING_THIS_WEEK_OPP_IDS`
     * listview scope surfaces.  Activity AppRail badge lights
     * at `1` on landing — single high-priority alert, not a
     * stack.
     *
     * Idempotency guard: the Accenture mount effect calls this
     * function from React StrictMode (which double-invokes
     * effects in dev) — without the guard the seller would land
     * to two stacked alert cards on dev builds.  Skip the push
     * when an `opportunityCloseAlert` is already in the feed for
     * the same opportunity id so the call stays a no-op on
     * re-invocation.
     */
    const acmeQ4 = SAMPLE_OPPORTUNITIES.find((o) => o.id === 'O-70001')
    if (!acmeQ4) return
    setNotifications((prev) => {
      if (
        prev.some(
          (n) =>
            n.kind === 'opportunityCloseAlert' && n.opportunity.id === acmeQ4.panel.id,
        )
      ) {
        return prev
      }
      const n = createOpportunityCloseAlertNotification(acmeQ4.panel)
      setSelectedNotificationId(n.id)
      return [...prev, n]
    })
  }

  /*
   * Salesforce Login modal `onComplete` — fires when the 2nd
   * "Log In" click finishes loading.
   *
   * Routing depends on which setup flow opened the modal:
   *
   *   - End User Setup in Teams (MVP + GA) — the loginPrompt
   *     bubble was seeded by `startUserSetupInTeams`; APPEND
   *     the loginComplete "You're all set!" bubble underneath
   *     so the welcome thread reads as a completed onboarding
   *     conversation (loginPrompt stays put, but its "Log in
   *     to Salesforce" CTA is auto-disabled by
   *     `SalesforceAppStage` once a sibling loginComplete is
   *     present — so the user can't replay the modal).
   *     Idempotent: if a loginComplete is already in the
   *     stream, no-op (re-entrancy guard).
   *   - Admin Setup — no loginPrompt seeded; keep the existing
   *     clean dismissal behavior (the Chat tab's install copy
   *     stays put, no swap, no hand-off bubble).
   *
   * Gating on the presence of the loginPrompt notification lets
   * a single completion handler cover both paths without the
   * modal needing to know which flow opened it.
   */
  function completeSalesforceLogin() {
    setSalesforceLoginOpen(false)
    setNotifications((prev) => {
      const hasLoginPrompt = prev.some(
        (n) => n.kind === 'salesforceWelcome' && n.welcomeKind === 'loginPrompt',
      )
      const hasLoginComplete = prev.some(
        (n) => n.kind === 'salesforceWelcome' && n.welcomeKind === 'loginComplete',
      )
      if (!hasLoginPrompt || hasLoginComplete) return prev
      return [...prev, createSalesforceLoginCompleteNotification()]
    })
  }

  function dismissSalesAlert() {
    setSalesAlertVisible(false)
  }

  function consumePinnedSalesObject() {
    if (pinnedSalesObject !== null) setPinnedSalesObject(null)
  }

  /**
   * Wipe every transient piece of demo state so a Demo Links
   * activation lands on a clean slate. Used by both
   * {@link activateTimelapseDemo} and {@link revealArchivedDemo}
   * plus every inline navigation handler — the user-visible
   * promise is "click the link → playback restarts from step 0
   * and any prior simulate-alert noise is gone".
   *
   * Also dismisses the welcome `CoverPageModal` if it's still up
   * so a Demo Links pick taken while the user is on the cover
   * page still pivots them all the way to the picked destination
   * — they don't get stranded behind the cover.
   *
   * The pending timer for an in-flight simulate alert is also
   * cancelled so a delayed bot bubble can't land mid-playback and
   * stale the freshly-cleared chat.
   */
  function resetDemoState() {
    if (deliveryTimerRef.current !== null) {
      window.clearTimeout(deliveryTimerRef.current)
      deliveryTimerRef.current = null
    }
    setSimulateLoading(false)
    setDeliveryStampAt(null)
    /*
     * Reseed the notifications store with a fresh 12-row
     * decorative fakeActivity feed on every reset (Jul 8 12:24
     * AM PST — was `setNotifications([])`).  Every Demo Links
     * flow that funnels through `resetDemoState()` now hands
     * the seller a populated Activity rail as soon as it lands,
     * regardless of where the flow navigates to (Chat, Activity,
     * Salesforce, Copilot, …) or how long the seller dwells on
     * the destination surface before clicking Activity.  The
     * render-time nav→activity guard below (row 44) still
     * runs as a defensive backup — since the guard's
     * `hasFakes` dedupe check reads `true` after this reset,
     * it becomes a no-op on the fakes side and only handles
     * the Acme Q4 push on bundles that opt into it.  Downstream
     * Demo Links handlers that push their own alerts (MVP
     * alert, Acme Q4, tableau, sales, welcome bubbles) still
     * work as before — those pushes use
     * `setNotifications((prev) => [...prev, seeded])` so the
     * fakes stay in the roster alongside the featured alert.
     * See VARIANT_DIVERGENCES.md row 44 for the cross-variant
     * rich-feed guarantee this cements.
     */
    setNotifications(createDemoActivityFeedSeed())
    setSelectedNotificationId(null)
    setChatAppendByThread({})
    setExtraSalesLeads([])
    setSalesAlertVisible(false)
    setSalesAlertAddedAt(null)
    setPinnedSalesObject(null)
    setSalesSimChatBadgeActive(false)
    setChristyTimelapseStepByChat({})
    setPendingScrollMarkerByChat({})
    setPendingAgentforceAutoFlow(null)
    setPendingCopilotAutoFlow(null)
    /*
     * Drop the Agentforce → Omega channel hand-off marker so the
     * NW Sales Team channel renders the plain 4-message MVP seed
     * by default after any Demo Links pick.  Without this, every
     * subsequent landing on the channel would inherit the GA
     * 8-message seed (with the closing Agentforce Omega card)
     * because `agentforceFlow` would stay stuck at `'consumed'`
     * from a prior GA Top 5 Leads run.
     */
    setAgentforceFlow('idle')
    /*
     * Disarm the Salesforce app → Chat tab Agentforce panel so a
     * non-related Demo Links pick (e.g. Simulate Alerts) doesn't
     * accidentally inherit the prior MVP "Agentforce Chat • In
     * Salesforce App" surface.  The Agentforce-Chat handler
     * itself re-arms the flag + bumps the reset key after this
     * runs.
     */
    setSalesforceAppAgentforceArmed(false)
    /* Dismiss the welcome cover page so the picked Demo Links
     * flow lands on the Teams chrome rather than behind a still-
     * open cover-page surface. */
    setCoverPageOpen(false)
    /* Default persona is Geeta (seller).  Admin Setup • In Teams
     * explicitly re-flips this to 'erik' after the reset so the
     * admin flow keeps the ES avatar; every other flow inherits
     * the seller default. */
    setCurrentUser('geeta')
    /*
     * Restore the Salesforce app on the AppRail.  Every Runtime
     * E2E Flow (Agentforce, Time Lapse, Simulate Alerts, MVP
     * Salesforce Notifications, ...) needs the Salesforce icon
     * present in the left nav — without this, picking a Runtime
     * Flow right after the `Admin Setup • In Teams` flow (which
     * uninstalls the app to mimic a fresh tenant) would leave
     * the user without a Salesforce icon to navigate into.  The
     * Admin Setup handler explicitly re-sets `false` after this
     * runs so the install-from-scratch flow still works.
     */
    setSalesforceAppInstalled(true)
    /*
     * `darkMode` is intentionally NOT reset here.  As of the
     * global Theme tab strip at the top of the Demo Links
     * popover, the theme is a sticky user preference rather
     * than a per-flow override — picking any Demo Links entry
     * (Setup, Runtime, Record Views, …) should leave the
     * current theme alone so the demoer can toggle between
     * flows in either theme without re-clicking the Theme
     * pill each time.  The earlier per-flow `"(dark mode)"`
     * sibling Demo Links rows that used to set `darkMode`
     * inside the handler have been retired in favour of the
     * single global toggle.
     */
  }

  /** Cancel any pending flash timer on unmount. */
  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current)
        flashTimerRef.current = null
      }
    }
  }, [])

  /**
   * Demo Links → "Time Lapse for Cassidy Alvarez". Restart the
   * playback clean, route the user to the live Cassidy Alvarez chat
   * ({@link CASSIDY_MODAL_CHAT_ID}), and arm the Time Lapse button.
   */
  function activateTimelapseDemo() {
    resetDemoState()
    setRevealedArchivedChat(null)
    setActiveChatId(CASSIDY_MODAL_CHAT_ID)
    setNav('chat')
    /*
     * Snap the Chat surface to the `Chats` pill so the Cassidy chat
     * row is visible in the left rail when the user lands here from
     * Demo Links → Time Lapse. Otherwise the rail would default to
     * the `Channels` pill (Omega) and the just-selected Cassidy
     * conversation would be hidden behind the filter toggle.
     */
    setChatPrimaryFilter('chats')
    setTimelapseDemoArmed(true)
  }

  /**
   * Demo Links → "v[#] Record Summary in Chat". Restart the playback
   * clean, pin the requested archived snapshot at the bottom of the
   * PrimaryRail chat list, route the user there, and arm the Time
   * Lapse button (the four archive snapshots that have playback
   * content wired — currently v1 + v4 — surface the button; v2 / v3
   * stay button-less until their content is wired in a follow-up).
   */
  function revealArchivedDemo(chatId: ChatThreadId) {
    resetDemoState()
    setRevealedArchivedChat(chatId)
    setActiveChatId(chatId)
    setNav('chat')
    /*
     * Archived explorations live in the 1:1 chat list, not the
     * Channels group — snap to the `Chats` pill so the freshly
     * surfaced archived row is visible alongside the Cassidy chat
     * after the user clicks Demo Links → Archived Explorations.
     */
    setChatPrimaryFilter('chats')
    setTimelapseDemoArmed(true)
  }

  function handleSelectNotification(id: string) {
    setSelectedNotificationId(id)
    if (nav === 'activity') {
      markNotificationRead(id, 'activity')
    }
  }

  function handleNavigateFromCard(target: ShellNavId, chatId?: string) {
    setNav(target)
    if (chatId) {
      setActiveChatId(chatId)
    }
    /*
     * When the user opens the Sales tab from the leads adaptive card
     * (Activity → "Open in Salesforce" CTA), land them on the Leads
     * object so the new rows are visible immediately. The pinning
     * state self-clears after the Sales stage consumes it.
     */
    if (target === 'salesforce') {
      setSalesforceTab('sales')
      if (extraSalesLeads.length > 0) {
        setPinnedSalesObject('leads')
      }
    }
  }

  function markAllReadForSurface(surface: 'activity' | 'salesforce') {
    setNotifications((prev) => {
      /*
       * `prev.map(...)` *always* returns a new array reference even
       * if every callback returns `n` unchanged — React's `Object.is`
       * sees that as a state change and re-renders, which (combined
       * with the `[nav, notifications]` effect deps below) used to
       * spin into an infinite render loop on the default nav
       * (salesforce / activity).  Detect "nothing to mark" up front
       * and return the *same* `prev` reference in that case so
       * setState is a true no-op and the effect's deps stay stable.
       */
      let changed = false
      const next = prev.map((n) => {
        /*
         * Salesforce welcome bubbles (`loginPrompt` / `loginComplete`
         * — and the legacy `install` variant) intentionally stay
         * unread on the salesforce surface until the user clicks
         * the bubble's own primary CTA.  The bubble's whole point
         * is to draw attention to a pending setup step, so auto-
         * clearing the AppRail + Chat-tab badges the moment the
         * user simply *navigates into* the Salesforce app would
         * defeat the story.  The CTA dispatcher in
         * SalesforceAppStage explicitly calls
         * `onMarkNotificationRead(notif.id, 'salesforce')` once
         * the user acts on the bubble, which drains both badges
         * on the next render.
         */
        if (surface === 'salesforce' && n.kind === 'salesforceWelcome') {
          return n
        }
        if (n.surfaces.includes(surface) && !n.read[surface]) {
          changed = true
          return { ...n, read: { ...n.read, [surface]: true } }
        }
        return n
      })
      return changed ? next : prev
    })
  }

  useEffect(() => {
    /*
     * Clear the unread badge for the active nav surface when the
     * user lands on it.  Only depends on `nav` — `notifications`
     * was previously in the dep array as a defensive trigger for
     * "new notification arrives while the surface is open", but
     * the active surface is *already* being marked read by the
     * delivery code path in that case (see SalesforceChat /
     * Activity delivery), so re-running the effect on every
     * notification change is both unnecessary and was the second
     * half of the infinite-loop trigger.  Keep deps to `[nav]`.
     */
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (nav === 'activity') markAllReadForSurface('activity')
    if (nav === 'salesforce') markAllReadForSurface('salesforce')
  }, [nav])

  /**
   * Auto-clear the Demo Links "intents" the moment the user navigates
   * away from the chat they were activated on. Covers every nav
   * surface for free — switching chats in PrimaryRail, clicking an
   * AppRail icon, opening an Activity notification, or picking another
   * Demo Links destination — because all of those paths funnel through
   * `setNav` / `setActiveChatId` and the inline guard below re-runs
   * on every render to detect a route mismatch. Activation handlers
   * batch their setters in the same event so the guard sees the
   * matching `(nav, activeChatId)` pair and doesn't clear the
   * just-armed intent.
   *
   * Implemented via the "adjust state in render with a guard" pattern
   * (see the `prevDetailChatId` setup in MainStage.tsx) rather than a
   * useEffect, so the local `react-hooks/set-state-in-effect` rule
   * stays quiet and state corrections settle inside a single render
   * pass.
   */
  const [prevDemoRouteNav, setPrevDemoRouteNav] = useState(nav)
  const [prevDemoRouteChatId, setPrevDemoRouteChatId] = useState(activeChatId)
  if (prevDemoRouteNav !== nav || prevDemoRouteChatId !== activeChatId) {
    setPrevDemoRouteNav(nav)
    setPrevDemoRouteChatId(activeChatId)
    if (nav !== 'chat') {
      if (revealedArchivedChat) setRevealedArchivedChat(null)
      if (timelapseDemoArmed) setTimelapseDemoArmed(false)
    } else {
      if (revealedArchivedChat && activeChatId !== revealedArchivedChat) {
        setRevealedArchivedChat(null)
      }
      // Auto-arm the Time Lapse button whenever the user lands on a
      // Cassidy chat that has time-lapse content wired. This lets
      // reviewers click directly into Cassidy Alvarez (live or
      // archived) and immediately see the bottom-right Time Lapse
      // affordance without having to first activate it from the
      // Demo Links menu.
      if (!timelapseDemoArmed && CHRISTY_TIMELAPSE_CHAT_IDS.has(activeChatId)) {
        setTimelapseDemoArmed(true)
      } else if (
        timelapseDemoArmed &&
        activeChatId !== CASSIDY_MODAL_CHAT_ID &&
        activeChatId !== revealedArchivedChat &&
        !CHRISTY_TIMELAPSE_CHAT_IDS.has(activeChatId)
      ) {
        setTimelapseDemoArmed(false)
      }
    }
    /*
     * ─────────────────────────────────────────────────────────────
     *  ACTIVITY BELL — CANONICAL SEED GUARANTEE (Jul 7 late-evening)
     * ─────────────────────────────────────────────────────────────
     *
     * Whenever the seller navigates INTO the Activity bell surface
     * on ANY bundle — from anywhere: the AppRail `Activity` chevron,
     * a Demo Links flow that `setNav('activity')` (e.g.
     * `onOpenOppClosingThisWeek`), the Julie Sweet stepper's
     * `opp-close-alert` scene, or a deep-link — the notification
     * feed must always read as the canonical rich morning inbox:
     * the "Opportunity closing this week" Acme Q4 alert stacked on
     * top of the 12-row decorative feed (Miriam replied / Insights
     * digest / Loop invitation / …).  Without this guard, any Demo
     * Links flow that funnels through `resetDemoState()` (which
     * wipes `notifications`) and then routes the seller elsewhere
     * (Chat, Salesforce, Copilot, etc.) would leave the Activity
     * rail empty on the seller's next click, breaking the promise
     * that "arrive on Activity → always see the morning inbox".
     *
     * Scope history:
     *   - Jul 7 morning        — introduced as an accenture-only
     *                            guard so the Julie Sweet lens
     *                            always opened on the Acme Q4 alert
     *                            + decorative feed regardless of
     *                            prior demo-flow residue.  See
     *                            row 30 (accenture canonical
     *                            Activity seed).
     *   - Jul 7 late-evening   — widened to every bundle
     *                            (mvpdesign / pilot / gadesign /
     *                            productdesign / accenture / demo)
     *                            so the Activity rail reads as the
     *                            same rich inbox across all lenses.
     *                            See VARIANT_DIVERGENCES.md row 44.
     *                            The `salesforceMvpAlert` seeding
     *                            in `handleAppRailSelect` below
     *                            still fires on non-accenture
     *                            bundles as an additive per-lens
     *                            alert row (the fakes + Acme card
     *                            from this guard sit BELOW the MVP
     *                            alert in the timeline since the
     *                            MVP alert is pushed LAST via the
     *                            rail-click funnel).
     *
     * The check runs inside this render-time route-guard so it
     * catches every path into Activity — AppRail clicks (which
     * `setNav` → re-render → guard) AND Demo Links handlers that
     * `setNav('activity')` directly (same funnel).
     * `handleAppRailSelect` still owns the auto-mark-on-visit
     * behavior below (marking every cross-surface unread as read
     * on entry, accenture-only); this guard only ensures the
     * roster is populated, not the read state.
     *
     * Idempotency:
     *   - Decorative fakes are only re-seeded when NONE are present
     *     (dedupe key: any notification with `kind === 'fakeActivity'`)
     *     so re-entries after a partial demo-links seed don't stack
     *     duplicate rows.
     *   - `pushOpportunityCloseAlertNotification()` has its own
     *     `kind === 'opportunityCloseAlert' && opportunity.id ===
     *     acmeQ4.panel.id` dedupe guard, so calling it here is safe
     *     on every nav→activity transition — the call is a no-op
     *     when the Acme card is already anchored at the top of the
     *     feed.
     */
    if (nav === 'activity') {
      setNotifications((prev) => {
        const hasFakes = prev.some((n) => n.kind === 'fakeActivity')
        if (hasFakes) return prev
        return [...prev, ...createDemoActivityFeedSeed()]
      })
      pushOpportunityCloseAlertNotification()
    }
  }

  function handleAppRailSelect(id: ShellNavId) {
    /*
     * Activity tab default-seeding — when the user reaches the
     * Activity surface via a plain AppRail click (i.e. not a
     * Demo Links handler, which manages its own state through
     * `resetDemoState()` + a follow-on `pushDemo…Alert()`), pre-
     * populate the rail with the MVP Salesforce alert that the
     * "Notification • Activity Bell" Demo Link seeds.  Applies
     * on both MVP and GA release tracks — the Activity bell is
     * the canonical landing for inbound notifications and
     * arriving on an empty rail reads as broken.
     *
     * Guard: only seed when no `salesforceMvpAlert` is already
     * in `notifications`, so revisits, demo-link replays, and
     * the case where the Demo Links flow already inserted a
     * fresh card all stay idempotent.  Demo Links handlers run
     * `resetDemoState()` first (wiping notifications), so when
     * the user later returns to Activity via the AppRail this
     * guard will re-seed — which is what the spec asks for
     * ("default to this content unless coming from a specific
     * Demo Link nav workflow"), since the Demo Link's own
     * routing has already concluded by the time the AppRail
     * click fires.
     */
    if (id === 'activity') {
      /*
       * Activity-rail default seeding — pre-populate the rail with
       * the MVP Salesforce alert that the "Notification • Activity
       * Bell" Demo Link seeds, so arriving on an empty rail doesn't
       * read as broken.
       */
      const hasMvpAlert = notifications.some((n) => n.kind === 'salesforceMvpAlert')
      if (!hasMvpAlert && !simulateLoading) {
        const seeded = createDemoSalesforceMvpAlertNotification()
        setNotifications((prev) => [...prev, seeded])
        setSelectedNotificationId(seeded.id)
      }
    }
    if (id === 'salesforce') {
      /*
       * Default landing inside the Salesforce app is the Lists tab
       * — the "Julie Sweet's Sweet Day" walkthrough opens here so
       * the audience reads the seller's pipeline before pivoting
       * into Agentforce / Chat.  Exception: when the user has an
       * unread post-install welcome message, route them to the
       * Chat tab first so the Salesforce-bot greeting actually gets
       * seen (same intent as the Activity feed badge clearing on
       * first view).  Once the welcome is read, future landings
       * revert to Lists.
       */
      const hasUnreadWelcome = notifications.some(
        (n) => n.kind === 'salesforceWelcome' && !n.read.salesforce,
      )
      setSalesforceTab(hasUnreadWelcome ? 'chat' : 'sales')
    }
    if (id !== 'chat' && chatStageView !== 'thread') {
      // Leaving the chat surface always returns the chat sub-view to
      // the regular thread pane so the next chat visit doesn't
      // mysteriously open on the "Your teams and channels" admin
      // view.
      setChatStageView('thread')
    }
    if (id === 'chat' && salesSimChatBadgeActive) {
      /*
       * Clear the Sales Sim chat-rail badge bump on the first visit
       * to the Chat surface — mirrors the implicit "read on visit"
       * semantics of the Activity / Salesforce notification badges.
       */
      setSalesSimChatBadgeActive(false)
    }
    if (id === 'chat' && agentforceFlow === 'pending') {
      // The Agentforce 👍 hand-off detours the next Chat-rail click
      // straight to the Omega - Salesforce Account channel so the
      // (1) badge resolves to the channel where the new opportunity
      // landed.  Bumping the reset key here forces the channel to
      // remount so the GA 8-message seed (driven by
      // `agentforceFlow === 'consumed'`) renders fresh instead of
      // continuing the prior MVP transcript the user may have left
      // behind.
      setActiveChatId(OMEGA_CHANNEL_ID)
      setChatStageView('thread')
      setAgentforceFlow('consumed')
      setOmegaChannelResetKey((k) => k + 1)
    }
    setNav(id)
  }

  function handleSelectChat(chatId: string) {
    if (chatStageView !== 'thread') setChatStageView('thread')
    setActiveChatId(chatId)
  }

  /**
   * Triggered automatically 5s after Agentforce delivers its
   * "OK! The prospecting agent has reached out…" final message.
   * Bumps Activity + Chat rail badges and arms the Chat-rail
   * detour to the Omega channel. Idempotent — re-firing is a
   * no-op while we're already pending or consumed.
   */
  const handleAgentforceFlowComplete = useCallback(() => {
    setAgentforceFlow((prev) => (prev === 'idle' ? 'pending' : prev))
  }, [])

  /**
   * Wraps `setSalesforceTab` so that user clicks on the
   * Agentforce tab inside `SalesforceAppStage` (Accenture
   * variant only) also reset the transcript + arm the Jane
   * Smith summary prompt in the composer.  The user-driven
   * Scene 3 entry point for the "Julie Sweet's Sweet Day"
   * walkthrough — replaces the prior walkthrough-menu-only
   * trigger so the audience can walk the Jane recap → create-
   * opp thread by clicking the tab directly (no Demo Links
   * trip required mid-demo).
   *
   * Programmatic callers (e.g. `enterJulieSweetScene`,
   * `setSalesforceTab('agentforce')` in other handlers) still
   * use the raw `setSalesforceTab` setter so they don't double-
   * arm the auto-flow.  The walkthrough's own Scene 3 entry
   * already arms `summarize-jane` explicitly, so click-driven
   * + menu-driven entries converge on the same end state.
   *
   * Other variants (`productdesign`, `demo`) — falls through
   * to the plain setter; the click is just a tab nav.
   */
  const handleSalesforceTabChange = useCallback((tab: SalesforceTabId) => {
    setSalesforceTab(tab)
  }, [])

  function advanceChristyTimelapse() {
    if (!CHRISTY_TIMELAPSE_CHAT_IDS.has(activeChatId)) return
    const currentStep = christyTimelapseStepByChat[activeChatId] ?? 0
    const maxStep = maxStepForChat(activeChatId)
    if (currentStep >= maxStep) return
    const nextStep = (currentStep + 1) as 1 | 2 | 3 | 4
    const messages = buildChristyFairTimelapseMessages(nextStep, activeChatId)
    setChatAppendByThread((prev) => ({
      ...prev,
      [activeChatId]: [...(prev[activeChatId] ?? []), ...messages],
    }))
    setChristyTimelapseStepByChat((prev) => ({ ...prev, [activeChatId]: nextStep }))
    /*
     * Scroll behavior: regardless of step, snap the viewport to the
     * end of the transcript so the freshly appended block lands
     * just above the composer (matches the standard Teams chat
     * affordance and the user-spec "scroll the entire chat up so
     * that the latest chat is shown at the composer component").
     *
     * Implementation note: leaving `pendingScrollMarker` unset
     * lets `MainStage`'s default scroll-to-bottom `useLayoutEffect`
     * fire when `messages.length` grows. We also proactively
     * clear any stale marker for this chat so a previous Time
     * Lapse click (or other scroll-pin source) can't override
     * the scroll-to-bottom on this advance.
     */
    setPendingScrollMarkerByChat((prev) => {
      if (prev[activeChatId] == null) return prev
      const next = { ...prev }
      next[activeChatId] = null
      return next
    })
  }

  /*
   * Time Lapse button visibility — additionally gated on
   * `timelapseDemoArmed`, which is only flipped on by the Demo Links
   * activations ({@link activateTimelapseDemo} and
   * {@link revealArchivedDemo}). The button still requires the active
   * chat to have time-lapse content wired
   * ({@link CHRISTY_TIMELAPSE_CHAT_IDS}), so v2 / v3 archived stay
   * button-less even when surfaced via Demo Links.
   */
  const isOnChristyChat =
    nav === 'chat' &&
    timelapseDemoArmed &&
    CHRISTY_TIMELAPSE_CHAT_IDS.has(activeChatId)
  const christyTimelapseStep = christyTimelapseStepByChat[activeChatId] ?? 0
  const christyTimelapseMaxStep = maxStepForChat(activeChatId)
  const christyTimelapseDone = christyTimelapseStep >= christyTimelapseMaxStep
  /*
   * Label shown on the Time Lapse button — surfaces the time-delta
   * that's about to play (the same copy that used to render as the
   * centered "N DAYS LATER · …" pill in the chat). Reads `null` when
   * the playback is complete; the button switches to the static
   * "Time lapse complete" label in that case.
   */
  const christyTimelapseNextLabel =
    !christyTimelapseDone &&
    christyTimelapseStep + 1 >= 1 &&
    christyTimelapseStep + 1 <= 4
      ? CHRISTY_TIMELAPSE_STEP_LABELS[(christyTimelapseStep + 1) as 1 | 2 | 3 | 4]
      : null
  /*
   * `PrimaryRail` chat list — by default the four archived Cassidy
   * snapshots (v1 / v2 / v3 / v4) are hidden. When the user clicks a
   * "v[#] Record Summary in Chat" item from Demo Links the matching
   * snapshot is pinned at the bottom of the list. See
   * {@link getVisibleChatList} for the filter helper.
   */
  const visibleChatList = getVisibleChatList(revealedArchivedChat)

  const agentforceBadgeIncrement = agentforceFlow === 'pending' ? 1 : 0
  const badgeCountByNav = {
    activity:
      unreadCountForSurface(notifications, 'activity') +
      (simulateLoading ? 1 : 0) +
      agentforceBadgeIncrement,
    /*
     * Salesforce app rail badge sources:
     *   - `unreadCountForSurface(notifications, 'salesforce')` —
     *     real notifications that surface on the Salesforce app.
     *     The Accenture close-date alert now lives on this
     *     surface too (see `notificationPrototype.ts`), so its
     *     unread state contributes here automatically.
     *   - `simulateLoading` — bridges the 3-4s "Delivering alert…"
     *     window before a fresh Sales/Tableau notification arrives.
     *   - `agentforceBadgeIncrement` — lights the icon during the
     *     GA "Agentforce → Top 5 Leads → Send" workflow so the
     *     Salesforce app pulses in lock-step with the Activity +
     *     Chat rail bells (the manual flow doesn't push a real
     *     notification — the badge is synthetic).
     */
    salesforce:
      unreadCountForSurface(notifications, 'salesforce') +
      (simulateLoading ? 1 : 0) +
      agentforceBadgeIncrement,
    /*
     * Chat rail badge sources:
     *   - `agentforceBadgeIncrement` — the manual GA Top 5 Leads
     *     hand-off badge (the Chat rail click then detours to the
     *     Omega channel).
     *   - `salesSimChatBadgeActive` — the menu-fired Sales Sim
     *     equivalent bump so the Demo Links flow reproduces the
     *     same three-badge end state (Activity + Salesforce arrive
     *     via the salesLeads notification; Chat needs this
     *     synthetic bump).
     */
    chat:
      agentforceBadgeIncrement +
      (salesSimChatBadgeActive ? 1 : 0),
  }

  const [julieSweetStep, setJulieSweetStep] = useState<JulieSweetStep | null>(null)

  /*
   * Scene-routing helper for "Julie Sweet's Sweet Day".
   * -----------------------------------------------------
   * Single entry point used by both the initial Demo Links pick
   * AND the stepper chip's Back / Next buttons.  Each scene is
   * responsible for pre-staging the surface the demoer should
   * land on (nav + Salesforce-app sub-tab + any pending auto-
   * flows) so the cursor can advance without the demoer having
   * to chase windows.  Wraps `resetDemoState()` so each scene
   * starts from a clean canvas — prior alerts / scripted
   * playbacks / pinned objects don't bleed into the next beat.
   */
  function enterJulieSweetScene(step: JulieSweetStep) {
    resetDemoState()
    setJulieSweetStep(step)
    switch (step) {
      case 'opp-close-alert':
        setSalesforceTab('agentforce')
        setNav('activity')
        /*
         * Push the close-date alert onto the Activity feed so
         * the seller lands on the card the moment the scene
         * opens.  Reset-then-push guarantees a single, clean
         * card surface even if the demoer re-enters the scene
         * mid-walkthrough (the `resetDemoState()` above clears
         * prior alerts, but the close-alert helper is
         * idempotent if it ever races a stale notification).
         */
        pushOpportunityCloseAlertNotification()
        break
      case 'acme-channel-renewal':
        setNav('chat')
        setActiveChatId(OMEGA_CHANNEL_ID)
        // Channel seed extension lands in Phase 1d (the
        // variant-gated Agentforce-authored renewal bubble +
        // Draft email pivot land on the existing Omega
        // channel which is re-labelled "Acme account team"
        // for the Accenture variant).
        break
      case 'agentforce-summary-jane':
        setSalesforceTab('agentforce')
        setNav('salesforce')
        setAgentforceResetKey((k) => k + 1)
        setPendingAgentforceAutoFlow('summarize-jane')
        break
      case 'agentforce-create-opp-jane':
        setSalesforceTab('agentforce')
        setNav('salesforce')
        // Don't bump the reset key here — we want the Jane
        // summary transcript still on screen so the create-opp
        // turn reads as a follow-up in the same conversation.
        setPendingAgentforceAutoFlow('create-opp-jane')
        break
      case 'lists-closing-this-week':
        setSalesforceTab('sales')
        setNav('salesforce')
        // Sales tab lands on `view='landing'` because no
        // pinnedObject is set — the demoer picks the
        // "Opportunities Closing This Week" recently-visited
        // card to drill in (Phase 1a adds that card).
        break
      case 'opp-side-panel-sorted':
        setSalesforceTab('sales')
        setNav('salesforce')
        /*
         * Land directly on the focused "Opportunities Closing
         * This Week" listview with the matching scope pre-
         * selected and the header re-titled — single click into
         * the deal-by-deal review beat the walkthrough is
         * building toward.  The Amount sort step is left to the
         * demoer (they're being asked to "sort by amount") so
         * the chrome stays honest to the narrative; the column
         * is now numerically sortable courtesy of Phase 1a's
         * `sortValue` accessor.
         */
        setPinnedSalesObject({
          id: 'opportunities',
          scopeId: 'closing-this-week',
          listLabel: 'Opportunities Closing This Week',
        })
        break
      case 'done':
        // Stay on whatever surface the previous scene left;
        // the chip auto-clears itself after a short beat.
        break
    }
  }

  return (
    /*
      Nested FluentProvider — swaps the entire Teams chrome to
      the canonical MS Teams Fluent 2 dark theme whenever
      `darkMode` is true (driven by the MVP `Notifications •
      <surface> (dark mode)` Demo Links picks).  Wrapping at the
      TeamsChrome root keeps the rest of the chrome (AppRail,
      PrimaryRail, MainStage, modals, side panels) in lock-step
      with the active theme.  `data-theme` flips the
      CSS-variable scope in index.css to match.
    */
    <FluentProvider theme={darkMode ? teamsDarkTheme : teamsLightTheme}>
    <div
      className="flex h-dvh w-full flex-col overflow-hidden bg-teams-canvas"
      data-node-id="10320:831825"
      data-theme={darkMode ? 'dark' : 'light'}
    >
      <div className="shrink-0">
        <TitleBar
          /*
           * Persona swap: Erik Smith ("ES") is a transient swap
           * fired by the Admin Setup • In Teams demo flow; takes
           * precedence over the default seller persona (Geeta
           * Joshi, "GJ") so the chrome reads as the admin
           * throughout that journey.
           */
          userInitials={currentUser === 'erik' ? 'ES' : 'GJ'}
          userAvatarUrl={
            currentUser === 'erik'
              ? null
              : undefined // Falls back to AVATAR_URL (Geeta).
          }
          userDisplayName={
            currentUser === 'erik'
              ? 'Erik Smith — Admin'
              : 'Geeta Joshi — Sales Rep'
          }
        />
      </div>
      <div className="relative z-0 flex min-h-0 flex-1">
        <AppRail
          active={nav}
          onSelect={handleAppRailSelect}
          badgeCountByNav={badgeCountByNav}
          hiddenItems={salesforceAppInstalled ? undefined : ['salesforce']}
        />
        {/*
          PrimaryRail visibility — render the secondary rail for
          every AppRail destination EXCEPT the surfaces that own
          their own intra-app chrome:

            - `salesforce` / `apps` — full-bleed product stages
              that don't need a Teams-style chats rail.
            - `teams` / `copilot` — the {@link CopilotStage}
              ships its own M365 Copilot agents sidebar (see
              `showAgentsSidebar`); rendering the
              ChatRailHeader + placeholder "Search" / "Copilot
              Primary rail content … placeholder on this branch"
              panel here would duplicate the rail and leave a
              dead 320px panel pinned between the AppRail and
              the Copilot stage.
            - `calendar` — the {@link CalendarStage} is a full-
              bleed week-grid where the 320px rail would sit as
              a dead placeholder column ("Calendar Primary rail
              content for this app area is placeholder on this
              branch").  Real Teams also renders the Calendar
              without a secondary rail so the grid takes the
              whole viewport width.

          Suppressing the rail for Copilot also collapses the
          stage onto the AppRail directly, so the Option B
          agents sidebar reads as the primary navigation column
          rather than a secondary surface tucked behind a
          placeholder panel.
        */}
        {nav !== 'salesforce' &&
        nav !== 'apps' &&
        nav !== 'teams' &&
        nav !== 'copilot' &&
        nav !== 'calendar' &&
        nav !== 'compliance' ? (
          <PrimaryRail
            nav={nav}
            activeChatId={activeChatId}
            onSelectChat={handleSelectChat}
            notifications={notifications}
            selectedNotificationId={effectiveSelectedNotificationId}
            onSelectNotification={handleSelectNotification}
            activityDeliveryPending={simulateLoading}
            chatList={visibleChatList}
            onShowAllTeams={() => setChatStageView('all-teams')}
            chatFilter={chatPrimaryFilter}
            onChatFilterChange={setChatPrimaryFilter}
          />
        ) : null}
        <MainStage
          nav={nav}
          activeChatId={activeChatId}
          chatStageView={chatStageView}
          releaseMode={releaseMode}
          notifications={notifications}
          selectedNotificationId={effectiveSelectedNotificationId}
          simulateLoading={simulateLoading}
          deliveryStampAt={deliveryStampAt}
          salesforceActiveTab={salesforceTab}
          onSalesforceTabChange={handleSalesforceTabChange}
          onMarkNotificationRead={markNotificationRead}
          onNavigateFromCard={handleNavigateFromCard}
          chatAppendByThread={chatAppendByThread}
          pendingScrollMarkerByChat={pendingScrollMarkerByChat}
          onConsumeScrollMarker={consumeScrollMarker}
          extraNewLeads={extraSalesLeads}
          salesAlertVisible={salesAlertVisible}
          salesAlertAddedAt={salesAlertAddedAt ?? undefined}
          onDismissSalesAlert={dismissSalesAlert}
          pinnedSalesObject={pinnedSalesObject ?? undefined}
          onPinnedSalesObjectConsumed={consumePinnedSalesObject}
          salesTabBadgeCount={salesAlertVisible ? extraSalesLeads.length : 0}
          onAgentforceFlowComplete={handleAgentforceFlowComplete}
          pendingAgentforceAutoFlow={pendingAgentforceAutoFlow}
          onAgentforceAutoFlowConsumed={() => setPendingAgentforceAutoFlow(null)}
          /*
           * "Julie Sweet's Sweet Day" Scene 4 — once the
           * Agentforce-drafted opp lands in the listview, jump
           * the cursor straight to Scene 5 (the Lists tab
           * landing) so the demoer follows the new record into
           * the focus list without an extra click.  Guarded
           * inside the handler so this side-effect only fires
           * while the walkthrough is active (`julieSweetStep`
           * non-null) — outside the walkthrough the Confirm
           * still prepends the row but the cursor stays put.
           */
          onJulieSweetCreateOppConfirmed={() => {
            if (julieSweetStep === null) return
            enterJulieSweetScene('lists-closing-this-week')
          }}
          agentforceResetKey={agentforceResetKey}
          pendingCopilotAutoFlow={pendingCopilotAutoFlow}
          onCopilotAutoFlowConsumed={() => setPendingCopilotAutoFlow(null)}
          copilotResetKey={copilotResetKey}
          copilotShowAgentsSidebar={copilotShowAgentsSidebar}
          onCopilotAccountLinkRequested={() => setAccountLinkModalOpen(true)}
          pendingCopilotFollowupNotice={pendingCopilotFollowupNotice}
          onCopilotFollowupNoticeConsumed={() => setPendingCopilotFollowupNotice(null)}
          omegaChannelResetKey={omegaChannelResetKey}
          omegaChannelSeedVariant={agentforceFlow === 'consumed' ? 'ga' : 'mvp'}
          recordMentionResetKey={recordMentionResetKey}
          onComposerHoverChange={setComposerHovered}
          salesforceAppAgentforceArmed={salesforceAppAgentforceArmed}
          salesforceAppAgentforceResetKey={salesforceAppAgentforceResetKey}
          onSalesforceInstallOpened={() => {
            /*
             * Admin Setup → Teams → Salesforce → install → Open.
             *
             * Earlier this handler also seeded a one-shot
             * `install` welcome notification ("Welcome to
             * Salesforce, Geeta!  You're all set...") so the
             * AppRail + Salesforce-app Chat tab would light up
             * with a fresh card after install.  The install
             * welcome variant has been retired — the Salesforce
             * Chat tab is now a clean wizard:
             *   1. `loginPrompt`   (pre-seeded, read)
             *   2. `loginComplete` (appended when the modal
             *      finishes, replaces the loginPrompt).
             * No install card slot in that sequence, so this
             * callback is now a no-op other than the side
             * effects already wired through MainStage / the
             * install modal (rail flip, modal dismissal, etc.).
             */
          }}
          onSalesforceInstallAdded={() => {
            /*
             * The install spinner just finished.  Two things happen
             * the moment the Added view paints behind the modal:
             *
             *   1. Flip the AppRail back to "installed" so the
             *      Salesforce icon re-materialises immediately
             *      behind the still-open success modal — matches
             *      the real Teams install affordance (rail updates
             *      eagerly, success modal stays put until the user
             *      dismisses or picks Open).
             *   2. Seed a fresh `loginPrompt` welcome bubble that
             *      arrives *unread* on the salesforce surface so
             *      the new Salesforce icon comes up with a `1`
             *      badge ("you have one thing waiting for you in
             *      the Salesforce app").  `resetDemoState` cleared
             *      the seed at the start of the Admin Setup flow,
             *      so this is the only path that re-introduces it
             *      during the admin-side onboarding.  When the
             *      admin clicks Open the modal closes but the
             *      badge persists; the existing
             *      `markAllReadForSurface('salesforce')` effect
             *      drains the badge the moment they actually
             *      click the Salesforce icon on the rail, and
             *      the Chat tab renders the loginPrompt bubble
             *      they navigated in for.
             *
             * Filter any pre-existing `loginPrompt` first so back-
             * to-back Admin Setup demo runs don't pile duplicate
             * bubbles into the thread.
             */
            setSalesforceAppInstalled(true)
            setNotifications((prev) => {
              const withoutLoginPrompt = prev.filter(
                (n) =>
                  !(
                    n.kind === 'salesforceWelcome' &&
                    n.welcomeKind === 'loginPrompt'
                  ),
              )
              return [
                ...withoutLoginPrompt,
                createSalesforceLoginPromptNotification(),
              ]
            })
          }}
          onProceedToUserSetup={startUserSetupInTeams}
          onOpenSalesforceLogin={() => setSalesforceLoginOpen(true)}
        />
      </div>
      {/*
       * Top-center "Refreshing notifications…" toast — flashes for
       * ~500ms when the user picks Sales / Tableau under Demo Links →
       * Simulate Alerts. Bridges the clear-and-restart beat between
       * the old alert noise being wiped and the new "Delivering
       * alert…" skeleton starting. Pointer-events-none so it never
       * intercepts clicks.
       */}
      {notificationFlash ? (
        <div
          className="pointer-events-none fixed inset-x-0 top-16 z-50 flex justify-center"
          role="status"
          aria-live="polite"
        >
          <div className="inline-flex items-center gap-2 rounded-md bg-teams-text-primary/95 px-3 py-1.5 text-[12px] font-medium leading-4 text-white shadow-[0_6px_20px_rgb(0_0_0/0.18)] backdrop-blur-sm">
            <span
              className="size-1.5 shrink-0 animate-pulse rounded-full bg-white/85"
              aria-hidden
            />
            Refreshing notifications…
          </div>
        </div>
      ) : null}
      {/*
       * Bottom-right floating affordance. The legacy "Simulate alert"
       * trigger that lived here was retired in favor of the top-right
       * "Demo Links" menu (Section 3 → Sales / Tableau). Time Lapse
       * buttons stay put — both surfaces are chat-specific:
       *   - Cassidy chats (4-step time-lapse demo on the active /
       *     archived Christy Fair conversation).
       *   - Salesforce app → Chat tab (advances the post-install
       *     welcome thread from "Welcome to Salesforce" install
       *     card to the "Welcome — log in to finish setup"
       *     follow-up card).
       *
       * Jul 12 late-late-evening: pill is hidden by default and
       * only fades in while the seller is hovering the chat
       * composer bar (`composerHovered`) or the pill itself
       * (`timelapsePillHovered`), so the walkthrough affordance
       * doesn't fight the DM for the seller's eyeline during
       * scripted flows.  `isOnChristyChat` still owns whether the
       * pill mounts at all — outside those threads there's nothing
       * to reveal.  Opacity + translate transition (not display /
       * conditional-mount) preserves layout stability and keeps
       * the hover boundary alive so `onMouseLeave` fires cleanly
       * even when the pill is faded out.  Pointer-events are
       * gated to `-auto` only while visible so the invisible
       * state doesn't intercept clicks under it.
       */}
      {isOnChristyChat ? (
        <div
          className={`pointer-events-none fixed bottom-4 right-4 z-50 flex items-center gap-2 transition-opacity duration-150 ease-out ${
            composerHovered || timelapsePillHovered ? 'opacity-100' : 'opacity-0'
          }`}
          onMouseEnter={() => setTimelapsePillHovered(true)}
          onMouseLeave={() => setTimelapsePillHovered(false)}
        >
          <button
            type="button"
            disabled={christyTimelapseDone}
            onClick={advanceChristyTimelapse}
            aria-label={
              christyTimelapseDone
                ? 'Time Lapse • complete'
                : `Time Lapse • ${christyTimelapseNextLabel} (step ${christyTimelapseStep + 1} of ${christyTimelapseMaxStep})`
            }
            /*
              `aria-hidden` when faded out so screen readers don't
              announce a phantom "Time Lapse" action when the pill
              isn't visually available; `tabIndex={-1}` keeps
              keyboard focus off it too until the seller reveals
              it via composer hover.
            */
            aria-hidden={!(composerHovered || timelapsePillHovered)}
            tabIndex={composerHovered || timelapsePillHovered ? 0 : -1}
            className={`inline-flex items-center gap-1.5 rounded-full border border-[#c7d2fe] bg-[#eef2ff] px-4 py-2.5 text-xs font-semibold text-[#4338ca] shadow-[0_4px_14px_rgb(0_0_0/0.12)] hover:bg-[#e0e7ff] disabled:cursor-default disabled:opacity-60 ${
              composerHovered || timelapsePillHovered
                ? 'pointer-events-auto'
                : 'pointer-events-none'
            }`}
          >
            <svg viewBox="0 0 16 16" className="size-3.5" fill="none" aria-hidden>
              <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.4" />
              <path d="M8 4.5V8l2.2 1.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
            {/*
             * Button label format: "Time Lapse • <timeframe>" — the
             * "Time Lapse •" prefix is always present (per the demo
             * spec) so the affordance reads as a labeled action no
             * matter which step is queued. The dynamic suffix is the
             * upcoming time-delta (e.g. "30 minutes later") that used
             * to render as a centered "N DAYS LATER · …" pill. When
             * playback finishes, the suffix flips to "complete".
             */}
            <span>
              Time Lapse •{' '}
              {christyTimelapseDone ? 'complete' : christyTimelapseNextLabel}
            </span>
            {!christyTimelapseDone ? (
              <span className="ml-1 inline-flex size-4 items-center justify-center rounded-full bg-[#4338ca] text-[10px] font-bold leading-none text-white">
                {christyTimelapseStep + 1}
              </span>
            ) : null}
          </button>
        </div>
      ) : null}
      {/*
        Cover page was retired Jun 19 — variants boot straight
        onto the GA Lists landing surface via the
        `salesforceTab='sales'` + `releaseTab='ga'` defaults
        (see the `useState` declarations at the top of this
        component).  The canonical cover hub now lives at the
        BASE URL as static HTML (see
        `scripts/write-landing-page.mjs`).
      */}
      <SalesforceLoginModal
        open={salesforceLoginOpen}
        onDismiss={() => setSalesforceLoginOpen(false)}
        onComplete={completeSalesforceLogin}
        /*
         * Persona-aware login auto-fill:
         *   - Admin Setup (Erik) → erik.smith@acme.com
         *   - User Setup  (Geeta) → geeta.joshi@acme.com
         * Both flows reuse the same modal — only the credential
         * stamped into the Username field changes.
         */
        prefilledEmail={
          currentUser === 'erik' ? 'erik.smith@acme.com' : 'geeta.joshi@acme.com'
        }
      />
      {/*
       * Salesforce ↔ Microsoft account-link modal — opened by the
       * "End User Setup in Teams (Option B)" Demo Links flow when
       * the seller sends `Help me log into Salesforce` to the
       * Agentforce agent inside Copilot.  Two-step Connect →
       * Accounts Linked choreography lives entirely inside the
       * modal; the host owns the open / dismiss flag plus the
       * `onSuccessCompleted` follow-up that lands the
       * "accounts are linked and good to go!" Copilot bubble
       * once the user closes the success step.
       */}
      <SalesforceAccountLinkModal
        open={accountLinkModalOpen}
        onDismiss={() => setAccountLinkModalOpen(false)}
        onSuccessCompleted={() =>
          setPendingCopilotFollowupNotice(ACCOUNT_LINK_COMPLETE_NOTICE)
        }
      />
      {/*
        "Julie Sweet's Sweet Day" stepper chip — floating bottom-
        right, only mounted while the walkthrough is active.  Lets
        the demoer dry-run scenes back and forth without having to
        re-pick the entry from Demo Links each time.
      */}
      {julieSweetStep !== null ? (
        <JulieSweetStepChip
          step={julieSweetStep}
          stepOrder={JULIE_SWEET_STEP_ORDER}
          labels={JULIE_SWEET_STEP_LABELS}
          onPickStep={enterJulieSweetScene}
          onDismiss={() => setJulieSweetStep(null)}
        />
      ) : null}
    </div>
    </FluentProvider>
  )
}

/* -------------------------------------------------------------------------- */
/* "Julie Sweet's Sweet Day" walkthrough cursor                               */
/* -------------------------------------------------------------------------- */

/**
 * Top-level walkthrough cursor for the Accenture-only guided
 * "Julie Sweet's Sweet Day" demo.  Each value represents a
 * discrete scene the demoer has landed on; advancing the cursor
 * pre-stages the next scene's surface (e.g. `setNav('chat')` +
 * select the Acme channel).  `null` while the walkthrough isn't
 * active so the rest of the chrome treats it as ambient state —
 * no chip, no auto-advance, no scene-specific seeds.
 *
 * Scenes (ordered):
 *   1. opp-close-alert            — Activity bell card for the
 *                                   Acme close-date alert.
 *   2. acme-channel-renewal       — Acme account team channel
 *                                   with the Agentforce-authored
 *                                   renewal-in-90 bubble.
 *   3. agentforce-summary-jane    — Agentforce stage with the
 *                                   Jane snapshot delivered
 *                                   HEADLESS by Agentforce (no
 *                                   user prompt above it), then
 *                                   the Scene 4 prompt ("Yes,
 *                                   create an Opportunity for
 *                                   Jane") auto-typed into the
 *                                   composer waiting on Enter.
 *                                   Driven by
 *                                   pendingAgentforceAutoFlow=
 *                                   'summarize-jane'.
 *   4. agentforce-create-opp-jane — Agentforce stage ready for
 *                                   the "create opportunity from
 *                                   Jane convo" + Confirm turn
 *                                   (standalone entry when the
 *                                   demoer jumps straight here
 *                                   from the menu).
 *   5. lists-closing-this-week    — Salesforce app → Lists tab
 *                                   landing with the
 *                                   "Opportunities Closing This
 *                                   Week" card recently visited.
 *   6. opp-side-panel-sorted      — Closing-this-week list open,
 *                                   sorted by Amount, side panel
 *                                   armed on one row.
 *   7. done                       — terminal; chip stays visible
 *                                   for a moment then auto-clears.
 *
 * Hoisted to module scope so the floating `JulieSweetStepChip`
 * subcomponent (rendered as a sibling of the main chrome stack)
 * can share the union without prop-drilling a function type.
 */
export type JulieSweetStep =
  | 'opp-close-alert'
  | 'acme-channel-renewal'
  | 'agentforce-summary-jane'
  | 'agentforce-create-opp-jane'
  | 'lists-closing-this-week'
  | 'opp-side-panel-sorted'
  | 'done'

const JULIE_SWEET_STEP_ORDER: JulieSweetStep[] = [
  'opp-close-alert',
  'acme-channel-renewal',
  'agentforce-summary-jane',
  'agentforce-create-opp-jane',
  'lists-closing-this-week',
  'opp-side-panel-sorted',
  'done',
]

const JULIE_SWEET_STEP_LABELS: Record<JulieSweetStep, string> = {
  'opp-close-alert': 'Close-date alert',
  'acme-channel-renewal': 'Acme renewal nudge',
  'agentforce-summary-jane': 'Jane Smith summary',
  'agentforce-create-opp-jane': 'Create opp from Jane',
  'lists-closing-this-week': 'Closing this week',
  'opp-side-panel-sorted': 'Sort + side panel',
  done: 'Done',
}

/**
 * Floating bottom-right "Julie Sweet" step chip.  Two halves:
 *   - Stepper readout (`Step N of M • <label>`) on the left,
 *     prominent enough for an in-meeting demoer to track at
 *     a glance.
 *   - Back / Next / Dismiss controls on the right for dry-runs.
 *
 * Rendered as a sibling of the main Teams chrome stack so it
 * floats above everything (including modals) without affecting
 * layout flow.  Mounted only when `step !== null`; the host
 * (`TeamsChrome`) toggles it on by setting `julieSweetStep` and
 * off by clearing it (either via the chip's Dismiss button or
 * by jumping to another Demo Links flow which calls
 * `resetDemoState()` upstream).
 */
function JulieSweetStepChip({
  step,
  stepOrder,
  labels,
  onPickStep,
  onDismiss,
}: {
  step: JulieSweetStep
  stepOrder: readonly JulieSweetStep[]
  labels: Record<JulieSweetStep, string>
  onPickStep: (step: JulieSweetStep) => void
  onDismiss: () => void
}) {
  const idx = stepOrder.indexOf(step)
  // `total` excludes the terminal `done` sentinel so the
  // readout reads as "Step 3 of 6", not "Step 3 of 7" — the
  // demoer should think of `done` as the wrap state, not as a
  // numbered scene.
  const total = stepOrder.length - 1
  const isDone = step === 'done'
  const displayIdx = isDone ? total : idx + 1
  const prev = idx > 0 ? stepOrder[idx - 1] : null
  const next = idx < stepOrder.length - 1 ? stepOrder[idx + 1] : null

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-auto fixed bottom-4 right-4 z-[60] flex items-center gap-2 rounded-full border border-white/20 bg-[#1f1f23]/95 px-3 py-2 text-white shadow-[0_10px_30px_rgba(0,0,0,0.35),0_2px_6px_rgba(0,0,0,0.2)] backdrop-blur-md"
    >
      <div className="flex flex-col leading-tight">
        <span className="text-[10px] font-semibold uppercase tracking-wide text-white/65">
          Julie Sweet's Sweet Day
        </span>
        <span className="text-[12px] font-medium">
          {isDone
            ? `Walkthrough complete · ${labels[step]}`
            : `Step ${displayIdx} of ${total} · ${labels[step]}`}
        </span>
      </div>
      <div className="ml-2 flex items-center gap-1">
        <button
          type="button"
          disabled={!prev}
          onClick={() => prev && onPickStep(prev)}
          className="inline-flex h-7 items-center justify-center rounded-md px-2 text-[11px] font-semibold text-white/90 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:text-white/35 disabled:hover:bg-transparent"
        >
          ← Back
        </button>
        <button
          type="button"
          disabled={!next}
          onClick={() => next && onPickStep(next)}
          className="inline-flex h-7 items-center justify-center rounded-md bg-white/10 px-2 text-[11px] font-semibold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:bg-white/5 disabled:text-white/35"
        >
          Next →
        </button>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Exit Julie Sweet walkthrough"
          title="Exit walkthrough"
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-white/65 transition hover:bg-white/10 hover:text-white"
        >
          ×
        </button>
      </div>
    </div>
  )
}
