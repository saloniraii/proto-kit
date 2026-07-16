import { useState } from 'react'
import {
  Menu,
  MenuItem,
  MenuList,
  MenuPopover,
  MenuTrigger,
} from '@fluentui/react-components'
import {
  CalendarLtr20Regular,
  ChannelAdd20Regular,
  ChevronDown16Regular,
  ChevronRight16Regular,
  Compose20Regular,
  Glasses20Regular,
  PeopleAdd20Regular,
  PeopleAddRegular,
  PeopleTeam20Regular,
  PersonAddRegular,
  Settings20Regular,
  Search20Regular,
  TextCollapse20Regular,
  MoreHorizontal20Regular,
  BookmarkAdd20Regular,
  Video16Filled,
} from '@fluentui/react-icons'
import salesforceLogo from '../assets/salesforce/salesforce-logo.png'
import type { ShellNavId } from './nav'
import type { AppNotification } from './notificationPrototype'
import { formatNotificationTime } from './notificationPrototype'
import type { ChatListEntry } from './chatThreads'
import {
  avatarInitialsForChat,
  OMEGA_CHANNEL_ID,
  PINNACLE_CUSTOMER_COLLAB_CHANNEL_ID,
  PINNACLE_INTERNAL_CHANNEL_ID,
} from './chatThreads'
import { IconSearch } from './FluentIcons'

function relativeTime(ts: number): string {
  const diff = Date.now() - ts
  if (diff < 60_000) return 'Just now'
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`
  return formatNotificationTime(ts)
}

type Props = {
  nav: ShellNavId
  activeChatId: string
  onSelectChat: (id: string) => void
  notifications: AppNotification[]
  selectedNotificationId: string | null
  onSelectNotification: (id: string) => void
  activityDeliveryPending?: boolean
  /**
   * Chats to render in the Chat tab. `TeamsChrome` derives this list
   * via {@link getVisibleChatList} so the archived Cassidy snapshots
   * stay hidden by default and surface only when "armed" through the
   * top-right Demo Links menu.
   */
  chatList: ChatListEntry[]
  /**
   * Triggered by the "See all your Teams" link at the bottom of the
   * Channels filter — flips the chat main stage from the regular
   * conversation thread to the "Your teams and channels" admin view.
   */
  onShowAllTeams?: () => void
  /**
   * Optional controlled value for the Chat-surface filter pill
   * (Channels / Chats). When provided, the rail becomes a controlled
   * component and the parent owns the active pill; `onChatFilterChange`
   * is fired on every user toggle. Used by `TeamsChrome` so the Demo
   * Links E2E / Archived Exploration handlers can pre-select the
   * `Chats` pill before routing to the target chat. When omitted the
   * rail falls back to its original uncontrolled behavior (defaults
   * to `'channels'`).
   */
  chatFilter?: ChatPrimaryFilter
  /**
   * Fired whenever the user clicks one of the Channels / Chats pills.
   * Only emitted when `chatFilter` is provided (controlled mode).
   */
  onChatFilterChange?: (next: ChatPrimaryFilter) => void
}

/**
 * Chat surface: filter pill toggling between the legacy Chats list
 * (1:1 / group conversations) and the new Channels view (Teams &
 * channels group with the Omega - Salesforce Account channel that
 * pivots the main stage to the "Your teams and channels" admin view
 * on demand).
 */
/**
 * Chat-rail filter pill state.
 *
 *   `all`      → unified view: ChannelsList stacked above ChatsList,
 *                so the rail surfaces every conversation (channels +
 *                1:1 chats) in a single scroll.  Default landing
 *                state — matches the Microsoft Teams Chat rail where
 *                the unfiltered "All" view is the seller's home
 *                base and they pick a narrower scope only when they
 *                want to focus.
 *   `channels` → ChannelsList only (Teams + channels collapse with
 *                pinned rooms + the "Chats" sub-accordion of
 *                external/shared channels).
 *   `chats`    → ChatsList only (1:1 / group personal chats).
 *
 * The Jun 25 expansion to a tri-state filter mirrors the Activity
 * rail's `All / Unread / @Mentions` strip — both surfaces now lead
 * with an unfiltered `All` chip and offer two narrower scopes to
 * the right.
 */
export type ChatPrimaryFilter = 'all' | 'channels' | 'chats'

export function PrimaryRail({
  nav,
  activeChatId,
  onSelectChat,
  notifications,
  selectedNotificationId,
  onSelectNotification,
  activityDeliveryPending,
  chatList,
  onShowAllTeams,
  chatFilter: chatFilterProp,
  onChatFilterChange,
}: Props) {
  /*
   * The chat filter pill (All / Channels / Chats) is controlled by
   * `TeamsChrome` so Demo Links handlers can snap the rail to the
   * `Chats` pill before landing on the Cassidy chat (Time Lapse) or
   * an archived exploration. When the parent doesn't pass props the
   * rail falls back to local state.
   *
   * Default landing state is `'all'` (Jun 25) so the rail leads
   * with the unified view — every conversation in one scroll — to
   * match the Teams Chat rail's "All" default and the parallel
   * Activity-rail strip that also defaults to `All`.
   */
  const [internalFilter, setInternalFilter] = useState<ChatPrimaryFilter>('all')
  const chatFilter = chatFilterProp ?? internalFilter
  const setChatFilter = (next: ChatPrimaryFilter) => {
    if (onChatFilterChange) onChatFilterChange(next)
    else setInternalFilter(next)
  }

  const title =
    nav === 'chat'
      ? 'Chat'
      : nav === 'teams' || nav === 'copilot'
        ? 'Copilot'
        : nav === 'activity'
          ? 'Activity'
          : nav === 'calendar'
            ? 'Calendar'
            : nav === 'calls'
              ? 'Calls'
              : nav === 'files'
                ? 'OneDrive'
                : nav === 'apps'
                  ? 'Apps'
                  : nav === 'salesforce'
                    ? 'Salesforce'
                    : 'Copilot'

  const onChatSurface = nav === 'chat'
  const onActivitySurface = nav === 'activity'

  return (
    <aside
      className="flex w-[320px] shrink-0 flex-col border-r border-teams-border bg-teams-chrome"
      data-name="LeftRail"
    >
      <ChatRailHeader
        title={title}
        actions={
          onChatSurface
            ? 'chat'
            : onActivitySurface
              ? 'activity'
              : 'none'
        }
      />

      {onChatSurface ? (
        /*
         * Chat-rail filter strip — tri-state `All / Channels /
         * Chats` chip row (Jun 25 update).  Renders the same
         * `RailFilterPill` component as the Activity rail's
         * strip so both surfaces are pixel-identical (chrome
         * cannot drift apart by accident — single source of
         * truth for size, radius, font ramp, active fill, and
         * hover state).
         *
         * Container chrome matches the Activity strip 1:1:
         * `border-b border-teams-border-subtle px-3 pt-2 pb-2`
         * around a `flex items-center gap-1.5` chip row.
         */
        <div className="border-b border-teams-border-subtle px-3 pt-2 pb-2">
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Chat filter">
            <RailFilterPill
              label="All"
              active={chatFilter === 'all'}
              onClick={() => setChatFilter('all')}
            />
            <RailFilterPill
              label="Channels"
              active={chatFilter === 'channels'}
              onClick={() => setChatFilter('channels')}
            />
            <RailFilterPill
              label="Chats"
              active={chatFilter === 'chats'}
              onClick={() => setChatFilter('chats')}
            />
          </div>
        </div>
      ) : onActivitySurface ? (
        /*
          Activity-surface filter strip — replaces the generic
          "Search" row that other non-Chat nav surfaces still
          render below the header.  Three pills (`Unread` /
          `@Mentions` / `Tag mentions`) come straight from the
          Teams reference screenshot (`Activity notification
          filters.png`); they're visual-only chrome — clicking
          a pill flips local active state so the surface feels
          responsive but doesn't actually filter the alert
          list (the prototype demo flows don't exercise
          filtering, and the seeded MVP Salesforce alert is
          unread + non-mention so every pill resolves to the
          same one-item view).
        */
        <div className="border-b border-teams-border-subtle px-3 pt-2 pb-2">
          <ActivityFilterPills />
        </div>
      ) : (
        <div className="border-b border-teams-border-subtle px-2 py-2">
          <div className="flex h-8 items-center gap-2 rounded px-2 hover:bg-black/[0.04]">
            <IconSearch />
            <span className="text-sm text-teams-text-secondary">Search</span>
          </div>
        </div>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto">
        {onActivitySurface ? (
          <>
            {activityDeliveryPending ? (
              <div className="border-b border-teams-border-subtle px-2 py-2" aria-live="polite">
                <div className="flex items-center gap-2 rounded-md px-2 py-2 text-xs text-teams-text-secondary">
                  <span className="size-2 shrink-0 animate-pulse rounded-full bg-teams-brand" aria-hidden />
                  Delivering alert…
                </div>
              </div>
            ) : null}
            <NotificationFeedRail
              items={notifications
                .filter((n) => n.surfaces.includes('activity'))
                .sort((a, b) => a.createdAt - b.createdAt)}
              selectedId={selectedNotificationId}
              unreadKey="activity"
              onSelect={onSelectNotification}
              suppressEmptyState
            />
          </>
        ) : onChatSurface ? (
          /*
           * Chat-rail body dispatch:
           *   - `all`      → ChannelsList stacked above ChatsList
           *                  (unified scroll — Jun 25 default).
           *   - `channels` → ChannelsList only.
           *   - `chats`    → ChatsList only (1:1 / group personal).
           */
          chatFilter === 'chats' ? (
            <ChatsList chatList={chatList} activeChatId={activeChatId} onSelectChat={onSelectChat} />
          ) : chatFilter === 'all' ? (
            <>
              <ChannelsList
                activeChatId={activeChatId}
                onSelectChat={onSelectChat}
                onShowAllTeams={onShowAllTeams}
              />
              <ChatsList chatList={chatList} activeChatId={activeChatId} onSelectChat={onSelectChat} />
            </>
          ) : (
            <ChannelsList
              activeChatId={activeChatId}
              onSelectChat={onSelectChat}
              onShowAllTeams={onShowAllTeams}
            />
          )
        ) : (
          <div className="p-4 text-sm text-teams-text-secondary">
            <p className="mb-2 font-semibold text-teams-text-primary">{title}</p>
            <p>Primary rail content for this app area is placeholder on this branch.</p>
          </div>
        )}
      </div>
    </aside>
  )
}

/* -------------------------------------------------------------------------- */
/* Chat header                                                                */
/* -------------------------------------------------------------------------- */

/**
 * Left-rail header bar at the top of the primary nav rail
 * (`Activity` / `Chat` / `Calendar` / etc.).  Renders the
 * surface title on the left and a trailing action cluster on
 * the right whose composition is gated by {@link actions}:
 *
 *   `chat`     — full Chat-surface set: kebab (Mark all / Collapse
 *                / Customize / Teams & channels) → Search → New
 *                split menu.  Matches the Microsoft Teams Chat
 *                rail spec.
 *   `activity` — Activity-surface set: kebab with two items
 *                (`Mark all as read` + `Notification settings`)
 *                followed by a Search icon button.  Mirrors the
 *                Teams Activity rail reference (`Activity
 *                header.png` screenshot).  No "New" affordance —
 *                Activity is a read-only inbound surface.
 *   `none`     — Other nav surfaces (Calendar, Calls, OneDrive,
 *                Apps, Salesforce) currently render no header
 *                actions; they fall through with just the title.
 */
function ChatRailHeader({
  title,
  actions,
}: {
  title: string
  actions: 'chat' | 'activity' | 'none'
}) {
  return (
    <div className="flex h-[60px] shrink-0 items-center gap-1 border-b border-teams-border px-3">
      <h2 className="min-w-0 flex-1 truncate text-lg font-bold text-teams-text-primary">{title}</h2>
      {actions === 'chat' ? <ChatHeaderActions /> : null}
      {actions === 'activity' ? <ActivityHeaderActions /> : null}
    </div>
  )
}

function ChatHeaderActions() {
  return (
    <div className="flex shrink-0 items-center gap-0.5">
      <ChatHeaderMoreMenu />
      <HeaderIconButton aria-label="Search Chat">
        <Search20Regular className="size-5 text-teams-icon" aria-hidden />
      </HeaderIconButton>
      <ChatHeaderNewMenu />
    </div>
  )
}

/**
 * Activity-rail header action cluster — Mark-all-as-read /
 * Notification-settings kebab paired with a Search icon button.
 * Visual order matches the Teams reference screenshot
 * (`Activity header.png`): kebab on the left of search, both
 * sized the same as the Chat header's icon buttons so the
 * two surfaces visually align.  Both controls are visual-only
 * for the prototype — the kebab items are not wired to
 * mutation handlers since the demo doesn't exercise mark-all
 * or settings flows.
 */
function ActivityHeaderActions() {
  return (
    <div className="flex shrink-0 items-center gap-0.5">
      <ActivityHeaderMoreMenu />
      <HeaderIconButton aria-label="Search Activity">
        <Search20Regular className="size-5 text-teams-icon" aria-hidden />
      </HeaderIconButton>
    </div>
  )
}

function HeaderIconButton({
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { 'aria-label': string }) {
  return (
    <button
      type="button"
      className="flex size-8 items-center justify-center rounded-md text-teams-icon hover:bg-black/[0.05] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
      {...props}
    >
      {children}
    </button>
  )
}

/* ----------------------- More options dropdown ----------------------- */

function ChatHeaderMoreMenu() {
  return (
    <Menu positioning={{ position: 'below', align: 'end' }}>
      <MenuTrigger disableButtonEnhancement>
        <button
          type="button"
          aria-label="More options"
          className="flex size-8 items-center justify-center rounded-md text-teams-icon hover:bg-black/[0.05] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
        >
          <MoreHorizontal20Regular className="size-5" aria-hidden />
        </button>
      </MenuTrigger>
      <MenuPopover>
        <MenuList>
          <MenuItem
            icon={<Glasses20Regular />}
            secondaryContent={<ChevronRight16Regular className="size-3 text-teams-text-secondary" />}
          >
            Mark all as read
          </MenuItem>
          <MenuItem icon={<TextCollapse20Regular />} secondaryContent="⇧⌘L">
            Collapse all sections
          </MenuItem>
          <MenuItem icon={<Settings20Regular />}>Customize view</MenuItem>
          <MenuItem icon={<PeopleTeam20Regular />}>Your teams and channels</MenuItem>
        </MenuList>
      </MenuPopover>
    </Menu>
  )
}

/**
 * Activity-rail "More options" kebab menu — minimal 2-item
 * popover matching the Teams Activity reference screenshot
 * (`Activity header.png`):
 *
 *   • Mark all as read     (Glasses20Regular)
 *   • Notification settings (Settings20Regular)
 *
 * Items are visual-only for the prototype; the demo doesn't
 * exercise mark-all or settings mutation paths.
 */
function ActivityHeaderMoreMenu() {
  return (
    <Menu positioning={{ position: 'below', align: 'end' }}>
      <MenuTrigger disableButtonEnhancement>
        <button
          type="button"
          aria-label="More options"
          className="flex size-8 items-center justify-center rounded-md text-teams-icon hover:bg-black/[0.05] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
        >
          <MoreHorizontal20Regular className="size-5" aria-hidden />
        </button>
      </MenuTrigger>
      <MenuPopover>
        <MenuList>
          <MenuItem icon={<Glasses20Regular />}>Mark all as read</MenuItem>
          <MenuItem icon={<Settings20Regular />}>Notification settings</MenuItem>
        </MenuList>
      </MenuPopover>
    </Menu>
  )
}

/* ----------------------- New (compose) split menu ----------------------- */

function ChatHeaderNewMenu() {
  return (
    <Menu positioning={{ position: 'below', align: 'end' }}>
      <MenuTrigger disableButtonEnhancement>
        <button
          type="button"
          aria-label="New"
          className="flex h-8 items-center gap-1 rounded-md px-1.5 text-teams-icon hover:bg-black/[0.05] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
        >
          <Compose20Regular className="size-5" aria-hidden />
          <ChevronDown16Regular className="size-3 text-teams-text-secondary" aria-hidden />
        </button>
      </MenuTrigger>
      <MenuPopover>
        <MenuList>
          <MenuItem icon={<Compose20Regular />}>New message</MenuItem>
          <MenuItem icon={<ChannelAdd20Regular />}>New channel</MenuItem>
          <MenuItem icon={<PersonAddRegular className="size-5" />}>New storyline post</MenuItem>
          <MenuItem icon={<PeopleAddRegular className="size-5" />}>Join team</MenuItem>
          <MenuItem icon={<PeopleAdd20Regular />}>New team</MenuItem>
          <MenuItem icon={<BookmarkAdd20Regular />}>New section</MenuItem>
        </MenuList>
      </MenuPopover>
    </Menu>
  )
}

/* -------------------------------------------------------------------------- */
/* Filter pill                                                                */
/* -------------------------------------------------------------------------- */

/**
 * Shared filter chip used by both the Chat-rail strip (`All` /
 * `Channels` / `Chats`) and the Activity-rail strip (`All` /
 * `Unread` / `@Mentions`).
 *
 * Single source of truth for size, radius, font ramp, hover
 * tint, focus ring, and active fill — collapsing the two
 * previously-duplicated `ChatFilterPill` + `ActivityFilterPill`
 * implementations into one (Jun 25) so the strips can never
 * drift visually as either surface evolves.
 *
 * Chrome is the bordered-ghost pattern from the Teams reference:
 * transparent over the rail chrome at rest, brand-tint pill in
 * the active state.
 */
function RailFilterPill({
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
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex h-7 items-center rounded-full border px-3 text-[12px] font-medium leading-4 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand ${
        active
          ? 'border-teams-brand bg-teams-brand-tint text-teams-brand'
          : 'border-[#c8d4dd] bg-teams-chrome text-teams-text-primary hover:bg-[#d6e2ea]'
      }`}
    >
      {label}
    </button>
  )
}

/* -------------------------------------------------------------------------- */
/* Activity filter strip                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Activity-rail filter chip strip — `All` / `Unread` /
 * `@Mentions` pills sitting directly beneath the rail header.
 * Matches the Teams reference screenshot (`Activity
 * notification filters.png`) one-for-one.
 *
 * Pills are uncontrolled local state so the surface feels
 * responsive on click, but the picked filter does NOT actually
 * narrow the alert feed below — the prototype's seeded MVP
 * Salesforce alert is the canonical demo card and is already
 * unread + non-mention, so every filter resolves to the same
 * one-item view.  Switching to controlled filtering can be a
 * follow-up once the demo grows past a single alert kind.
 *
 * Chip chrome comes from the shared {@link RailFilterPill}
 * component, which is also used by the parallel Chat-rail strip
 * (`All / Channels / Chats`) — guaranteeing the two filter
 * strips stay pixel-identical as either surface evolves.
 *
 * Default active chip is `All` so the rail always lands on an
 * unfiltered view; toggling off `All` is intentionally a no-op
 * (you pick a different chip to move scope) so the "current
 * scope" affordance never disappears.
 */
function ActivityFilterPills() {
  const [active, setActive] = useState<string>('all')
  return (
    <div className="flex items-center gap-1.5" role="tablist" aria-label="Activity filter">
      <RailFilterPill
        label="All"
        active={active === 'all'}
        onClick={() => setActive('all')}
      />
      <RailFilterPill
        label="Unread"
        active={active === 'unread'}
        onClick={() => setActive('unread')}
      />
      <RailFilterPill
        label="@Mentions"
        active={active === 'mentions'}
        onClick={() => setActive('mentions')}
      />
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Channels view                                                              */
/* -------------------------------------------------------------------------- */

/**
 * Channel rows surfaced in the Chat → Channels filter. The Omega
 * row is the only one with a routed main-stage (its
 * `id === OMEGA_CHANNEL_ID` resolves to `OmegaChannelStage`); the
 * other nine are decorative fake channels — clicking them only
 * highlights the row in the rail so the channel list reads as a
 * realistic Teams sidebar.
 *
 * Row chrome intentionally mirrors {@link ChatRow} (same avatar
 * size, two-line layout with a baseline-aligned timestamp, same
 * font ramp + active-state white-card affordance) so the Channels
 * and Chats filters share a consistent rail vocabulary.
 */
type ChannelDef = {
  id: string
  title: string
  subtitle: string
  time: string
  pinned?: boolean
  /**
   * When `true`, the row renders a small video-camera glyph in
   * the lower-right corner (under the time) — Teams' visual cue
   * for "this row is a meeting chat / has an associated meeting
   * series".  Surfaced on the `kind: 'calendar'` rows by
   * default (customer-collab + recurring-meeting channels), but
   * exposed as an independent flag so future non-meeting
   * variants can opt in without inheriting the calendar avatar.
   */
  meetingIndicator?: boolean
} & (
  /*
   * `kind: 'letter'` is the default avatar variant for the Chat
   * rail (Jun 25): every customer-account channel renders as a
   * colored initial tile keyed to the company (Acme = amber,
   * Pinnacle = violet, Northwind = emerald, etc.) so the rail
   * reads as a list of *companies* rather than a wall of
   * identical Salesforce-connector cloud tiles.  The earlier
   * `kind: 'sf'` Salesforce-cloud variant was retired so the
   * chat surface never advertises Salesforce branding inside
   * customer-collaboration channels — those are *Teams*
   * channels, not Salesforce surfaces.
   */
  | { kind: 'letter'; letter: string; tintClass: string }
  /**
   * `kind: 'calendar'` (Jun 25) — Teams' "meeting chat" row
   * chrome: a circular periwinkle/lavender tile with a
   * calendar-grid glyph inside.  Mirrors the reference
   * screenshot the seller flagged (Avanade CFE • Daily
   * Meeting), where any chat row that's tied to a recurring
   * meeting series surfaces this avatar instead of an
   * initial.  Auto-implies `meetingIndicator: true` unless
   * the row explicitly opts out.
   */
  | { kind: 'calendar' }
)

const CHANNELS: ChannelDef[] = [
  // Pinned (3) — Omega is highlighted by default after the
  // Agentforce hand-off, so it heads the pinned section.
  /*
   * Renamed from "Omega · Salesforce Account" → "NW Sales Team" →
   * "Omega Inc Team" → "Omega" as the channel chrome evolved.
   * The synthetic id is unchanged so all routing
   * (`activeChatId === OMEGA_CHANNEL_ID`) continues to resolve to
   * `OmegaChannelStage`.
   *
   * Avatar palette (Jun 25 retreat from the Salesforce-cloud
   * tile): every customer-account channel takes the first
   * letter of the company name on a brand-tinted square so
   * the rail reads as a list of companies, not a wall of
   * identical SF logos.
   *   Omega       → "O" on slate
   *   Pinnacle    → "P" on violet (internal + external share
   *                 a brand so both surface the same tint)
   *   Northwind   → "N" on emerald (internal + external share
   *                 a brand)
   * Non-account team channels (Marketing, Engineering,
   * Design Critique, etc.) keep their original colored letter
   * tints — only the Salesforce-cloud rows changed.
   */
  {
    id: OMEGA_CHANNEL_ID,
    kind: 'letter',
    letter: 'O',
    tintClass: 'bg-slate-200 text-slate-700',
    title: 'Omega',
    subtitle: 'Salesforce Account',
    time: '9:42 AM',
    pinned: true,
  },
  { id: 'channel-northwind', kind: 'letter', letter: 'N', tintClass: 'bg-emerald-100 text-emerald-700', title: 'Northwind Foods', subtitle: 'Salesforce Account', time: '8:15 AM', pinned: true },
  { id: 'channel-marketing', kind: 'letter', letter: 'M', tintClass: 'bg-blue-100 text-blue-700', title: 'Marketing Team', subtitle: 'Campaigns', time: 'Yesterday', pinned: true },
  /*
   * `channel-pinnacle-internal` is the internal seller
   * workspace for the Pinnacle deal — promoted into the
   * pinned block (Jun 24) so it sits directly beneath
   * Marketing Team alongside the other day-to-day channels
   * the seller lives in.  Its customer-shared sibling
   * (`channel-pinnacle-shared`, "Pinnacle Customer Collab")
   * stays in the Chats accordion below to model the common
   * pattern where the internal channel is pinned and the
   * external/shared channel is only browsed when actively
   * collaborating with the customer.
   */
  { id: 'channel-pinnacle-internal', kind: 'letter', letter: 'P', tintClass: 'bg-violet-100 text-violet-700', title: 'Pinnacle Industries', subtitle: 'Internal Sales Team', time: 'Yesterday', pinned: true },

  // Recent (7) — surfaces under the "Chats" sibling accordion
  // (Jun 24 rename, was "Recent" inside the Teams-and-channels
  // collapse).  Leads with `channel-pinnacle-shared`, the
  // external customer-shared channel paired with the pinned
  // `channel-pinnacle-internal` row above.  `channel-northwind-
  // shared` plays the same external-collab role for the
  // Northwind account.  Remaining rows mix general
  // colored-letter channels (Engineering, Design Critique,
  // Customer Success, Product Launch 2026, Q4 OKR Tracking).
  /*
   * Customer-collab + recurring-meeting rows render as
   * Teams "meeting chat" chrome (Jun 25): periwinkle circular
   * calendar-glyph avatar + a small video-camera indicator in
   * the lower-right corner.  Mirrors the reference screenshot
   * the seller flagged (Avanade CFE • Daily Meeting).  Routing
   * for the two Pinnacle / customer-collab rows is unchanged
   * — only the avatar treatment shifts.
   */
  { id: 'channel-pinnacle-shared', kind: 'calendar', title: 'Pinnacle Customer Collab', subtitle: 'External Facing', time: '9:30 AM' },
  { id: 'channel-engineering', kind: 'letter', letter: 'E', tintClass: 'bg-emerald-100 text-emerald-700', title: 'Engineering', subtitle: 'Backend', time: 'Tue' },
  { id: 'channel-product', kind: 'letter', letter: 'P', tintClass: 'bg-orange-100 text-orange-700', title: 'Product Launch 2026', subtitle: 'Planning', time: 'Tue' },
  { id: 'channel-northwind-shared', kind: 'calendar', title: 'Northwind Food Customer Collab', subtitle: 'External Facing', time: 'Wed' },
  { id: 'channel-design', kind: 'calendar', title: 'Design Critique', subtitle: 'Weekly', time: 'Wed' },
  { id: 'channel-cs', kind: 'letter', letter: 'C', tintClass: 'bg-amber-100 text-amber-700', title: 'Customer Success', subtitle: 'Updates', time: 'Thu' },
  { id: 'channel-okrs', kind: 'letter', letter: 'Q', tintClass: 'bg-violet-100 text-violet-700', title: 'Q4 OKR Tracking', subtitle: 'Goals', time: 'Fri' },
]

function ChannelsList({
  activeChatId,
  onSelectChat,
  onShowAllTeams,
}: {
  activeChatId: string
  onSelectChat: (id: string) => void
  onShowAllTeams?: () => void
}) {
  const [open, setOpen] = useState(true)
  /**
   * Local selection for the decorative non-Omega rows. Defaults to
   * `null` so the rail reflects the global `activeChatId` (the
   * Omega row lights up automatically after the Agentforce
   * hand-off). Once the user clicks any non-Omega channel we lock
   * in that highlight locally without disturbing the chat thread
   * routing in `MainStage`.
   */
  const [localSelectedId, setLocalSelectedId] = useState<string | null>(null)

  /*
   * Map a routed `activeChatId` back to the rail row that should
   * read as selected.  Each entry here pairs a synthetic channel
   * chat-id with the `CHANNELS` row that owns the corresponding
   * stage on the MainStage:
   *   - Omega / Acme channel  -> `OMEGA_CHANNEL_ID` rail row
   *   - Pinnacle Customer Collab -> `channel-pinnacle-shared`
   *   - Pinnacle Industries internal -> `channel-pinnacle-internal`
   * Anything else falls through to whatever the user last clicked
   * locally.
   */
  function rowIdForRoutedChat(chatId: string): string | null {
    if (chatId === OMEGA_CHANNEL_ID) return OMEGA_CHANNEL_ID
    if (chatId === PINNACLE_CUSTOMER_COLLAB_CHANNEL_ID) return 'channel-pinnacle-shared'
    if (chatId === PINNACLE_INTERNAL_CHANNEL_ID) return 'channel-pinnacle-internal'
    return null
  }
  const effectiveSelectedId = localSelectedId ?? rowIdForRoutedChat(activeChatId)

  function handleChannelClick(channel: ChannelDef) {
    setLocalSelectedId(channel.id)
    if (channel.id === OMEGA_CHANNEL_ID) {
      onSelectChat(OMEGA_CHANNEL_ID)
      return
    }
    /*
     * Routes for the two Pinnacle channels:
     *   - `channel-pinnacle-shared` (Chats accordion, external
     *     customer-facing) -> `PinnacleCustomerCollabStage`.
     *   - `channel-pinnacle-internal` (Pinned, internal seller
     *     workspace) -> `PinnacleInternalChannelStage`.
     * Every other row in `CHANNELS` is decorative — clicking it
     * only locks in the local rail highlight without changing
     * the routed `activeChatId`.
     */
    if (channel.id === 'channel-pinnacle-shared') {
      onSelectChat(PINNACLE_CUSTOMER_COLLAB_CHANNEL_ID)
      return
    }
    if (channel.id === 'channel-pinnacle-internal') {
      onSelectChat(PINNACLE_INTERNAL_CHANNEL_ID)
    }
  }

  const pinned = CHANNELS.filter((c) => c.pinned)
  const recent = CHANNELS.filter((c) => !c.pinned)

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex h-8 w-full items-center gap-1.5 rounded px-2 text-left text-[12px] font-semibold leading-4 text-teams-text-secondary hover:bg-black/[0.04] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teams-brand"
        >
          <ChevronDown16Regular
            className={`size-3 shrink-0 text-teams-text-secondary transition-transform ${open ? '' : '-rotate-90'}`}
            aria-hidden
          />
          <span className="min-w-0 truncate">Teams and channels</span>
        </button>

        {/*
          Pinned channels render inline inside the
          Teams-and-channels collapse — no "Pinned" label
          header (Jun 24 polish: the user requested a clean
          list under the parent toggle, matching the
          reference Teams chrome where pinned items don't
          carry a separate section affordance).
        */}
        {open ? (
          <div className="px-2 py-1">
            {pinned.map((channel) => (
              <ChannelRow
                key={channel.id}
                channel={channel}
                active={effectiveSelectedId === channel.id}
                onClick={() => handleChannelClick(channel)}
              />
            ))}
          </div>
        ) : null}

        {/*
          "Chats" accordion (Jun 24) — lifted out of the
          "Teams and channels" collapse so it sits as a
          top-level sibling of the parent toggle, matching
          the reference Teams chrome where Chats / Pinned /
          Recent live as peer accordions in the rail.  Hosts
          the `recent` channels list + the trailing
          "See all your Teams" link.
        */}
        <ChannelSection
          label="Chats"
          channels={recent}
          effectiveSelectedId={effectiveSelectedId}
          onClick={handleChannelClick}
          collapsible
          avatarShape="circle"
          trailing={
            <button
              type="button"
              onClick={onShowAllTeams}
              className="mt-1 inline-flex items-center px-3 py-1.5 text-[12px] font-medium leading-4 text-teams-brand hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
            >
              See all your Teams
            </button>
          }
        />
      </div>
    </div>
  )
}

/**
 * Avatar chrome variants surfaced in the Channels rail.
 *
 * - `square` (default) — squared tile, used for the Pinned
 *   section to read as "rooms / spaces" (a persistent
 *   place the seller lives in).
 * - `circle` — circular avatar, used for rows nested under
 *   the "Chats" accordion so they read as "conversations"
 *   (a person/thread you dip in and out of), matching the
 *   reference Teams chrome where ephemeral chats carry
 *   circular avatars and pinned channels carry squared
 *   tiles.
 */
type ChannelAvatarShape = 'square' | 'circle'

function ChannelSection({
  label,
  icon,
  channels,
  effectiveSelectedId,
  onClick,
  trailing,
  collapsible,
  avatarShape,
}: {
  label: string
  icon?: React.ReactNode
  channels: ChannelDef[]
  effectiveSelectedId: string | null
  onClick: (channel: ChannelDef) => void
  trailing?: React.ReactNode
  /**
   * When `true`, the section header renders as a button matching
   * the "Teams and channels" parent toggle (chevron + same h-8
   * font-semibold styling) with internal collapse state — the
   * channel list (+ trailing slot) hides until the user expands
   * it.  Used by the Channels view's "Chats" sub-section so it
   * reads as a peer of the parent collapsible header.  Pinned
   * stays as a static label (with its icon) since it never
   * collapses in the Teams reference.
   */
  collapsible?: boolean
  avatarShape?: ChannelAvatarShape
}) {
  const [open, setOpen] = useState(true)
  if (channels.length === 0) return null
  if (collapsible) {
    return (
      <div className="px-2 py-1">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex h-8 w-full items-center gap-1.5 rounded px-2 text-left text-[12px] font-semibold leading-4 text-teams-text-secondary hover:bg-black/[0.04] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teams-brand"
        >
          <ChevronDown16Regular
            aria-hidden
            className={`size-3 shrink-0 text-teams-text-secondary transition-transform ${open ? '' : '-rotate-90'}`}
          />
          <span className="min-w-0 truncate">{label}</span>
        </button>
        {open ? (
          <>
            {channels.map((channel) => (
              <ChannelRow
                key={channel.id}
                channel={channel}
                active={effectiveSelectedId === channel.id}
                onClick={() => onClick(channel)}
                avatarShape={avatarShape}
              />
            ))}
            {trailing}
          </>
        ) : null}
      </div>
    )
  }
  return (
    <div className="px-2 py-1">
      <div className="flex h-7 items-center gap-2 px-2 text-xs font-medium text-teams-text-secondary">
        {icon}
        {label}
      </div>
      {channels.map((channel) => (
        <ChannelRow
          key={channel.id}
          channel={channel}
          active={effectiveSelectedId === channel.id}
          onClick={() => onClick(channel)}
          avatarShape={avatarShape}
        />
      ))}
      {trailing}
    </div>
  )
}

function ChannelRow({
  channel,
  active = false,
  onClick,
  avatarShape = 'square',
}: {
  channel: ChannelDef
  active?: boolean
  onClick?: () => void
  avatarShape?: ChannelAvatarShape
}) {
  /*
   * Meeting indicator (Jun 25) — `kind: 'calendar'` rows imply
   * the small video-camera glyph in the lower-right corner
   * unless the row explicitly opts out via
   * `meetingIndicator: false`.  Lettered rows opt in by
   * setting `meetingIndicator: true` explicitly.
   */
  const showMeetingIndicator =
    channel.meetingIndicator ?? channel.kind === 'calendar'
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`flex w-full gap-2 rounded px-2 py-2 text-left hover:bg-black/[0.04] ${
        active
          ? 'bg-white shadow-[0_1px_2px_rgb(0_0_0/0.06)] ring-1 ring-inset ring-teams-border-subtle'
          : ''
      }`}
    >
      <ChannelAvatar channel={channel} shape={avatarShape} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-1">
          <span className="truncate text-sm font-semibold text-teams-text-primary">
            {channel.title}
          </span>
          <span className="shrink-0 text-[11px] text-teams-text-secondary">{channel.time}</span>
        </div>
        <div className="flex items-end justify-between gap-1">
          <p className="min-w-0 truncate text-xs text-teams-text-secondary">{channel.subtitle}</p>
          {showMeetingIndicator ? (
            /*
              Video-camera glyph in the lower-right corner of the
              row, sitting directly under the timestamp — matches
              the Teams reference screenshot the seller flagged
              (Avanade CFE • Daily Meeting).  Decorative — the
              row's main click target already announces the
              channel; the icon's `aria-hidden` keeps it out of
              the screen-reader column.  Tinted with the Teams
              brand purple so it visually pairs with the
              periwinkle calendar avatar on the left.
            */
            <Video16Filled className="size-4 shrink-0 text-teams-brand" aria-hidden />
          ) : null}
        </div>
      </div>
    </button>
  )
}

function ChannelAvatar({
  channel,
  shape = 'square',
}: {
  channel: ChannelDef
  shape?: ChannelAvatarShape
}) {
  const radiusClass = shape === 'circle' ? 'rounded-full' : 'rounded-md'
  if (channel.kind === 'calendar') {
    /*
      Teams "meeting chat" avatar — circular periwinkle/lavender
      tile with a calendar-grid glyph inside.  Ignores the
      `shape` prop because the meeting-chat avatar is always
      round in the Teams reference (matches the Avanade CFE
      screenshot the seller shipped).  Periwinkle fill
      (#e6e8fb-ish via `bg-indigo-100`) keeps the avatar
      visually distinct from the colored-initial tiles around
      it without competing with the Teams brand purple used by
      the lower-right video indicator.
    */
    return (
      <span
        aria-hidden
        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-teams-brand"
      >
        <CalendarLtr20Regular className="size-5" />
      </span>
    )
  }
  return (
    <span
      aria-hidden
      className={`flex size-9 shrink-0 items-center justify-center text-[13px] font-semibold leading-none ${radiusClass} ${channel.tintClass}`}
    >
      {channel.letter}
    </span>
  )
}

/* -------------------------------------------------------------------------- */
/* Chats list (legacy)                                                        */
/* -------------------------------------------------------------------------- */

function ChatsList({
  chatList,
  activeChatId,
  onSelectChat,
}: {
  chatList: ChatListEntry[]
  activeChatId: string
  onSelectChat: (id: string) => void
}) {
  return (
    <>
      <div className="px-2 py-1">
        <div className="flex h-7 items-center gap-2 px-2 text-xs font-medium text-teams-text-secondary">
          <svg className="size-4 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M12 2l3 7h7l-5.5 4 2 7L12 16l-6.5 4 2-7L4 9h7l3-7z" fill="#C1C1C1" />
          </svg>
          Pinned
        </div>
        {chatList.filter((c) => c.pinned).map((c) => (
          <ChatRow
            key={c.id}
            name={c.name}
            initials={avatarInitialsForChat(c.id, c.name)}
            time={c.time}
            snippet={c.snippet}
            active={activeChatId === c.id}
            onSelect={() => onSelectChat(c.id)}
          />
        ))}
      </div>
      <div className="px-2 py-1">
        <div className="flex h-7 items-center px-2 text-xs font-medium text-teams-text-secondary">
          Recent
        </div>
        {chatList.filter((c) => !c.pinned).map((c) => (
          <ChatRow
            key={c.id}
            name={c.name}
            initials={avatarInitialsForChat(c.id, c.name)}
            time={c.time}
            snippet={c.snippet}
            active={activeChatId === c.id}
            onSelect={() => onSelectChat(c.id)}
          />
        ))}
      </div>
    </>
  )
}

/* -------------------------------------------------------------------------- */
/* Notifications + ChatRow (unchanged)                                        */
/* -------------------------------------------------------------------------- */

function NotificationFeedRail({
  items,
  selectedId,
  unreadKey,
  onSelect,
  suppressEmptyState = false,
}: {
  items: AppNotification[]
  selectedId: string | null
  unreadKey: 'activity' | 'salesforce'
  onSelect: (id: string) => void
  /**
   * When `true`, the rail renders nothing while `items` is
   * empty instead of the "No notifications yet." placeholder.
   * Used by the Activity surface — task 1's auto-seed guard
   * in `TeamsChrome.handleAppRailSelect` guarantees an alert
   * lands as soon as the user clicks the Activity rail icon,
   * so the empty-state copy would only ever flash during the
   * brief window between `resetDemoState()` and a re-route,
   * which reads as a glitch.  The Salesforce-app
   * `Notifications` tab keeps the default empty state since
   * that surface has its own opinionated periwinkle hero.
   */
  suppressEmptyState?: boolean
}) {
  if (items.length === 0) {
    if (suppressEmptyState) return null
    return (
      <div className="p-4 text-sm text-teams-text-secondary">
        <p>No notifications yet.</p>
      </div>
    )
  }

  /*
   * Jun 24 rework — render ALL alerts as a single scrollable
   * column instead of capping at the newest one.  Items are
   * shown newest-first so the most recent alert sits at the
   * top of the rail (Teams Activity convention); the host
   * still passes the chronologically-sorted ASC array so we
   * reverse here rather than re-sorting the source.
   *
   * Avatar + chip body dispatch is per-kind:
   *   - `salesforceMvpAlert` / `opportunityCloseAlert` keep
   *     the rich 3-line chip (bold headline + snippet + source).
   *   - `tableau` / `salesLeads` / `salesforceWelcome` keep
   *     the legacy single-line "Salesforce" chip.
   *   - `fakeActivity` dispatches further by `avatar.appKind`:
   *     square SF tile, square colored app tile, or round
   *     channel-letter avatar (mirroring the Chat-rail
   *     Channels list pattern).
   */
  const ordered = [...items].reverse()

  return (
    <div className="px-2 py-1">
      {ordered.map((item) => (
        <NotificationFeedRow
          key={item.id}
          item={item}
          selected={selectedId === item.id}
          unreadKey={unreadKey}
          onSelect={onSelect}
        />
      ))}
    </div>
  )
}

/**
 * Single row inside the Activity / Salesforce notifications
 * rail.  Renders the per-kind avatar + body chip; the parent
 * owns the rail-level grouping and ordering.
 */
function NotificationFeedRow({
  item,
  selected,
  unreadKey,
  onSelect,
}: {
  item: AppNotification
  selected: boolean
  unreadKey: 'activity' | 'salesforce'
  onSelect: (id: string) => void
}) {
  const isUnread = !item.read[unreadKey]
  return (
    <button
      type="button"
      onClick={() => onSelect(item.id)}
      aria-current={selected ? 'page' : undefined}
      className={`flex w-full items-start gap-3 rounded-lg px-2 py-2.5 text-left hover:bg-black/[0.04] ${
        selected
          ? 'bg-white shadow-[0_1px_2px_rgb(0_0_0/0.06)] ring-1 ring-inset ring-teams-border-subtle'
          : ''
      }`}
    >
      <NotificationFeedRowAvatar item={item} />
      <NotificationFeedRowBody item={item} isUnread={isUnread} />
    </button>
  )
}

/**
 * Per-kind avatar dispatch.  `fakeActivity` rows split further
 * by `avatar.appKind` so the rail can carry a mix of square
 * Salesforce tiles, square colored app tiles, and round
 * channel-letter avatars in the same column.
 */
function NotificationFeedRowAvatar({ item }: { item: AppNotification }) {
  if (item.kind === 'fakeActivity') {
    if (item.avatar.appKind === 'salesforce') {
      return <SalesforceRailIcon />
    }
    if (item.avatar.appKind === 'app') {
      return (
        <span
          aria-hidden
          className={`mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-md text-[15px] font-semibold leading-none ${item.avatar.tintClass}`}
        >
          {item.avatar.appLetter}
        </span>
      )
    }
    /* Channel — round avatar mirroring ChannelAvatar's letter branch. */
    return (
      <span
        aria-hidden
        className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold leading-none ${item.avatar.tintClass}`}
      >
        {item.avatar.channelLetter}
      </span>
    )
  }
  /*
   * Every other notification kind today represents a Salesforce
   * surface alert (Tableau / Sales / Welcome / MVP / close
   * alert) — keep the full-bleed SF Connector tile so the
   * Salesforce identity stays consistent across the rail.
   */
  return <SalesforceRailIcon />
}

/**
 * Shared avatar tile for every Salesforce-kind notification in the
 * Activity rail.  Chamfered grey-stroke transparent-fill chip
 * matching the Salesforce app + Activity headers' "boxed logo"
 * treatment (see VARIANT_DIVERGENCES rows 17 + 22): 40×40 outer
 * box (matches the app-tile branch's `size-10` footprint so
 * mixed-row rail heights stay uniform) with the full Salesforce
 * wordmark (`salesforceLogo`) rendered inside at `h-5 w-auto`
 * `object-contain` — same wordmark asset + same 20px vertical
 * height the SF app + Activity header chips use, so the rail
 * icon reads as an exact scaled-up mirror of the header
 * treatment.
 *
 * Jul 6 late-afternoon revision (previously the chip carried the
 * smaller `sfConnectorAppIcon` square tile at `size-7`) — the
 * wordmark switch closes the "the rail icon looks like a
 * different Salesforce mark than the header icon" gap the design
 * review flagged.  Ships to every variant — no gate.
 */
function SalesforceRailIcon() {
  return (
    <span
      aria-hidden
      className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-md border border-[#d1d1d1] bg-transparent"
    >
      <img
        src={salesforceLogo}
        alt=""
        aria-hidden
        draggable={false}
        className="h-5 w-auto shrink-0 select-none object-contain"
      />
    </span>
  )
}

/**
 * Per-kind chip body dispatch.  Three layouts share the same
 * 320-wide column:
 *   - Rich Salesforce 3-line chip (MVP / close alert)
 *   - Legacy single-line "Salesforce" chip (Tableau / Sales /
 *     Welcome) — preserves the prior demo's chrome
 *   - Decorative `fakeActivity` 2-line chip with bold headline
 *     + truncated snippet + right-aligned relative time
 */
function NotificationFeedRowBody({
  item,
  isUnread,
}: {
  item: AppNotification
  isUnread: boolean
}) {
  if (item.kind === 'salesforceMvpAlert' || item.kind === 'opportunityCloseAlert') {
    return (
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <span className="min-w-0 flex-1 truncate text-sm font-semibold leading-5 text-teams-text-primary">
            {item.alert.headline}
          </span>
          <span className="shrink-0 pt-0.5 text-[11px] text-teams-text-secondary">
            {relativeTime(item.createdAt)}
          </span>
        </div>
        <p className="mt-0.5 line-clamp-1 text-[12px] leading-4 text-teams-text-secondary">
          {item.snippet}
        </p>
        <p className="mt-0.5 line-clamp-1 text-[11px] leading-4 text-teams-text-secondary">
          {item.sourceLabel}
        </p>
      </div>
    )
  }

  if (item.kind === 'fakeActivity') {
    return (
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <span className="min-w-0 flex-1 truncate text-sm font-semibold leading-5 text-teams-text-primary">
            {item.headline}
          </span>
          <span className="shrink-0 pt-0.5 text-[11px] text-teams-text-secondary">
            {relativeTime(item.createdAt)}
          </span>
        </div>
        <p className="mt-0.5 line-clamp-1 text-[12px] leading-4 text-teams-text-secondary">
          {item.snippet}
        </p>
        <p className="mt-0.5 line-clamp-1 text-[11px] leading-4 text-teams-text-secondary">
          {item.sourceLabel}
        </p>
      </div>
    )
  }

  /* Legacy single-line chip used by Tableau / Sales / Welcome. */
  return (
    <div className="min-w-0 flex-1 self-center">
      <div className="flex items-center justify-between gap-1">
        <span className="flex min-w-0 items-center gap-1.5 truncate text-sm font-semibold text-teams-text-primary">
          {isUnread ? (
            <span className="size-1.5 shrink-0 rounded-full bg-teams-brand" aria-label="Unread" />
          ) : null}
          <span className="truncate">Salesforce</span>
        </span>
        <span className="shrink-0 text-[11px] text-teams-text-secondary">
          {relativeTime(item.createdAt)}
        </span>
      </div>
    </div>
  )
}

function ChatRow({
  name,
  initials,
  time,
  snippet,
  active,
  onSelect,
}: {
  name: string
  initials: string
  time: string
  snippet: string
  active?: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={active ? 'page' : undefined}
      className={`flex w-full gap-2 rounded px-2 py-2 text-left hover:bg-black/[0.04] ${
        active ? 'bg-white shadow-[0_1px_2px_rgb(0_0_0/0.06)] ring-1 ring-inset ring-teams-border-subtle' : ''
      }`}
    >
      <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-teams-border-subtle text-xs font-semibold text-teams-text-primary">
        {initials}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-1">
          <span className="truncate text-sm font-semibold text-teams-text-primary">{name}</span>
          <span className="shrink-0 text-[11px] text-teams-text-secondary">{time}</span>
        </div>
        <p className="truncate text-xs text-teams-text-secondary">{snippet}</p>
      </div>
    </button>
  )
}
