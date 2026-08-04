import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ShellNavId } from './nav'
import type {
  AppNotification,
  FakeActivityNotification,
  FakeActivityPriorMessage,
} from './notificationPrototype'
import { formatNotificationTime } from './notificationPrototype'
import { SalesforceChatDeliverySkeleton, SalesforceChatMessageGroup } from './SalesforceChatMessageGroup'
import { SalesLeadsChatMessageGroup } from './SalesLeadsChatMessageGroup'
import { SalesforceWelcomeChatGroup } from './SalesforceWelcomeChatGroup'
import { SalesforceMvpAlertChatGroup } from './SalesforceMvpAlertChatGroup'
import { OpportunityCloseAlertChatGroup } from './OpportunityCloseAlertChatGroup'
import type { SalesforceLeadCard, SalesforceOpportunityCard } from './chatTypes'
import { SalesforceLeadDetailPanel } from './SalesforceLeadDetailPanel'
import { SalesforceOpportunityDetailPanel } from './SalesforceOpportunityDetailPanel'
import { applyLeadPatch, applyOpportunityPatch } from './recordPatchMergers'
import type { SalesforceCardActionId } from './TableauSalesforceAdaptiveCard'
import sfConnectorAppIcon from '../assets/salesforce/sf-connector-app-icon.png'
import salesforceCloud from '../assets/salesforce/sf-icon.png'
/*
 * MVP + Pilot bundles render the Activity right-pane header for
 * Salesforce notifications as a pixel-mirror of the Salesforce app
 * header (boxed logo → "Salesforce" h1 → Chat / Notifications tab
 * strip).  Pulls the same wordmark asset `SalesforceAppStage` uses
 * so both surfaces stay chrome-identical.
 */
import salesforceLogo from '../assets/salesforce/salesforce-logo.png'

type Props = {
  notifications: AppNotification[]
  simulateLoading: boolean
  deliveryStampAt: number | null
  onMarkRead: (id: string) => void
  onNavigate: (target: ShellNavId, chatId?: string) => void
  /**
   * Mirrors the selection emitted by the {@link PrimaryRail}.  When
   * set, the matching notification's container in the right pane
   * scrolls into view and lights up a 6-second pale-yellow
   * highlight before fading back to transparent — telegraphs to
   * the seller which alert the rail click just opened.
   */
  selectedNotificationId?: string | null
  /**
   * Welcome chat group "Proceed to User Setup" CTA on the install
   * bubble — runs the User Setup workflow at the chrome root in
   * {@link TeamsChrome} so the admin hand-off lands the seller on
   * the Salesforce app's Chat tab with the loginPrompt bubble
   * waiting.
   */
  onProceedToUserSetup?: () => void
}

export function ActivityStage({
  notifications,
  simulateLoading,
  deliveryStampAt,
  onMarkRead,
  onNavigate,
  onProceedToUserSetup,
  selectedNotificationId = null,
}: Props) {
  /*
   * `cardInlineEdit` — the close-alert card swaps the right-rail
   * click-through for per-field inline editing.  `gadesign` always
   * ships the GA scope, so this is unconditionally `true`.
   */
  const cardInlineEdit = true
  /*
   * `mirrorTabs` — the Salesforce-mirror header's tab-strip
   * descriptor, matching the Salesforce app's `BASE_TABS_RENAMED`
   * + `CHAT_TAB` strip (Chat / Tableau / Notifications).  Tabs are
   * visual-only mirrors — clicking them doesn't navigate because
   * the Activity right pane is a read surface, not a routing
   * surface (the SF app itself is the canonical destination).
   * `Notifications` is the de-facto active tab since the seller
   * landed here FROM the Salesforce Notifications rail feed.
   */
  const mirrorTabs: ReadonlyArray<{ label: string; active: boolean }> = [
    { label: 'Chat', active: false },
    { label: 'Tableau', active: false },
    { label: 'Notifications', active: true },
  ]

  const activityItems = useMemo(
    () => notifications.filter((n) => n.surfaces.includes('activity')),
    [notifications],
  )

  const scrollRef = useRef<HTMLDivElement>(null)
  const prevCountRef = useRef(0)
  const [leadDetail, setLeadDetail] = useState<SalesforceLeadCard | null>(null)
  /*
   * Opportunity right-rail panel — opens when the user clicks the
   * embedded record-summary card inside an
   * {@link OpportunityCloseAlertChatGroup} (Julie Sweet's Sweet
   * Day Scene 1).  Independent of the Lead panel so the two can't
   * collide; opening one closes the other to keep a single panel
   * docked at a time.
   */
  const [opportunityDetail, setOpportunityDetail] =
    useState<SalesforceOpportunityCard | null>(null)
  /*
   * Persistent override map keyed by Opportunity `id`.  Every
   * inline edit the user commits inside the side panel projects
   * into this map (via the panel's `onLiveEdit` firehose) so the
   * sibling close-alert card next to the panel reflects the new
   * value immediately — without waiting for the panel's
   * "Confirm changes" handshake, and without losing the edit when
   * the panel closes and re-opens.  `applyOpportunityPatch` merges
   * the override on top of the source notification's frozen
   * opportunity payload at render time so the alert card and the
   * panel both read from the same effective record.
   */
  const [opportunityOverrides, setOpportunityOverrides] = useState<
    Record<string, Record<string, string>>
  >({})

  function getEffectiveOpportunity(
    base: SalesforceOpportunityCard,
  ): SalesforceOpportunityCard {
    const patch = opportunityOverrides[base.id]
    if (!patch) return base
    return applyOpportunityPatch(base, patch)
  }
  /*
   * The legacy Chat / Salesforce Notifications tab pivot is gone
   * (Jun 24 Phase 2 cascade).  New MVP alerts and Tableau / Sales
   * notifications still arrive normally — the host calls
   * `setSelectedNotificationId(n.id)` on every push, so the per-
   * message reader auto-pivots to the freshly arrived card via
   * the rail-selection wiring below without a separate tab.
   */

  /*
   * Single-message reader (Jun 24 Activity-feed rework, Phase 2
   * cascade) — every variant's right pane now narrows to JUST
   * the rail-selected notification instead of the legacy
   * chronological feed.  Clicking a rail row swaps the right
   * pane to that one message; the host's
   * `effectiveSelectedNotificationId` always resolves to a
   * non-null id whenever the rail has at least one row, so
   * this falls back to the last (newest) item naturally on
   * first load.  When the rail is empty `selectedNotification`
   * stays `null` and the existing empty state paints.
   */
  const selectedNotification =
    activityItems.find((n) => n.id === selectedNotificationId) ?? null

  /*
   * Items shown in the right pane — single-message reader on
   * every variant (Phase 2 cascade).  The container still uses
   * the same scroll wrapper as the legacy feed so the existing
   * auto-scroll + selection-driven highlight logic stays intact.
   */
  const visibleItems = selectedNotification ? [selectedNotification] : []

  /*
   * Header descriptor for the right-pane reader.  Derives the
   * avatar element + tab label set from the currently-selected
   * notification so the header reads as the same artifact as
   * the selected rail row.
   *
   *   - Any Salesforce-kind notification (legacy MVP / close /
   *     tableau / sales / welcome, or a `fakeActivity` with
   *     `appKind: 'salesforce'`) → SF connector tile + single
   *     "Salesforce Notifications" tab.
   *   - `fakeActivity` with `appKind: 'app'` → square colored
   *     letter tile + "Posts / Files / Wiki" tab strip (mimics
   *     a Teams app pane).
   *   - `fakeActivity` with `appKind: 'channel'` → round
   *     colored letter avatar + "Posts / Files / Wiki" tab
   *     strip (mimics a Teams channel pane).
   *
   * Falls back to the Salesforce descriptor when nothing is
   * selected so the empty state still paints under a consistent
   * header.
   */
  const selectedHeaderDescriptor = (() => {
    const n = selectedNotification
    if (n && n.kind === 'fakeActivity') {
      if (n.avatar.appKind === 'app') {
        return {
          kind: 'app' as const,
          avatar: (
            <span
              aria-hidden
              className={`flex size-7 shrink-0 items-center justify-center rounded-md text-[12px] font-semibold leading-none ${n.avatar.tintClass}`}
            >
              {n.avatar.appLetter}
            </span>
          ),
          tabs: ['Posts', 'Files', 'Wiki'] as const,
        }
      }
      if (n.avatar.appKind === 'channel') {
        return {
          kind: 'channel' as const,
          avatar: (
            <span
              aria-hidden
              className={`flex size-7 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold leading-none ${n.avatar.tintClass}`}
            >
              {n.avatar.channelLetter}
            </span>
          ),
          tabs: ['Posts', 'Files', 'Wiki'] as const,
        }
      }
    }
    return {
      kind: 'salesforce' as const,
      avatar: (
        <img
          src={sfConnectorAppIcon}
          alt="Salesforce"
          draggable={false}
          className="size-7 shrink-0 select-none object-contain"
        />
      ),
      tabs: ['Salesforce Notifications'] as const,
    }
  })()

  useLayoutEffect(() => {
    const root = scrollRef.current
    if (!root) return
    const count = visibleItems.length + (simulateLoading ? 1 : 0)
    if (count > prevCountRef.current) {
      requestAnimationFrame(() => { root.scrollTop = root.scrollHeight })
    }
    prevCountRef.current = count
  }, [visibleItems.length, simulateLoading])

  /*
   * Selection-driven highlight + scroll-into-view.
   *
   * When the rail emits `onSelectNotification(id)`, the host
   * updates `selectedNotificationId` and this effect runs.  We:
   *   1. Look up the matching notification's container by
   *      `data-notification-id` and scroll it into view with a
   *      smooth animation.  No header offset — the items render
   *      under a sticky-ish header band already and the
   *      smooth-scroll lands the headline below the chrome
   *      naturally.
   *   2. Set `highlightedId` to the same id so the wrapper picks
   *      up a `bg-yellow-100` tint.  The wrapper carries a 6s
   *      Tailwind transition, so clearing the state to `null`
   *      after a 6-second `setTimeout` causes the background to
   *      fade smoothly back to transparent.
   *
   * Re-selecting the SAME id (or a new id) cancels the prior
   * timeout so the highlight always lasts exactly 6 seconds from
   * the most recent click.  The cleanup function also fires the
   * cancel on unmount.
   */
  const [highlightedId, setHighlightedId] = useState<string | null>(null)
  const highlightTimerRef = useRef<number | null>(null)
  useEffect(() => {
    if (!selectedNotificationId) return
    /*
     * Ensure the selected item is actually in the visible feed
     * before we try to scroll / highlight it.  Salesforce-only
     * alerts (e.g. the loginPrompt seed) live on the Salesforce
     * surface but never land in the Activity rail, so the rail
     * shouldn't ever surface them — defensive guard here keeps
     * the effect cheap if it ever does.
     */
    const match = visibleItems.find((n) => n.id === selectedNotificationId)
    if (!match) return
    const root = scrollRef.current
    if (root) {
      const target = root.querySelector<HTMLElement>(
        `[data-notification-id="${selectedNotificationId}"]`,
      )
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }
    setHighlightedId(selectedNotificationId)
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current)
    }
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedId(null)
      highlightTimerRef.current = null
    }, 6000)
    return () => {
      /* No-op for ref cleanup; the next selection's clear above
         supersedes this. */
    }
  }, [selectedNotificationId, visibleItems])
  useEffect(() => {
    return () => {
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current)
        highlightTimerRef.current = null
      }
    }
  }, [])

  /**
   * Wrap each notification renderer with a per-item container
   * that carries the `data-notification-id` hook + the 6s
   * pale-yellow highlight wrapper.  The transition lives on the
   * inner `<div>` (not the outer `<li>`-equivalent) so the
   * background tint fades without affecting the layout grid.
   *
   * Tailwind's `duration-[6000ms]` is arbitrary-class syntax —
   * any duration value goes inline.  Combined with
   * `transition-colors`, switching the background between
   * `bg-yellow-100` and `bg-transparent` cleanly animates over
   * the full 6 seconds.
   */
  function wrapNotification(id: string, content: React.ReactNode) {
    const isHighlighted = highlightedId === id
    return (
      <div key={id} data-notification-id={id}>
        <div
          className={`rounded-lg transition-colors duration-[6000ms] ${
            isHighlighted ? 'bg-yellow-100' : 'bg-transparent'
          }`}
        >
          {content}
        </div>
      </div>
    )
  }

  function handleCardAction(actionId: SalesforceCardActionId, notifId: string) {
    onMarkRead(notifId)
    if (actionId === 'open') {
      onNavigate('salesforce')
    }
  }

  function handleSelectLead(notifId: string, leadPanel: SalesforceLeadCard) {
    onMarkRead(notifId)
    setOpportunityDetail(null)
    setLeadDetail(leadPanel)
  }

  function handleOpenOpportunity(
    notifId: string,
    opportunity: SalesforceOpportunityCard,
  ) {
    onMarkRead(notifId)
    setLeadDetail(null)
    /*
     * Project any live-edit overrides for this Opportunity onto
     * the panel's seed value so re-opening the side panel after a
     * close-date edit (or any other inline FieldRow commit) lands
     * on the effective record, not the frozen notification fixture.
     */
    setOpportunityDetail(getEffectiveOpportunity(opportunity))
  }

  return (
    <div className="flex min-h-0 min-w-0 flex-1 overflow-hidden" data-name="MainStage-Activity-Wrap">
      <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white" data-name="MainStage-Activity">
        {/*
          Activity stage header — Title + two sub-tabs.  Mirrors
          the Salesforce app header's tab strip pattern (Salesforce
          title → Agentforce / Sales / Tableau tabs) so the Teams
          chrome reads consistently across stages.  Active tab gets
          the brand-purple underline + bold weight; inactive gets a
          subtle gray.  Each tab is a real `<button>` so keyboard
          + screen-reader access come for free.
        */}
        <header
          /*
           * New-chrome Activity header — taller (52px+) bright-white
           * shell matching the Salesforce app header (`min-h-[52px]`
           * · `items-stretch` · `border-b border-[#f0f0f0]` ·
           * `bg-white` · `pr-3 pl-4 sm:pr-4`).  Reads the Activity
           * right-pane as the same chrome bracket as the Salesforce
           * app tab strip so cross-surface navigation doesn't jar
           * the eye.  Applies uniformly across all rail kinds
           * (Salesforce / app / channel) — the interior avatar + tab
           * strip stay identical, only the shell is re-skinned.
           *
           * `items-stretch` on the outer shell lets the tab buttons
           * stretch to the full 52px header height so their
           * active-underline slot lands at the header bottom (right
           * above the border); interior `items-center` on the logo
           * div + title/tabs div keeps the boxed logo, `Salesforce`
           * `<h1>`, and tab labels on the same horizontal
           * centerline.  Kept in lock-step with
           * `SalesforceAppStage`'s header.
           */
          className="relative flex min-h-[52px] shrink-0 items-stretch border-b border-[#f0f0f0] bg-white pr-3 pl-4 sm:pr-4"
        >
          {/*
            Per-message reader header (Jun 24 Phase 2 cascade —
            shared across all variants).  Avatar + tab strip
            both derive from the currently-selected notification
            via {@link selectedHeaderDescriptor}.  The avatar
            mirrors the rail row's avatar treatment (SF
            connector tile / square colored app tile / round
            colored channel tile) so the right-pane header reads
            as the same artifact as the highlighted row.  The
            tab labels swap by message type — Salesforce kinds
            keep the single "Salesforce Notifications" tab,
            while app + channel kinds expose the Teams-native
            "Posts / Files / Wiki" trio (visual-only — no body
            swap wired today, the first tab is always active).

            The legacy "Activity" title + Chat / Salesforce
            Notifications tab pivot is gone — every variant now
            renders the rail-driven single-message reader.  See
            VARIANT_DIVERGENCES.md row 10 for the cascade audit
            trail.
          */}
          {selectedHeaderDescriptor.kind === 'salesforce' ? (
            /*
             * Salesforce-notification header — pixel-mirror of
             * {@link SalesforceAppStage}'s header.  Same three-slot
             * layout: chamfered grey-stroke logo square (`size-9`)
             * → `Salesforce` `<h1>` → tab strip.  Tab strip contents
             * come from {@link mirrorTabs} (Chat / Tableau /
             * Notifications).  Active state anchors on
             * `Notifications` since the seller landed on this pane
             * FROM the Salesforce Notifications rail feed; every
             * non-Notifications tab stays a visual inactive mirror.
             * Tabs are visual-only — clicking them doesn't navigate
             * because the Activity right pane is a read surface, not
             * a routing surface (the SF app itself remains the
             * canonical destination for those tabs' interactions).
             *
             * The Salesforce descriptor also covers the "nothing
             * selected" fallback (see {@link selectedHeaderDescriptor}),
             * so the empty state paints under the same mirrored
             * chrome without a per-empty branch.
             *
             * App + channel rail kinds fall through to the legacy
             * avatar + Posts/Files/Wiki tab strip below.
             */
            <>
              {/*
                Centered layout matching the Fluent app-header
                reference — logo, `Salesforce` `<h1>`, and tab
                labels sit on the same horizontal centerline
                (padding-based bottom-alignment tricks dropped).
                Kept in lock-step with `SalesforceAppStage`'s
                MVP header so the mirror stays pixel-identical.
              */}
              <div className="flex shrink-0 items-center pr-2" aria-hidden>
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
                  {mirrorTabs.map((tab) => (
                    <SalesforceHeaderTabMirror
                      key={tab.label}
                      label={tab.label}
                      active={tab.active}
                    />
                  ))}
                </nav>
              </div>
            </>
          ) : (
            <>
              <div className="flex h-full items-center pr-3">
                {selectedHeaderDescriptor.avatar}
              </div>
              <nav
                className="flex items-stretch gap-1"
                role="tablist"
                aria-label="Activity feeds"
              >
                {selectedHeaderDescriptor.tabs.map((label, idx) => (
                  <ActivityTab
                    key={label}
                    label={label}
                    active={idx === 0}
                    onSelect={() => {}}
                  />
                ))}
              </nav>
            </>
          )}
        </header>
        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto bg-teams-surface-strong">
          {!simulateLoading && visibleItems.length === 0 ? (
            <div className="mx-auto flex max-w-md flex-col items-center px-4 py-16 text-center">
              <p className="text-sm font-medium text-teams-text-primary">
                No activity yet
              </p>
              <p className="mt-2 text-sm text-teams-text-secondary">
                Activity alerts and Salesforce notifications appear here.
                Trigger a flow from Demo Links to try it.
              </p>
            </div>
          ) : (
            <div className="mx-auto max-w-[720px] space-y-8 px-4 py-5 sm:px-6">
              {visibleItems.map((n) => {
                if (n.kind === 'salesforceMvpAlert') {
                  return wrapNotification(
                    n.id,
                    <SalesforceMvpAlertChatGroup
                      notification={n}
                      onCtaClick={(notifId) => onMarkRead(notifId)}
                    />,
                  )
                }
                if (n.kind === 'fakeActivity') {
                  /*
                   * Decorative rail-driven activity row (Jun 24
                   * Activity-feed rework).  Right-pane card mirrors
                   * the rail row's avatar discriminator so the two
                   * surfaces read as the same artifact viewed at
                   * different scales.
                   */
                  return wrapNotification(n.id, <FakeActivityCard notification={n} />)
                }
                if (n.kind === 'opportunityCloseAlert') {
                  /*
                   * Inject the merged-with-overrides opportunity
                   * into the close-alert card so live edits the
                   * user commits inside the side panel (e.g. a
                   * Close Date push-out) reflect immediately on the
                   * embedded record-summary card — without waiting
                   * for the panel's "Confirm changes" handshake.
                   * Re-builds a shallow notification clone so the
                   * existing renderer can keep reading from
                   * `notification.opportunity` as today.
                   */
                  const merged = getEffectiveOpportunity(n.opportunity)
                  const notificationWithOverrides =
                    merged === n.opportunity
                      ? n
                      : { ...n, opportunity: merged }
                  return wrapNotification(
                    n.id,
                    <OpportunityCloseAlertChatGroup
                      notification={notificationWithOverrides}
                      /*
                       * Side-panel click-through is dropped in the
                       * inline-edit scope (per the Jun 22 design
                       * call) — the embedded card becomes the edit
                       * surface itself, so a whole-card click would
                       * just race the per-field editor inside.
                       */
                      onOpenOpportunity={
                        cardInlineEdit
                          ? undefined
                          : (opportunity) => handleOpenOpportunity(n.id, opportunity)
                      }
                      /*
                       * Inline editing on the embedded record-
                       * summary card (Jun 22 design call) — fires
                       * `onLiveEdit` for every per-field commit
                       * inside the card, which lands in the same
                       * `opportunityOverrides` map the side-panel
                       * firehose writes to.  Re-uses the existing
                       * merge plumbing so the alert + the panel
                       * still read from a single effective record.
                       */
                      inlineEditable={cardInlineEdit}
                      onLiveEdit={(patch) =>
                        setOpportunityOverrides((prev) => ({
                          ...prev,
                          [n.opportunity.id]: {
                            ...(prev[n.opportunity.id] ?? {}),
                            ...patch,
                          },
                        }))
                      }
                    />,
                  )
                }
                if (n.kind === 'salesLeads') {
                  return wrapNotification(
                    n.id,
                    <SalesLeadsChatMessageGroup
                      notification={n}
                      onSelectLead={(lead) => handleSelectLead(n.id, lead.panel)}
                    />,
                  )
                }
                if (n.kind === 'salesforceWelcome') {
                  return wrapNotification(
                    n.id,
                    <SalesforceWelcomeChatGroup
                      notification={n}
                      /*
                       * "Open Salesforce" pivots the user out of the
                       * Teams chrome and into the full-viewport
                       * Salesforce Go overlay — mirrors the real-
                       * world flow where the CTA jumps from Teams
                       * into the Salesforce setup surface.  Falls
                       * back to a Salesforce-app route if the host
                       * didn't wire the overlay (defensive — the
                       * prop is optional for now).
                       */
                      onCtaClick={(notif) => {
                        /*
                         * Activity feed only ever surfaces the
                         * `install` welcome — `loginPrompt` /
                         * `loginComplete` are scoped to the
                         * Salesforce app's Chat tab (see
                         * notificationPrototype.ts `surfaces`).
                         * The install CTA now reads "Proceed to
                         * User Setup" and dispatches the User
                         * Setup workflow at the chrome root.
                         * Defensive fallback simply routes to
                         * the Salesforce app if the host hasn't
                         * wired it.
                         */
                        onMarkRead(notif.id)
                        if (onProceedToUserSetup) {
                          onProceedToUserSetup()
                        } else {
                          onNavigate('salesforce')
                        }
                      }}
                    />,
                  )
                }
                return wrapNotification(
                  n.id,
                  <SalesforceChatMessageGroup
                    notification={n}
                    onCardAction={(a, id) => handleCardAction(a, id)}
                  />,
                )
              })}
              {/*
                "Delivering…" skeleton — fires during the 3-4 s
                simulated delay before a Tableau / Sales alert
                lands.  With the single-message reader, the
                skeleton appears below the currently-selected
                card while the new arrival is in-flight; the
                push handler then calls
                `setSelectedNotificationId(n.id)` and the reader
                pivots automatically to the freshly delivered
                card.
              */}
              {simulateLoading && deliveryStampAt !== null ? (
                <SalesforceChatDeliverySkeleton stampAt={deliveryStampAt} />
              ) : null}
            </div>
          )}
        </div>
      </main>
      {leadDetail ? (
        <SalesforceLeadDetailPanel
          lead={leadDetail}
          onClose={() => setLeadDetail(null)}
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
          onClose={() => setOpportunityDetail(null)}
          /*
           * Confirm changes: project the panel's edits map back
           * onto the in-flight Opportunity so subsequent re-
           * renders (e.g. the close-date row, the stage ribbon)
           * reflect the committed values once `usePanelEdits`
           * clears.  Mirrors the {@link MainStage} +
           * {@link OmegaChannelStage} wiring so the Activity
           * panel reads as the same artifact as the chat-side
           * panel.
           */
          onSaveChanges={(patch) =>
            setOpportunityDetail((prev) =>
              prev ? applyOpportunityPatch(prev, patch) : prev,
            )
          }
          /*
           * Live-edit firehose: stash every per-field commit in
           * the persistent overrides map so the sibling close-
           * alert card (rendered to the left of the panel) re-
           * renders with the merged value on the same frame the
           * user picks a date — without waiting for them to hit
           * "Confirm changes".  The overrides survive panel
           * close/re-open too so the alert keeps reading the
           * effective record even after the side panel collapses.
           */
          onLiveEdit={(patch) => {
            setOpportunityOverrides((prev) => ({
              ...prev,
              [opportunityDetail.id]: {
                ...(prev[opportunityDetail.id] ?? {}),
                ...patch,
              },
            }))
          }}
        />
      ) : null}
    </div>
  )
}

/**
 * Right-pane renderer for the decorative {@link
 * FakeActivityNotification} kind (Jun 24 Activity-feed rework).
 *
 * Dispatches on `avatar.appKind`:
 *   - `'salesforce'` → {@link SalesforceFakeActivityCard}.
 *     Salesforce-source alerts render in the shared Teams-
 *     Salesforce notification chrome (gray header → white body
 *     → gray "Data provided by Salesforce" footer) so every
 *     Salesforce notification in the Activity feed reads with
 *     the same vocabulary as the close-alert + MVP-alert cards.
 *   - `'app'` / `'channel'` → thread-style card.  Prior
 *     messages stack chronologically above the new arrival,
 *     which sits at the bottom in a cream-tinted bubble with a
 *     small purple "NEW" pill in its eyebrow.
 *
 * Per-bubble avatars in the thread variant:
 *   - app kinds reuse the main app tile across every bubble
 *     (it's all the same source talking over time).
 *   - channel kinds use a small per-sender round letter avatar
 *     (`PriorMessageSenderAvatar`) so each speaker is visually
 *     differentiated; the new-arrival bubble keeps the full
 *     channel avatar to anchor the thread.
 */
function FakeActivityCard({
  notification,
}: {
  notification: FakeActivityNotification
}) {
  if (notification.avatar.appKind === 'salesforce') {
    return <SalesforceFakeActivityCard notification={notification} />
  }
  return <ThreadFakeActivityCard notification={notification} />
}

/**
 * Salesforce-source variant of the {@link FakeActivityCard}.
 *
 * Mirrors the {@link OpportunityCloseAlertChatGroup} chrome
 * one-for-one — gray header carrying the Salesforce cloud
 * glyph + headline + time, white body with the alert paragraph
 * + optional "Earlier today" history of prior alerts in the
 * same series, gray footer with the "Data provided by
 * Salesforce" attribution.  Keeps every Salesforce notification
 * in the Activity feed visually consistent with the close-alert
 * and MVP-alert cards (Jun 24 follow-up).
 *
 * Prior messages render as simple text rows inside an "Earlier
 * today" group — no per-row avatars / bubble chrome since each
 * row is just a system update from Salesforce itself.
 */
function SalesforceFakeActivityCard({
  notification,
}: {
  notification: FakeActivityNotification
}) {
  const { headline, body, createdAt, priorMessages } = notification
  const timeLabel = new Date(createdAt).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })
  const hasHistory = !!priorMessages && priorMessages.length > 0
  return (
    <div className="w-full max-w-[820px]">
      <div className="overflow-hidden rounded-xl border border-[#e1dfdd] bg-white shadow-[0_2px_4px_rgb(0_0_0/0.06)]">
        <div className="flex items-center gap-3 border-b border-[#edebe9] bg-[#f5f5f5] px-5 py-3">
          <img
            src={salesforceCloud}
            alt=""
            aria-hidden
            draggable={false}
            className="h-5 w-auto shrink-0 select-none object-contain"
          />
          <h3 className="min-w-0 flex-1 truncate text-[15px] font-bold leading-5 text-[#242424]">
            {headline}
          </h3>
          <span className="shrink-0 text-[12px] leading-4 text-[#605e5c]">
            {timeLabel}
          </span>
        </div>

        <div className="space-y-4 bg-white px-5 py-5">
          <p className="text-[14px] leading-5 text-[#242424]">{body}</p>

          {hasHistory ? (
            <div className="space-y-3 border-t border-[#edebe9] pt-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#605e5c]">
                Earlier today
              </p>
              <ul className="space-y-2.5">
                {priorMessages!.map((m, idx) => (
                  <li key={`prior-${idx}`} className="flex items-baseline gap-3">
                    <span className="w-24 shrink-0 text-[11px] leading-4 text-[#605e5c]">
                      {m.time}
                    </span>
                    <span className="min-w-0 flex-1 text-[13px] leading-[18px] text-[#242424]">
                      {m.body}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        <div className="flex items-center border-t border-[#edebe9] bg-[#f5f5f5] px-5 py-3">
          <span className="text-[12px] leading-4 text-[#605e5c]">
            Data provided by{' '}
            <span className="font-semibold text-[#242424]">Salesforce</span>
          </span>
        </div>
      </div>
    </div>
  )
}

/**
 * Thread-style variant of the {@link FakeActivityCard} used by
 * `app` + `channel` kinds.  Prior messages stack chronologically
 * above the new arrival, which sits at the bottom in a cream-
 * tinted bubble with a small purple "NEW" pill.
 */
function ThreadFakeActivityCard({
  notification,
}: {
  notification: FakeActivityNotification
}) {
  const { avatar, headline, body, sourceLabel, createdAt, priorMessages } = notification
  const hasHistory = !!priorMessages && priorMessages.length > 0
  return (
    <article className="overflow-hidden rounded-lg border border-teams-border-subtle bg-white shadow-[0_1px_2px_rgb(0_0_0/0.06)]">
      <div className="divide-y divide-teams-border-subtle">
        {hasHistory
          ? priorMessages!.map((m, idx) => (
              <PriorMessageRow
                key={`prior-${idx}`}
                message={m}
                avatar={avatar}
              />
            ))
          : null}
        <div className="flex items-start gap-3 bg-[#fff8e1] px-4 py-4">
          <FakeActivityCardAvatar avatar={avatar} />
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <span className="flex min-w-0 items-center gap-1.5">
                <span className="truncate text-[12px] font-medium leading-4 text-teams-text-secondary">
                  {sourceLabel}
                </span>
                {hasHistory ? (
                  <span className="shrink-0 rounded-sm bg-teams-brand px-1.5 py-px text-[10px] font-semibold uppercase leading-3 text-white">
                    New
                  </span>
                ) : null}
              </span>
              <span className="shrink-0 text-[11px] leading-4 text-teams-text-secondary">
                {formatNotificationTime(createdAt)}
              </span>
            </div>
            <h3 className="mt-0.5 text-[14px] font-semibold leading-5 text-teams-text-primary">
              {headline}
            </h3>
            <p className="mt-1.5 text-[13px] leading-[18px] text-teams-text-primary">
              {body}
            </p>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-end border-t border-teams-border-subtle bg-teams-surface-strong px-4 py-2">
        <button
          type="button"
          className="text-[12px] font-semibold leading-4 text-teams-brand hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
        >
          Open
        </button>
      </div>
    </article>
  )
}

/**
 * Single prior-message bubble rendered above the new-arrival
 * bubble in {@link FakeActivityCard}.
 *
 * For channel-kind notifications, dispatches to
 * {@link PriorMessageSenderAvatar} so each speaker carries their
 * own letter circle (Teams-thread idiom).  App + Salesforce
 * kinds reuse the main app/SF tile to read as a single source
 * talking over time.
 */
function PriorMessageRow({
  message,
  avatar,
}: {
  message: FakeActivityPriorMessage
  avatar: FakeActivityNotification['avatar']
}) {
  return (
    <div className="flex items-start gap-3 px-4 py-3">
      {avatar.appKind === 'channel' ? (
        <PriorMessageSenderAvatar initial={message.senderInitial ?? message.sender.charAt(0).toUpperCase()} />
      ) : (
        <FakeActivityCardAvatar avatar={avatar} small />
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <span className="truncate text-[12px] font-semibold leading-4 text-teams-text-primary">
            {message.sender}
          </span>
          <span className="shrink-0 text-[11px] leading-4 text-teams-text-secondary">
            {message.time}
          </span>
        </div>
        <p className="mt-0.5 text-[13px] leading-[18px] text-teams-text-primary">
          {message.body}
        </p>
      </div>
    </div>
  )
}

/**
 * Round letter avatar used for prior-speaker bubbles inside
 * channel-kind {@link FakeActivityCard} threads.  Uses a neutral
 * Teams-gray palette so the avatars don't fight the main
 * channel tint at the top of the card.
 */
function PriorMessageSenderAvatar({ initial }: { initial: string }) {
  return (
    <span
      aria-hidden
      className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[12px] font-semibold leading-none text-slate-700"
    >
      {initial}
    </span>
  )
}

/**
 * Per-`appKind` avatar for the {@link FakeActivityCard} new-
 * arrival bubble (and the small variant used in prior-message
 * rows for non-channel kinds).  Mirrors the rail row's avatar
 * dispatch so the right-pane card and the left-rail row read as
 * the same artifact.
 *
 * `small` shrinks the avatar from 40 px to 36 px so the
 * prior-message rows feel a touch lighter than the new-arrival
 * row at the bottom of the thread.
 */
function FakeActivityCardAvatar({
  avatar,
  small = false,
}: {
  avatar: FakeActivityNotification['avatar']
  small?: boolean
}) {
  const sizeClass = small ? 'size-9' : 'size-10'
  const letterSize = small ? 'text-[13px]' : 'text-[15px]'
  if (avatar.appKind === 'salesforce') {
    return (
      <img
        src={sfConnectorAppIcon}
        alt=""
        aria-hidden
        draggable={false}
        className={`${sizeClass} shrink-0 select-none object-contain`}
      />
    )
  }
  if (avatar.appKind === 'app') {
    return (
      <span
        aria-hidden
        className={`flex ${sizeClass} shrink-0 items-center justify-center rounded-md ${letterSize} font-semibold leading-none ${avatar.tintClass}`}
      >
        {avatar.appLetter}
      </span>
    )
  }
  return (
    <span
      aria-hidden
      className={`flex ${sizeClass} shrink-0 items-center justify-center rounded-full ${small ? 'text-[13px]' : 'text-[14px]'} font-semibold leading-none ${avatar.tintClass}`}
    >
      {avatar.channelLetter}
    </span>
  )
}

/**
 * Single tab in the Activity header.  Renders as a `<button>` with
 * the standard Teams underline-active treatment: brand-purple 2px
 * underline + bold weight when active, neutral gray text otherwise.
 */
/**
 * Salesforce-app-header tab mirror used by the MVP + Pilot
 * Activity right-pane header when the selected notification is a
 * Salesforce kind.  Reproduces the {@link SalesforceAppStage} tab
 * button's exact chrome — `min-h-[44px]` stacked structure with a
 * text span on top and a brand-purple 2px underline slot beneath —
 * so the two surfaces read as visual peers.
 *
 * Click-inert by default; the Activity right pane is a read
 * surface, not a routing surface for most variants (the SF app
 * itself remains the canonical destination for Chat + Tableau +
 * Notifications interactions).  The Pilot bundle opts in
 * (Jul 8 3:46 PM PST) by passing `onSelect` — the mirror strip
 * then doubles as a routing surface that swaps the Activity
 * body between the notifications feed, the shared
 * {@link SalesforceChatTab}, and the {@link SalesforceTableauStage}.
 * Rendered as a real `<button>` so keyboard focus + screen-reader
 * semantics stay consistent with the rest of the tab strip.
 */
function SalesforceHeaderTabMirror({
  label,
  active,
  onSelect,
}: {
  label: string
  active: boolean
  /**
   * Optional click handler.  When present the tab acts as a real
   * routing affordance (Pilot bundle only today).  When omitted
   * the button stays visual-only (all other bundles) so the
   * historical read-surface behavior of the mirror is preserved.
   */
  onSelect?: () => void
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onSelect}
      className="group flex h-full flex-col items-stretch"
    >
      <span className="flex flex-1 items-center justify-center gap-1.5 px-0.5">
        <span
          className={`text-sm leading-5 whitespace-nowrap ${
            active
              ? 'font-semibold text-[#242424]'
              : 'font-normal text-[#616161] hover:text-[#242424]'
          }`}
        >
          {label}
        </span>
      </span>
      <span className="flex h-0.5 w-full justify-center" aria-hidden>
        <span
          className={`h-full w-full rounded-t-sm ${active ? 'bg-[#5b5fc7]' : 'bg-transparent'}`}
        />
      </span>
    </button>
  )
}

function ActivityTab({
  label,
  active,
  onSelect,
  badgeCount,
}: {
  label: string
  active: boolean
  onSelect: () => void
  badgeCount?: number
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onSelect}
      className={`relative flex h-full items-center gap-1.5 px-3 pb-1.5 pt-2 text-[13px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-teams-brand/40 ${
        active
          ? 'font-semibold text-teams-text-primary'
          : 'font-medium text-teams-text-secondary hover:text-teams-text-primary'
      }`}
    >
      <span>{label}</span>
      {badgeCount && badgeCount > 0 ? (
        <span
          aria-label={`${badgeCount} unread`}
          className="inline-flex min-w-[18px] items-center justify-center rounded-full bg-[#c4314b] px-1.5 text-[10px] font-semibold leading-[18px] text-white"
        >
          {badgeCount}
        </span>
      ) : null}
      {active ? (
        <span
          aria-hidden
          className="absolute inset-x-2 bottom-0 h-[2px] rounded-t-sm bg-teams-brand"
        />
      ) : null}
    </button>
  )
}
