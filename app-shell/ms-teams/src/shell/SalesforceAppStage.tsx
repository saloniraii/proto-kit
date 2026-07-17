import { useEffect, useRef, useState } from 'react'
import { Menu, MenuItem, MenuList, MenuPopover, MenuTrigger } from '@fluentui/react-components'
import { Info20Regular, Share20Regular } from '@fluentui/react-icons'
import notificationsEmptyIllustration from '../assets/salesforce/notifications-empty-illustration.png'
import salesforceLogo from '../assets/salesforce/salesforce-logo.png'
import { AgentforceStage, type AgentforceAutoFlow } from './AgentforceStage'
import {
  SalesforceSalesStage,
  type ExternalPinnedSalesObject,
  type SalesObjectId,
} from './SalesforceSalesStage'
import type { SalesListLead, SalesListOpportunity } from './salesforceSalesData'
import {
  createNewOpportunityFromValues,
  createSalesListOpportunityFromPreview,
} from './salesforceSalesData'
import { NewRecordModal, type NewRecordObject } from './NewRecordModal'
import { SaveToast, type SaveToastState } from './SaveToast'
import type {
  AppNotification,
  SalesforceMvpAlertNotification,
  SalesforceWelcomeNotification,
} from './notificationPrototype'
import { SalesforceWelcomeChatGroup } from './SalesforceWelcomeChatGroup'
import { SalesforceMvpAlertChatGroup } from './SalesforceMvpAlertChatGroup'
import { SalesforceAppAgentforceChatPanel } from './SalesforceAppAgentforceChatPanel'
import { SalesforceTableauStage } from './SalesforceTableauStage'
import { TeamsComposerBar } from './TeamsComposerBar'

/**
 * Salesforce app tab IDs.
 *
 * `'chat'` was retired when Tableau alerts moved over to the
 * top-level Activity surface, but it's re-introduced for the
 * post-install Salesforce-bot welcome message (see {@link
 * SalesforceWelcomeChatGroup}).  The tab only appears when the
 * notifications stream contains at least one
 * `'salesforceWelcome'` item — for tenants that haven't installed
 * the Salesforce app the tab strip stays clean.
 */
export type SalesforceTabId =
  | 'sales'
  | 'tableauNext'
  | 'agentforce'
  | 'chat'
  | 'notifications'

type SalesforceTabDef = { id: SalesforceTabId; label: string }

/**
 * Base tab labels — renamed from `Sales` to `Lists` once the
 * surface evolved from a single-object stage into a
 * Salesforce-lists landing page (search + categories + rectangular
 * list rows) that mirrors the in-Slack Salesforce-lists pattern.
 * The internal id stays `'sales'` so existing routing,
 * `pinnedObject` deep links from Activity, and Sales-alert wiring
 * keep working — only the user-visible label changed.
 *
 * Order: `Lists` → `Agentforce` → `Tableau`.  `Lists` was moved
 * to the leading slot on Jun 19 so the Salesforce app's tab strip
 * reads "records-first, AI-second" rather than the original
 * "AI-first, records-second" — the seller's day-to-day landing is
 * record lists, with Agentforce sitting one tab over.  Active-tab
 * behaviour is unaffected: `'agentforce'` remains the default
 * landing for every variant deep-link and for the Agentforce •
 * Top 5 Leads demo flow (see `TeamsChrome.tsx`'s
 * `setSalesforceTab('agentforce')` call inside `onOpenAgentforce`).
 */
const BASE_TABS: SalesforceTabDef[] = [
  { id: 'sales', label: 'Lists' },
  { id: 'agentforce', label: 'Agentforce' },
  { id: 'tableauNext', label: 'Tableau' },
]

/**
 * New-chrome GA tab strip — same three surfaces as {@link BASE_TABS}
 * but with the middle label renamed from `Agentforce` to `Chat`.
 * The internal id stays `'agentforce'` so all existing routing,
 * Demo-Links deep links, and body-dispatch branches keep working —
 * only the visible label changed.
 *
 * Adoption timeline:
 *   - gadesign + productdesign  — Jul 6 late-afternoon
 *   - accenture                 — Jul 7 late-evening (row 41)
 *   - demo                      — Jul 7 late-evening (row 42, also
 *                                 gets the always-present
 *                                 `Notifications` 4th tab)
 * As of Jul 7 late-evening every GA-mode bundle uses this strip
 * instead of the legacy `BASE_TABS` (Agentforce-labeled), so the
 * `BASE_TABS` constant is effectively dead code on the shipping
 * bundles — kept intentionally so a future lens can opt back into
 * the legacy label by referencing it from the tab dispatch below.
 */
const BASE_TABS_RENAMED: SalesforceTabDef[] = [
  { id: 'sales', label: 'Lists' },
  { id: 'agentforce', label: 'Chat' },
  { id: 'tableauNext', label: 'Tableau' },
]

/**
 * "Notifications" tab — appended on top of {@link BASE_TABS} when
 * the Salesforce-bot welcome notification (or any future
 * Salesforce-surface notification stream) is live.  The internal
 * id stays `'chat'` so the existing routing / read-tracking wiring
 * keeps working — only the user-visible label was renamed from
 * "Chat" to "Notifications" so the tab reads accurately given the
 * surface is a notifications inbox, not a conversation pane.
 */
const CHAT_TAB: SalesforceTabDef = { id: 'chat', label: 'Notifications' }

/**
 * MVP-mode tab strip — the June MVP only ships two surfaces inside
 * the Salesforce app: a `Chat` welcome conversation and a
 * `Notifications` feed for the MVP Salesforce alerts.  Used when
 * {@link Props.releaseMode} is `'mvp'`; the full
 * {@link BASE_TABS} strip is suppressed.
 */
const MVP_TABS: SalesforceTabDef[] = [
  { id: 'chat', label: 'Chat' },
  { id: 'notifications', label: 'Notifications' },
]

type Props = {
  activeTab: SalesforceTabId
  onTabChange: (id: SalesforceTabId) => void
  /** Pass-through props for the embedded {@link SalesforceSalesStage}. */
  extraNewLeads?: SalesListLead[]
  salesAlertVisible?: boolean
  salesAlertAddedAt?: string
  onDismissSalesAlert?: () => void
  pinnedSalesObject?: ExternalPinnedSalesObject
  onPinnedSalesObjectConsumed?: () => void
  /**
   * Unread / "alert active" count rendered as a small red badge next
   * to the Sales tab label. Mirrors the AppRail badge style. Anything
   * \> 0 shows the badge; 0 hides it.
   */
  salesTabBadgeCount?: number
  /**
   * Pass-through to the embedded {@link AgentforceStage}. Fires
   * automatically 4 seconds after the agent delivers the
   * "do these all look correct?" ASSIGN_REPLY so
   * {@link TeamsChrome} can stage the Omega channel hand-off
   * (badge Activity + Chat) while the seller is still on the
   * assign step.
   */
  onAgentforceFlowComplete?: () => void
  /** Pass-through to the embedded {@link AgentforceStage}'s auto-flow prop. */
  pendingAgentforceAutoFlow?: AgentforceAutoFlow | null
  /** Pass-through callback for the same. */
  onAgentforceAutoFlowConsumed?: () => void
  /**
   * "Julie Sweet's Sweet Day" Scene 4 — host hook fired AFTER the
   * Confirm-pending-opportunity bubble's record has been promoted
   * into the local `prependedOpportunities` source.  Lets
   * {@link TeamsChrome} advance the walkthrough cursor to Scene
   * 5 (the Lists tab landing) without this stage needing to know
   * about the cursor.  Optional — omitting it keeps the
   * Confirm-click prepend behavior but skips the cursor advance.
   */
  onJulieSweetCreateOppConfirmed?: () => void
  /**
   * Bump-counter applied as the React `key` on the embedded
   * {@link AgentforceStage}. Bumping it forces a fresh remount so
   * the stage returns to the empty hero — used by every Demo Links
   * → Agentforce menu entry to guarantee the user always lands on
   * the canonical landing page regardless of prior conversation.
   */
  agentforceResetKey?: number
  /**
   * Full notifications list — only consumed for `'salesforceWelcome'`
   * items, which gate the visibility of the Chat tab and render its
   * body when active.  Other notification kinds are still routed
   * through the Activity / Sales surfaces (the Salesforce app does
   * not subscribe to them here).
   */
  notifications?: AppNotification[]
  /** Mark a `'salesforceWelcome'` notification as read on the
   *  Salesforce surface — fires when the user clicks the welcome
   *  CTA from inside the Chat tab. */
  onMarkNotificationRead?: (id: string, surface: 'activity' | 'salesforce') => void
  /**
   * Welcome chat group "Proceed to User Setup" CTA on the
   * install bubble — runs the same routing as the Demo Links
   * "User Setup • In Teams" entry: resets demo state, drops the
   * user on the Salesforce Chat tab with the loginPrompt
   * welcome bubble waiting, and flips the persona back to
   * Geeta.  Lets the admin → seller hand-off play out as a
   * single in-chat click without reaching for Demo Links again.
   */
  onProceedToUserSetup?: () => void
  /**
   * Welcome chat group "Log in to Salesforce" CTA on the
   * loginPrompt bubble — opens the {@link SalesforceLoginModal}
   * mounted at the chrome root.
   */
  onOpenSalesforceLogin?: () => void
  /**
   * Release-track mode picked from Demo Links.  `'mvp'` drops the
   * tab strip to a 2-tab `Chat` + `Notifications` layout (June
   * MVP scope); `'ga'` (default) renders the full Agentforce /
   * Sales / Tableau / Chat lineup.
   */
  releaseMode?: 'mvp' | 'ga'
  /**
   * When `true`, the Salesforce app → Chat tab swaps its welcome-
   * notification body for the {@link SalesforceAppAgentforceChatPanel}
   * — the MVP "Agentforce Chat • In Salesforce App" Demo Links
   * entry uses this flag to land the user on a Teams-style chat
   * surface running the same two-turn @agentforce workflow as the
   * NW Sales Team channel.  Also forces the Chat tab itself to be
   * visible regardless of whether any welcome notifications are
   * present in the stream.
   */
  salesforceAppAgentforceArmed?: boolean
  /**
   * Bump-counter applied as the React `key` on the embedded
   * {@link SalesforceAppAgentforceChatPanel}.  Bumping it forces a
   * fresh remount so the panel returns to an empty transcript with
   * `demoStep === 'before-pull-opportunities'` — used by the MVP
   * "Agentforce Chat • In Salesforce App" Demo Links entry to
   * guarantee a repeatable demo regardless of where in the flow
   * the previous run was abandoned.
   */
  salesforceAppAgentforceResetKey?: number
}

/* Object-singular labels surfaced in the save-confirmation toast
 * ("Lead saved", "Opportunity saved"). Kept inline here so the
 * toast wiring stays in one place. */
const RECORD_TYPE_LABELS: Record<NewRecordObject, string> = {
  account: 'Account',
  contact: 'Contact',
  lead: 'Lead',
  opportunity: 'Opportunity',
  task: 'Task',
}

/* Plural-to-singular mapping bridges the Sales tab's plural object
 * IDs (`accounts`/`leads`/...) over to the modal's singular type
 * keys (`account`/`lead`/...). Pulled into a constant so adding a
 * new object only requires updating this one map. */
const SALES_OBJECT_TO_NEW_RECORD: Record<SalesObjectId, NewRecordObject> = {
  accounts: 'account',
  contacts: 'contact',
  leads: 'lead',
  opportunities: 'opportunity',
}

/** Header V2 — Figma node 2831:80826 */
export function SalesforceAppStage({
  activeTab,
  onTabChange,
  extraNewLeads,
  salesAlertVisible,
  salesAlertAddedAt,
  onDismissSalesAlert,
  pinnedSalesObject,
  onPinnedSalesObjectConsumed,
  salesTabBadgeCount = 0,
  onAgentforceFlowComplete,
  pendingAgentforceAutoFlow,
  onAgentforceAutoFlowConsumed,
  onJulieSweetCreateOppConfirmed,
  agentforceResetKey,
  notifications,
  onMarkNotificationRead,
  onProceedToUserSetup,
  onOpenSalesforceLogin,
  releaseMode = 'ga',
  salesforceAppAgentforceArmed = false,
  salesforceAppAgentforceResetKey,
}: Props) {
  const formattedSalesBadge =
    salesTabBadgeCount > 9 ? '9+' : salesTabBadgeCount > 0 ? String(salesTabBadgeCount) : ''

  /*
   * Welcome notifications gate the Chat tab.  The tab strip stays
   * clean (Agentforce / Sales / Tableau only) until the user
   * finishes the Admin Setup → Teams install flow; once a welcome
   * lands, Chat appears as the rightmost tab and the badge tracks
   * the unread count for the Salesforce surface specifically.
   */
  const welcomeNotifications = (notifications ?? []).filter(
    (n): n is SalesforceWelcomeNotification => n.kind === 'salesforceWelcome',
  )
  const mvpAlertNotifications = (notifications ?? []).filter(
    (n): n is SalesforceMvpAlertNotification => n.kind === 'salesforceMvpAlert',
  )
  /*
   * `showChatTab` opens the Chat tab on either of two triggers:
   *   1. A `salesforceWelcome` notification has landed (the
   *      canonical post-install path that introduces the bot).
   *   2. The MVP "Agentforce Chat • In Salesforce App" Demo Links
   *      entry armed `salesforceAppAgentforceArmed` — the demoer
   *      lands directly on the Chat surface running the
   *      @agentforce workflow without needing to walk through the
   *      install / login welcome path first.
   */
  const showChatTab = welcomeNotifications.length > 0 || salesforceAppAgentforceArmed
  const unreadWelcomeCount = welcomeNotifications.filter((n) => !n.read.salesforce).length
  const formattedChatBadge =
    unreadWelcomeCount > 9 ? '9+' : unreadWelcomeCount > 0 ? String(unreadWelcomeCount) : ''
  const unreadMvpAlertCount = mvpAlertNotifications.filter((n) => !n.read.salesforce).length
  const formattedNotificationsBadge =
    unreadMvpAlertCount > 9 ? '9+' : unreadMvpAlertCount > 0 ? String(unreadMvpAlertCount) : ''
  /*
   * `tabs` — which tab defs to render:
   *   - MVP mode → MVP_TABS (Chat / Notifications only)
   *   - GA mode  → BASE_TABS_RENAMED (Lists / Chat / Tableau),
   *     with the trailing `Notifications` tab (`CHAT_TAB`)
   *     appended when a welcome notification is live
   *     (`showChatTab`).
   */
  const showNotificationsTab = showChatTab
  const tabs: SalesforceTabDef[] =
    releaseMode === 'mvp'
      ? MVP_TABS
      : showNotificationsTab
        ? [...BASE_TABS_RENAMED, CHAT_TAB]
        : BASE_TABS_RENAMED

  /*
   * MVP-mode strict-tabs guard.  If the user lands in MVP mode
   * while `activeTab` is set to a surface that isn't in the
   * MVP tab strip (`chat` / `notifications`), auto-route them to
   * the canonical MVP landing tab (`chat`) so the body doesn't
   * blank out.  Runs as an effect so the parent owns `activeTab`;
   * the local render reads the up-to-date value on the next frame.
   */
  useEffect(() => {
    if (releaseMode !== 'mvp') return
    const validIds: readonly SalesforceTabId[] = ['chat', 'notifications']
    if (validIds.includes(activeTab)) return
    onTabChange('chat')
  }, [releaseMode, activeTab, onTabChange])

  /*
   * New Record modal state lives at the app-stage level so the same
   * modal instance can be opened from three places: the `+` tab-
   * actions menu (`Add Record`), the Sales tab's per-listview
   * overflow menu (`Add Account/Contact/Lead/Opportunity`), and the
   * Agentforce listview cards' overflow menu (`Add Lead/Opportunity`).
   * `modalDefault` lets the caller pre-select an object so the
   * Agentforce / Sales entry points skip the type-picker step.
   */
  const [modalOpen, setModalOpen] = useState(false)
  const [modalDefault, setModalDefault] = useState<NewRecordObject | undefined>(undefined)
  const [toast, setToast] = useState<SaveToastState | null>(null)
  /*
   * Newly saved opportunities are prepended to the Agentforce
   * "Pull all of my open opportunities" adaptive card so the user
   * can see the just-saved record land at the top of the list (the
   * canonical Salesforce sort-by-most-recently-modified behavior).
   * Held here — not inside `AgentforceStage` — because the save
   * flow originates from the shared `NewRecordModal` mounted in
   * this stage; threading the state UP would require duplicating
   * the modal across every host that can open it.
   */
  const [prependedOpportunities, setPrependedOpportunities] = useState<
    SalesListOpportunity[]
  >([])
  /*
   * Brief "reloading…" overlay shown over the Agentforce
   * opportunities listview card after a save — mirrors the
   * Salesforce Lightning "list view is refreshing" affordance.
   * Cleared after RELOAD_MS so the toast lands just as the new
   * row appears at the top.
   */
  const [isOpportunityListReloading, setIsOpportunityListReloading] = useState(false)
  const reloadTimerRef = useRef<number | null>(null)

  const openNewRecordModal = (object?: NewRecordObject) => {
    setModalDefault(object)
    setModalOpen(true)
  }
  const closeNewRecordModal = () => {
    setModalOpen(false)
  }
  const handleRecordSaved = (
    object: NewRecordObject,
    label: string,
    values: Record<string, string>,
  ) => {
    setModalOpen(false)

    const toastPayload: SaveToastState = {
      id: Date.now(),
      title: `${RECORD_TYPE_LABELS[object]} saved`,
      description: label
        ? `${label} has been added to Salesforce.`
        : `New ${RECORD_TYPE_LABELS[object].toLowerCase()} has been added to Salesforce.`,
    }

    /*
     * Opportunity saves are the only object surfaced inline on the
     * Agentforce listview today, so the reload-and-prepend dance
     * is scoped to that case.  Everything else goes straight to
     * the toast (no listview to refresh).
     */
    if (object === 'opportunity') {
      const newRecord = createNewOpportunityFromValues(values)
      setIsOpportunityListReloading(true)
      if (reloadTimerRef.current !== null) {
        window.clearTimeout(reloadTimerRef.current)
      }
      reloadTimerRef.current = window.setTimeout(() => {
        setPrependedOpportunities((prev) => [newRecord, ...prev])
        setIsOpportunityListReloading(false)
        setToast(toastPayload)
        reloadTimerRef.current = null
      }, 800)
      return
    }

    setToast(toastPayload)
  }

  /* Always clear the reload timer on unmount so a fast tab swap
   * mid-reload doesn't fire a stale state update. */
  useEffect(() => {
    return () => {
      if (reloadTimerRef.current !== null) {
        window.clearTimeout(reloadTimerRef.current)
      }
    }
  }, [])

  return (
    <main
      className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white"
      data-name="MainStage-Salesforce"
      data-node-id="2831:80826"
    >
      {/*
        Header layout: the outer shell stays `items-stretch` so
        tab buttons can stretch to the full 52px header height;
        interior wrappers (`items-center` on the logo div +
        title/tabs div) center the boxed logo, `Salesforce`
        `<h1>`, and tab labels on the same horizontal centerline.
        Tab buttons themselves are `h-full flex-col` with a
        `flex-1` text row that vertically centers the label in the
        remaining space and an underline slot pinned at the button
        bottom (= header bottom, right above the border) — matches
        the Fluent app-header reference shipped by design.
      */}
      <header className="relative flex min-h-[52px] shrink-0 items-stretch border-b border-[#f0f0f0] bg-white pr-3 pl-4 sm:pr-4">
        <div className="flex shrink-0 items-center pr-2" aria-hidden>
          {/*
           * Wrap the Salesforce cloud mark in a chamfered
           * grey-stroke square (transparent fill — `size-9` =
           * 36×36).  Reads the mark as a first-class app chip,
           * echoing how Teams surfaces app icons inside a
           * rounded-square container.  The logo itself renders at
           * `h-5` (20px) with `w-auto` + `object-contain` so its
           * native ~1.4:1 aspect ratio is preserved (no
           * distortion) — a 20px-tall render lands ~28px wide
           * inside the 36×36 box, giving ~4px of horizontal
           * padding + 8px of vertical padding.  Uneven padding is
           * expected for a wordmark asset in a square container;
           * centering keeps the composition balanced.
           */}
          <div className="flex size-9 items-center justify-center rounded-md border border-[#d1d1d1] bg-transparent">
            <img
              src={salesforceLogo}
              alt=""
              aria-hidden
              draggable={false}
              className="h-5 w-auto shrink-0 select-none object-contain"
            />
          </div>
        </div>

        <div className="flex min-w-0 flex-1 items-center gap-[18px]">
          <h1 className="shrink-0 text-xl font-bold leading-7 tracking-tight text-[#242424]">
            Salesforce
          </h1>

          <nav
            className="flex h-full min-w-0 flex-1 items-stretch gap-[18px]"
            aria-label="Salesforce app tabs"
            role="tablist"
          >
            {tabs.map((t) => {
              const selected = activeTab === t.id
              const salesBadge = t.id === 'sales' && formattedSalesBadge !== ''
              const chatBadge = t.id === 'chat' && formattedChatBadge !== ''
              const notifBadge = t.id === 'notifications' && formattedNotificationsBadge !== ''
              const badgeLabel = salesBadge
                ? formattedSalesBadge
                : chatBadge
                ? formattedChatBadge
                : notifBadge
                ? formattedNotificationsBadge
                : ''
              const showBadge = badgeLabel !== ''
              const ariaCount = salesBadge
                ? salesTabBadgeCount
                : chatBadge
                ? unreadWelcomeCount
                : notifBadge
                ? unreadMvpAlertCount
                : 0
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-label={showBadge ? `${t.label}, ${ariaCount} new` : undefined}
                  onClick={() => onTabChange(t.id)}
                  /*
                   * Tab fills the full 52px header height (`h-full`,
                   * parent nav inherits from the stretched header
                   * shell).  Two flex-col rows: the text row uses
                   * `flex-1` to occupy all remaining vertical space
                   * and vertically centers the label; the underline
                   * row lands naturally at the button bottom =
                   * header bottom.
                   */
                  className="group flex h-full flex-col items-stretch"
                >
                  <span className="flex flex-1 items-center justify-center gap-1.5 px-0.5">
                    <span
                      className={`whitespace-nowrap text-sm leading-5 ${
                        selected
                          ? 'font-semibold text-[#242424]'
                          : 'font-normal text-[#616161] hover:text-[#242424]'
                      }`}
                    >
                      {t.label}
                    </span>
                    {showBadge ? (
                      <span
                        className="inline-flex min-w-[18px] items-center justify-center rounded-full bg-teams-badge px-1 py-0.5 text-[10px] font-bold leading-none text-white"
                        aria-hidden
                      >
                        {badgeLabel}
                      </span>
                    ) : null}
                  </span>
                  <span
                    className="flex h-0.5 w-full justify-center"
                    aria-hidden
                  >
                    <span
                      className={`h-full w-full rounded-t-sm ${selected ? 'bg-[#5b5fc7]' : 'bg-transparent'}`}
                    />
                  </span>
                </button>
              )
            })}
            {/*
              "+" tab-actions menu (Add Record / Apps) was retired —
              tab-strip stays clean.  The same New-Record flow is
              still reachable from the Sales tab's per-listview
              primary CTA (e.g. "+ Add Lead").
            */}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-0.5 self-center pt-2 pb-1.5">
          <SalesforceAppMoreMenu />
        </div>
      </header>

      {activeTab === 'sales' ? (
        <SalesforceSalesStage
          extraNewLeads={extraNewLeads}
          salesAlertVisible={salesAlertVisible}
          salesAlertAddedAt={salesAlertAddedAt}
          onDismissSalesAlert={onDismissSalesAlert}
          pinnedObject={pinnedSalesObject}
          onPinnedObjectConsumed={onPinnedSalesObjectConsumed}
          onRequestAddRecord={(salesObject) =>
            openNewRecordModal(SALES_OBJECT_TO_NEW_RECORD[salesObject])
          }
        />
      ) : activeTab === 'agentforce' ? (
        <AgentforceStage
          key={agentforceResetKey ?? 0}
          onAgentforceFlowComplete={onAgentforceFlowComplete}
          pendingAutoFlow={pendingAgentforceAutoFlow}
          onAutoFlowConsumed={onAgentforceAutoFlowConsumed}
          onRequestAddRecord={openNewRecordModal}
          extraNewOpportunities={prependedOpportunities}
          isOpportunityListReloading={isOpportunityListReloading}
          /*
           * "Julie Sweet's Sweet Day" Scene 4 — promote the
           * Agentforce-drafted opportunity preview to the shared
           * `prependedOpportunities` source (so the new row
           * appears at the top of every Opportunities listview),
           * then hand off to the host so it can advance the
           * walkthrough cursor to Scene 5.  No "reloading…" beat
           * here — the walkthrough lands the new record
           * immediately rather than mirroring the
           * NewRecordModal save's brief refresh affordance, which
           * would feel out of place after a chat-side Confirm.
           */
          onConfirmPendingOpportunity={(preview) => {
            setPrependedOpportunities((prev) => [
              createSalesListOpportunityFromPreview(preview),
              ...prev,
            ])
            onJulieSweetCreateOppConfirmed?.()
          }}
        />
      ) : activeTab === 'tableauNext' ? (
        /*
         * Tableau tab body — Tableau Pulse home mock mirroring the
         * reference build at
         *   https://git.soma.salesforce.com/pages/nmenahem/teams-MsftTeams-prototype/full/
         *
         * As of Jul 7 afternoon this branch renders on EVERY variant
         * whose tab strip includes `tableauNext` — that's accenture,
         * demo, pilot, gadesign, productdesign.  mvpdesign's MVP_TABS
         * doesn't include `tableauNext` so the branch never fires
         * there (implicit exclusion, no extra guard needed).  The
         * prior `(isPilotBundle || isGaNewChromeBundle)` bundle-
         * guard was retired in the Jul 7 afternoon parity pass —
         * SalesforceTableauStage is variant-agnostic in its render
         * tree (see the PARITY CONTRACT block in
         * `SalesforceTableauStage.tsx`), so mounting it on every
         * `tableauNext` route guarantees pixel-identical output
         * across the five bundles.
         *
         * `userName` reads "Geeta" (matches the seller persona
         * wired via `TeamsChrome`'s `currentUser` state).  Threading
         * the name as a prop rather than inlining it inside
         * `SalesforceTableauStage` keeps the parity contract intact —
         * the value lives here, at the callsite, not inside the
         * shared stage.
         */
        <SalesforceTableauStage userName="Geeta" />
      ) : activeTab === 'notifications' ? (
        <SalesforceNotificationsTab
          mvpAlertNotifications={mvpAlertNotifications}
          onCtaClick={(notifId) => {
            /* Mark read on both surfaces so the AppRail badges +
               the in-stage tab badge clear together — the demo
               story is "you saw the alert here, dismiss it
               everywhere". */
            onMarkNotificationRead?.(notifId, 'salesforce')
            onMarkNotificationRead?.(notifId, 'activity')
          }}
        />
      ) : activeTab === 'chat' && salesforceAppAgentforceArmed ? (
        /*
         * MVP "Agentforce Chat • In Salesforce App" Demo Links
         * entry — replace the welcome-bubble feed with the
         * Agentforce chat surface (Teams composer + scripted
         * two-turn @agentforce workflow).  Keyed on the host-
         * provided reset counter so re-firing the same Demo
         * Links entry returns the panel to an empty transcript.
         */
        <SalesforceAppAgentforceChatPanel
          key={salesforceAppAgentforceResetKey ?? 0}
        />
      ) : activeTab === 'chat' ? (
        <SalesforceChatTab
          welcomeNotifications={welcomeNotifications}
          /*
           * MVP + Pilot bundles paint a Teams-style composer bar
           * at the bottom of the Chat tab so the welcome-message
           * pane reads as a real chat surface (matches the
           * Omega/Pinnacle channel affordance).  The composer is
           * visual-only today — send just clears the draft — but
           * gives the tab the same authoring vocabulary the rest
           * of Teams uses.  Suppressed in GA/Post-GA where the
           * Chat tab is a transient User-Setup read surface
           * rather than a chat destination.
           */
          showComposer={releaseMode === 'mvp'}
          onCtaClick={(notif) => {
            /*
             * Primary-CTA dispatcher.  Two of the three welcome
             * bubbles carry a primary CTA today:
             *
             *   install        → pivot out of Teams into Salesforce
             *                    Go (Figma destination).
             *   loginPrompt    → open the in-app Salesforce login
             *                    modal (handled at the chrome
             *                    root in {@link TeamsChrome}).
             *   loginComplete  → no CTA — bubble reads as a
             *                    static confirmation message.
             *                    Case kept for type-safety on
             *                    the discriminator; it won't
             *                    fire today since the renderer
             *                    skips the button row entirely.
             *
             * Mark the welcome notif read on click so the Chat-tab
             * badge clears the moment the user acts on the bubble.
             */
            onMarkNotificationRead?.(notif.id, 'salesforce')
            switch (notif.welcomeKind) {
              case 'install':
                /* "Proceed to User Setup" — hand the demo off
                   from the admin to the seller without leaving
                   the chat surface.  Falls back to the Sales
                   tab if the host hasn't wired the User Setup
                   action (defensive). */
                if (onProceedToUserSetup) {
                  onProceedToUserSetup()
                } else {
                  onTabChange('sales')
                }
                break
              case 'loginPrompt':
                onOpenSalesforceLogin?.()
                break
              case 'loginComplete':
                /* No CTA on this bubble today; case kept for
                   exhaustive-switch safety on welcomeKind. */
                break
            }
          }}
          onSecondaryCtaClick={(notif) => {
            /*
             * No welcome variant ships a secondary CTA today.
             * Kept as a defensive read-mark in case a future
             * bubble adopts the slot.
             */
            onMarkNotificationRead?.(notif.id, 'salesforce')
          }}
        />
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 bg-teams-surface-strong p-8 text-center">
          <p className="text-sm font-semibold text-teams-text-primary">{tabs.find((t) => t.id === activeTab)?.label}</p>
          <p className="max-w-sm text-sm text-teams-text-secondary">
            Placeholder in the prototype. Connect Sales Cloud, Tableau, or Agentforce when ready.
          </p>
        </div>
      )}

      <NewRecordModal
        open={modalOpen}
        defaultObject={modalDefault}
        onClose={closeNewRecordModal}
        onSaved={handleRecordSaved}
      />
      <SaveToast toast={toast} onDismiss={() => setToast(null)} />
    </main>
  )
}

/**
 * Salesforce app → Notifications tab body (MVP mode only).
 * Renders a stack of {@link SalesforceMvpAlertChatGroup} cards,
 * one per MVP Salesforce alert in the notifications stream.
 * Layout mirrors {@link SalesforceChatTab} so the two MVP tabs
 * read as a consistent pair.
 */
function SalesforceNotificationsTab({
  mvpAlertNotifications,
  onCtaClick,
}: {
  mvpAlertNotifications: SalesforceMvpAlertNotification[]
  onCtaClick: (notifId: string) => void
}) {
  if (mvpAlertNotifications.length === 0) {
    return (
      /*
       * Empty state — periwinkle sprout illustration above a
       * two-line headline.  Anchored toward the top of the tab
       * (pt-20 ≈ 80px) rather than vertically centered, matching
       * the Figma reference (node 59787-82811) where the
       * illustration sits in the upper third of the canvas
       * rather than the dead-center of the available space.
       *
       * Horizontal centering stays (`items-center` + `text-center`)
       * so the composition still reads as a focused spotlight; only
       * the vertical anchor changes.
       */
      <div className="flex flex-1 flex-col items-center bg-white px-8 pt-20 text-center">
        <NotificationsEmptyStateIllustration />
        <p className="mt-6 max-w-[260px] text-[14px] font-semibold leading-5 text-[#242424]">
          Salesforce Notifications will appear on your Activity bell
        </p>
      </div>
    )
  }
  /* Oldest at the bottom of the feed (matching the Chat tab's
     bottom-anchored chat-stream layout). */
  const ordered = [...mvpAlertNotifications].sort((a, b) => a.createdAt - b.createdAt)
  return (
    <div className="flex min-h-0 flex-1 flex-col bg-white">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex min-h-full max-w-[820px] flex-col justify-end px-6 pt-10 pb-6 sm:px-8">
          <div className="space-y-6">
            {ordered.map((notification) => (
              <SalesforceMvpAlertChatGroup
                key={notification.id}
                notification={notification}
                onCtaClick={onCtaClick}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Periwinkle-blue empty-state illustration for the Salesforce
 * Notifications tab.  Two-tone soft-blue spot illustration
 * (mountains + clouds + sparkle accents) shipped as the
 * source PNG at `notifications-empty-illustration.png`.
 *
 * The asset has a transparent background so the same single
 * file reads correctly against both the Teams light surface
 * (#FFFFFF) and the Teams dark surface (#1F1F1F) without
 * needing per-theme swaps; sparkle stars + cloud silhouettes
 * use light-to-mid blue tones (#bcd0ff → #5b76f5) that retain
 * AA contrast on either backdrop.
 *
 * Rendered as the source PNG (scaled down via CSS) rather than
 * an inline SVG re-trace — the asset is the brand-approved
 * illustration, so we ship the file directly to avoid drift
 * between code and design source.
 *
 * `max-w-[220px] w-full h-auto` lets the illustration scale
 * down on narrow viewports while keeping its natural aspect
 * ratio.  `object-contain` is the safety net in case a host
 * ever forces a fixed-height container.
 */
function NotificationsEmptyStateIllustration() {
  return (
    <img
      src={notificationsEmptyIllustration}
      alt=""
      aria-hidden
      draggable={false}
      className="h-auto w-full max-w-[220px] shrink-0 select-none object-contain"
    />
  )
}

/**
 * Salesforce app → Chat tab body.  Renders the post-install
 * welcome conversation (one stacked
 * {@link SalesforceWelcomeChatGroup} per welcome notification) as
 * a vertically-scrolling pane that bottom-aligns the messages —
 * matching the chat-stream affordance the attached screenshot is
 * patterned after (timestamp pinned above the message bubble,
 * conversation drops in from the bottom of an otherwise-empty
 * canvas).
 */
/**
 * Salesforce app → Chat tab body — bottom-anchored stream of
 * welcome-message chat groups.  Exported (Jul 8 3:46 PM PST) so
 * the Pilot Activity Bell right pane can mount the same body
 * when the seller clicks the "Chat" mirror tab on that
 * surface (see {@link ActivityStage}'s Pilot Chat / Tableau
 * mirror-tab routing block).  On the Salesforce app itself the
 * callsite is the `activeTab === 'chat'` render branch above.
 */
export function SalesforceChatTab({
  welcomeNotifications,
  onCtaClick,
  onSecondaryCtaClick,
  showComposer = false,
}: {
  welcomeNotifications: SalesforceWelcomeNotification[]
  onCtaClick: (notification: SalesforceWelcomeNotification) => void
  onSecondaryCtaClick?: (notification: SalesforceWelcomeNotification) => void
  /**
   * When `true`, mount a bottom-anchored {@link TeamsComposerBar}
   * below the welcome-message transcript.  MVP + Pilot bundles set
   * this so the Chat tab reads as a real Teams chat destination
   * (matches Omega / Pinnacle channel composer chrome).  The
   * composer is visual-only today — send clears the draft without
   * posting into the transcript — since the welcome-message stream
   * is intentionally read-only (system-authored bubbles from the
   * Salesforce bot).
   */
  showComposer?: boolean
}) {
  /*
   * Composer draft state lives on the Chat-tab wrapper so the
   * textarea's controlled value keeps working across scroll/tab
   * swaps.  Send handler is a no-op that just clears the draft —
   * see prop docstring.
   */
  const [composerDraft, setComposerDraft] = useState('')

  if (welcomeNotifications.length === 0) {
    /* Render-side guard.  The Chat tab itself only mounts when
       there is at least one welcome (see `showChatTab` above),
       but keep this defensive fallback so an empty list never
       crashes the stage during a transition. */
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 bg-white p-8 text-center">
        <p className="text-sm font-semibold text-teams-text-primary">No messages yet</p>
        <p className="max-w-sm text-sm text-teams-text-secondary">
          Salesforce will post a message here once your admin connects the app.
        </p>
      </div>
    )
  }

  /*
   * Sort ascending so the oldest welcome (the install one) sits
   * at the bottom of the conversation just above the latest
   * arrival — matches the bottom-anchored chat-stream layout in
   * the Figma screenshot.
   */
  const ordered = [...welcomeNotifications].sort((a, b) => a.createdAt - b.createdAt)
  /*
   * End User Setup flow disables the `loginPrompt` bubble's
   * "Log in to Salesforce" CTA once the sibling `loginComplete`
   * "You're all set!" bubble has landed — login already
   * succeeded, so replaying the modal would just confuse the
   * demo.  Computed once per render rather than per bubble so
   * the lookup is O(N) total instead of O(N²).
   */
  const hasLoginComplete = ordered.some((n) => n.welcomeKind === 'loginComplete')
  return (
    <div className="flex min-h-0 flex-1 flex-col bg-white">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex min-h-full max-w-[820px] flex-col justify-end px-6 pt-10 pb-6 sm:px-8">
          <div className="space-y-6">
            {ordered.map((notification) => (
              <SalesforceWelcomeChatGroup
                key={notification.id}
                notification={notification}
                onCtaClick={onCtaClick}
                onSecondaryCtaClick={onSecondaryCtaClick}
                ctaDisabled={
                  notification.welcomeKind === 'loginPrompt' && hasLoginComplete
                }
              />
            ))}
          </div>
        </div>
      </div>
      {showComposer ? (
        <div className="shrink-0 border-t border-teams-border-subtle bg-white px-5 pt-2 pb-3">
          <TeamsComposerBar
            draft={composerDraft}
            setDraft={setComposerDraft}
            onSend={() => setComposerDraft('')}
          />
        </div>
      ) : null}
    </div>
  )
}

/**
 * "More options" overflow menu in the Salesforce app header. Per
 * the Teams app-bar pattern, this collapses About / Share-app
 * destinations into a single trigger anchored to the right edge of
 * the header.
 */
function SalesforceAppMoreMenu() {
  return (
    <Menu positioning={{ position: 'below', align: 'end' }}>
      <MenuTrigger disableButtonEnhancement>
        <button
          type="button"
          aria-label="More options"
          className="flex size-9 shrink-0 items-center justify-center rounded-md text-teams-icon hover:bg-black/[0.04] active:bg-black/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand [&_svg]:text-[#242424]"
        >
          <svg className="size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <circle cx="6" cy="12" r="1.75" />
            <circle cx="12" cy="12" r="1.75" />
            <circle cx="18" cy="12" r="1.75" />
          </svg>
        </button>
      </MenuTrigger>
      <MenuPopover>
        <MenuList>
          <MenuItem icon={<Info20Regular />}>About</MenuItem>
          <MenuItem icon={<Share20Regular />}>Share app</MenuItem>
        </MenuList>
      </MenuPopover>
    </Menu>
  )
}
