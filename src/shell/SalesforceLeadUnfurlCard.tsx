import { useState, type ReactNode } from 'react'
import {
  Button,
  Menu,
  MenuItem,
  MenuList,
  MenuPopover,
  MenuTrigger,
  Tooltip,
} from '@fluentui/react-components'
import { useTeamsTypography } from './teamsTypography'
import {
  ArrowClockwise16Regular,
  Copy16Regular,
  Link16Regular,
  MoreHorizontal16Regular,
  Open16Regular,
  Share16Regular,
} from '@fluentui/react-icons'
import { CloneRecordModal, type CloneRecordSource } from './CloneRecordModal'
import { SaveToast, type SaveToastState } from './SaveToast'
import type { SalesforceLeadCard, SalesforceLeadStatus } from './chatTypes'
import { RecordCardDivider, RecordCardLink } from './RecordCardField'
import leadIconUrl from '../assets/salesforce/lead.png'
import { RecordCardInlineExpandFooter } from './RecordCardInlineExpand'
import { SalesforceLeadDetailBody } from './SalesforceLeadDetailPanel'

/**
 * Lead-card display variants. Each variant is the canonical render for
 * one of the three Cassidy demo chats:
 *
 * - `stacked`  → archived v1 — original Slack-style two-column grid
 *   (label above value), Lead PNG icon + `···` overflow.
 * - `factset`  → archived v2 — Microsoft Teams Adaptive Card FactSet
 *   layout (label on the left, value on the right).
 * - `adaptive` → current explore — pixel-port of the production
 *   `AdaptiveCard / Salesforce Lead` schema: Lead icon avatar +
 *   `···` overflow, two-column FactSet body with a Lead Status
 *   emphasis chip, and a brand-tinted Description / relationship-
 *   building tip row.
 */
export type LeadCardLayout = 'stacked' | 'factset' | 'adaptive'

type Props = {
  lead: SalesforceLeadCard
  /** Nested under "mine" message bubble (#E9EAF6) — lighter chrome. */
  embedded?: boolean
  layout?: LeadCardLayout
  /**
   * When provided, the entire card becomes clickable — clicks (other
   * than on the inline overflow / link / chip) call this handler to
   * open the right-rail Lead detail panel. The card also gains a
   * subtle hover treatment. Ignored when `inlineExpand` is `true`.
   */
  onOpenDetail?: () => void
  /**
   * When `true` (adaptive layout only), the card swaps the right-rail
   * panel click-through for an inline "Show more / Show less" footer.
   * Expanding the card renders the full Lead detail body (the same
   * field set the right-rail panel surfaces) directly underneath the
   * card's existing 2-column FactSet body. Used by the current-
   * explore Cassidy chat so the chat surface no longer pushes the
   * conversation aside to open a side panel.
   */
  inlineExpand?: boolean
  /**
   * When `true` (adaptive layout only), the card is locked in its
   * fully-expanded state — the panel detail body is always rendered
   * underneath the 2-column FactSet, the Show More / Show Less
   * footer is omitted, and click / hover affordances are suppressed.
   * Used by the Microsoft Teams task-module modal so the modal can
   * surface the same card the user clicked, expanded inline.
   */
  forceExpanded?: boolean
  /**
   * When `true` (adaptive layout only), the card body swaps the
   * compact two-column FactSet rendering for a stacked label-over-
   * value layout. The header expand icon is only rendered when both
   * `stackedFields` is on AND `onOpenDetail` is provided — on the
   * current Cassidy chat we pass stackedFields but omit
   * onOpenDetail, so the icon is naturally elided.
   */
  stackedFields?: boolean
  /**
   * When set (adaptive layout only), the card renders the
   * {@link RecordCardSalesforceFooter} at the bottom — "Data
   * provided by Salesforce" + "Last updated <updatedAt>" with a
   * refresh icon. Used by the Cassidy Alvarez (current) chat to
   * mirror Salesforce-attribution UX from the production Sales app.
   * The string is the chat message's timestamp (`meta`) so it
   * matches when the unfurl bubble landed.
   */
  attributionUpdatedAt?: string
  /**
   * When `true` (adaptive layout only), the card switches to the
   * MVP chrome set the team approved for the
   * "Agentforce Chat • <surface>" record-detail flows — same
   * polish the Opportunity card receives via its
   * `mvpChrome` prop, so Lead unfurls dropped into the MVP
   * Agentforce surfaces read as the canonical "updated record
   * detail" treatment:
   *
   *   - Section dividers render **inset** instead of full-bleed
   *     (header → body divider only; the footer rule stays
   *     full-bleed so the gray attribution band still delineates
   *     edge-to-edge).
   *   - Lead Status emphasis pill in the header is hidden — the
   *     Status value still surfaces in the field grid via
   *     {@link SalesforceLeadCard.status}, so the header chrome
   *     reads cleaner without the duplicated chip.
   *   - {@link HeaderMoreMenu} kebab is hidden — the footer's
   *     `Open in Salesforce ↗` link is the deck-approved
   *     escape hatch for the MVP cards; the kebab surfaces
   *     other actions the MVP demo isn't ready to resolve.
   *   - Lead Owner renders as a brand-color underlined
   *     hyperlink (same treatment as the MVP listview Name
   *     column) instead of the {@link OwnerInlinePill} initials
   *     chip — so the field reads as a click-through
   *     affordance consistent with the rest of the MVP cards.
   *   - Footer uses `variant="open-in-salesforce"` (no
   *     "Last refresh" text, no refresh button) — same
   *     escape-hatch link as the MVP Opportunity card.
   *
   * Default keeps the canonical GA chrome (full-bleed dividers,
   * status pill visible, kebab present, owner pill, last-refresh
   * footer).
   */
  mvpChrome?: boolean
}

/* -------------------------------------------------------------------------- */
/* Shared bits                                                                */
/* -------------------------------------------------------------------------- */

/** 32 px Salesforce "Leads" object PNG — used in the stacked + factset header. */
function LeadGlyphSmall() {
  return (
    <img
      src={leadIconUrl}
      alt=""
      aria-hidden
      className="size-8 shrink-0 select-none"
      draggable={false}
    />
  )
}

/**
 * Generic Salesforce object-icon avatar used by every adaptive
 * record card (Lead / Account / Contact / Opportunity). Slightly
 * larger than the inline stacked/factset header so it reads as an
 * avatar rather than a decorative glyph. Exported so the right-rail
 * detail panels can render the same avatar in their record-card
 * header.
 */
export function RecordGlyphAvatar({
  src,
  size = 36,
}: {
  src: string
  size?: number
}) {
  return (
    <img
      src={src}
      alt=""
      aria-hidden
      className="shrink-0 select-none"
      style={{ width: size, height: size }}
      draggable={false}
    />
  )
}

/** Lead-specific convenience wrapper around {@link RecordGlyphAvatar}. */
function LeadGlyphAvatar({ size = 36 }: { size?: number }) {
  return <RecordGlyphAvatar src={leadIconUrl} size={size} />
}

function asOfFooterText(raw?: string): string | undefined {
  if (!raw) return undefined
  const m = raw.match(/^(Today|Yesterday),\s*(.+)$/i)
  if (m) return `As of ${m[1].toLowerCase()} at ${m[2]}`
  return `As of ${raw}`
}

function splitName(lead: SalesforceLeadCard): { firstName: string; lastName: string } {
  if (lead.firstName || lead.lastName) {
    return { firstName: lead.firstName ?? '', lastName: lead.lastName ?? '' }
  }
  const parts = (lead.name ?? '').trim().split(/\s+/)
  if (parts.length === 0) return { firstName: '', lastName: '' }
  if (parts.length === 1) return { firstName: parts[0], lastName: '' }
  return {
    firstName: parts.slice(0, parts.length - 1).join(' '),
    lastName: parts[parts.length - 1],
  }
}

/*
 * Phase 1 of the Fluent 2 migration — the previously-handrolled
 * IconMoreInline / IconNewWindow / IconShare / IconRefresh /
 * IconLink SVGs (~120 lines of inline path data) have been replaced
 * by canonical `@fluentui/react-icons` exports imported at the top
 * of the file:
 *
 *   IconMoreInline → MoreHorizontal16Regular
 *   IconNewWindow  → Open16Regular
 *   IconShare      → Share16Regular
 *   IconRefresh    → ArrowClockwise16Regular
 *   IconLink       → Link16Regular
 *
 * Functionally identical: every call site still passes a `className`
 * for sizing / color, and `aria-hidden` is set on the icon
 * automatically by the Fluent component. Visual diff is the small
 * stylistic delta between our hand-tuned strokes and the canonical
 * Fluent paths — exactly the migration's goal.
 */

/**
 * "More actions" header overflow — Fluent UI `<Menu>` popover with
 * three options (Open in Salesforce / Copy link / Share). Outside
 * dismissal, Escape-to-close, ARIA wiring, and focus management
 * come from Fluent UI; clicks inside the trigger are isolated from
 * the surrounding card so opening the menu doesn't fire the
 * card-click handler. Generic over `name + url` so every adaptive
 * record card (Lead, Account, Contact, Opportunity, Account Plan)
 * and their right-rail detail panels share the same kebab.
 *
 * Note: the earlier "Refresh" option has been retired from the menu —
 * it now lives in the per-card {@link RecordCardSalesforceFooter} on
 * the Cassidy Alvarez (current) chat, alongside the "Last updated"
 * timestamp. Removing it here avoids two competing refresh entry
 * points on the same surface.
 */
export function HeaderMoreMenu({
  name,
  url,
  cloneSource,
  disableClone,
}: {
  name: string
  url: string
  /**
   * Optional source descriptor that opts the menu into the "Clone
   * record" affordance. When omitted, the menu falls back to a
   * minimal source (`recordTypeLabel: 'record'`, summary derived
   * solely from the record's name) so every overflow menu offers
   * the clone option per the design system spec, even when the
   * caller hasn't provided a richer summary payload.
   */
  cloneSource?: Omit<CloneRecordSource, 'sourceName'>
  /**
   * When true, the "Clone record" menu entry is suppressed. Used by
   * list-level surfaces (e.g. the "Top 5 Leads" listview card) where
   * cloning the entire list isn't a meaningful action — the affordance
   * belongs on per-record menus only.
   */
  disableClone?: boolean
}) {
  const [copied, setCopied] = useState(false)
  const [cloneOpen, setCloneOpen] = useState(false)
  const [toast, setToast] = useState<SaveToastState | null>(null)

  function copyLink() {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    }
  }

  function openInSalesforce() {
    if (typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer')
    }
  }

  function share() {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      void navigator.share({ title: name, url }).catch(() => {})
    }
  }

  const resolvedCloneSource: CloneRecordSource = {
    recordTypeLabel: cloneSource?.recordTypeLabel ?? 'record',
    sourceName: name,
    iconUrl: cloneSource?.iconUrl,
    summary: cloneSource?.summary,
  }

  function handleCloneSave(clonedName: string) {
    setCloneOpen(false)
    setToast({
      id: Date.now(),
      title: `${resolvedCloneSource.recordTypeLabel} cloned`,
      description: clonedName,
    })
  }

  return (
    <div className="shrink-0" onClick={(event) => event.stopPropagation()}>
      <Menu>
        <MenuTrigger disableButtonEnhancement>
          <Button
            appearance="subtle"
            size="small"
            icon={<MoreHorizontal16Regular />}
            aria-label={`More actions on ${name}`}
          />
        </MenuTrigger>
        <MenuPopover>
          <MenuList>
            {/*
              Salesforce-affordances order: in-Teams actions first
              (Copy link, Share, Clone record) since they keep the
              user inside the Teams flow, then "Open in Salesforce"
              last as the escape-hatch — design moved it from the
              top to the bottom so the click target seller-friendly
              actions live above the fold and the off-app jump is
              the explicit final option.
            */}
            <MenuItem icon={<Link16Regular />} onClick={copyLink}>
              {copied ? 'Copied!' : 'Copy link'}
            </MenuItem>
            <MenuItem icon={<Share16Regular />} onClick={share}>
              Share
            </MenuItem>
            {disableClone ? null : (
              <MenuItem icon={<Copy16Regular />} onClick={() => setCloneOpen(true)}>
                Clone record
              </MenuItem>
            )}
            <MenuItem
              icon={<Open16Regular />}
              onClick={openInSalesforce}
            >
              Open in Salesforce
            </MenuItem>
          </MenuList>
        </MenuPopover>
      </Menu>
      <CloneRecordModal
        open={cloneOpen}
        source={cloneOpen ? resolvedCloneSource : null}
        onClose={() => setCloneOpen(false)}
        onSave={handleCloneSave}
      />
      <SaveToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  )
}

/**
 * Reformats the raw chat message `meta` string ("You · 10:48 AM",
 * "Cassidy Alvarez · 9:05 AM", etc.) into a Salesforce-style
 * "Last refresh <date>, <time>" timestamp.
 *
 *   - Sender prefix is stripped on the `·` separator so the
 *     attribution footer doesn't leak the message author into a
 *     surface that should read like a system-provided metadata row.
 *   - The date half is the literal string "Today". The prototype's
 *     chat-message times are nominally same-day, so "Today" reads
 *     more naturally than spelling out a full date like
 *     "May 11, 2026" — and it matches the relative-time
 *     vocabulary the rest of the Teams chrome already uses
 *     ("Yesterday", "Last week", "2 weeks ago" in the chat list).
 *   - If the meta string doesn't contain a `·` we fall back to
 *     using the whole string as the time half, on the assumption
 *     that any chat surface authoring a meta without a sender
 *     prefix is already formatting it as a bare time.
 */
function formatRefreshTimestamp(updatedAt: string): string {
  const time = updatedAt.includes('·')
    ? (updatedAt.split('·').pop()?.trim() ?? updatedAt)
    : updatedAt.trim()
  /*
   * Defensive: some upstream callers pass an already-formatted
   * "Today, 9:05 AM" string (e.g. the Opportunity side-panel
   * footer which forwards the canonical attribution stamp
   * verbatim).  Without this guard we'd render "Last refresh
   * Today, Today, 9:05 AM".  Strip a leading "Today" + optional
   * comma/whitespace so we re-prefix exactly once.
   */
  const stripped = time.replace(/^Today\s*,?\s*/i, '')
  return `Today, ${stripped}`
}

/**
 * Salesforce attribution footer rendered at the bottom of each
 * adaptive record card / right-rail panel.
 *
 * Layout: "Data provided by **Salesforce**" pinned to the left,
 * and a {@link LastUpdatedInline} chip ("Last Updated <date>,
 * <time>" + refresh icon button) pinned to the right whenever
 * `updatedAt` is present.  This is the canonical home for the
 * freshness signal on every record card and right-rail panel
 * (the Jun 12 experiment that hoisted the chip into the title
 * subtitle was reverted Jun 13 — design feedback was that the
 * card subtitle should read as a stable record-type tag and the
 * freshness affordance belongs adjacent to the attribution
 * footnote it modifies).
 *
 * The `variant` + `recordUrl` props are kept on the API surface
 * for backward compat (the legacy `open-in-salesforce` cluster
 * is no-op'd — "Open in Salesforce" now lives in the kebab
 * overflow menu) but the chip itself always renders to the
 * right when the freshness stamp is available.
 */
export function RecordCardSalesforceFooter({
  recordTypeLabel,
  recordName,
  updatedAt,
  embedded,
  variant = 'last-refresh',
  recordUrl,
}: {
  recordTypeLabel: string
  /**
   * Specific record this footer is attached to (e.g. "Acme Corp").
   * Threaded into the refresh button's `aria-label` on the
   * trailing {@link LastUpdatedInline} chip.
   */
  recordName?: string
  updatedAt: string
  embedded?: boolean
  /** Preserved for API compatibility; right-side cluster always renders the canonical "Last Updated …" chip. */
  variant?: 'last-refresh' | 'open-in-salesforce'
  /** Preserved for API compatibility; legacy `open-in-salesforce` was retired. */
  recordUrl?: string
}) {
  const padX = embedded ? 'px-4' : 'px-6'
  void variant
  void recordUrl
  return (
    <footer
      className={`flex min-w-0 items-center justify-between gap-3 ${padX} py-2.5 bg-[#fafafa] text-[12px] leading-4 text-teams-text-secondary`}
    >
      <span className="min-w-0 truncate">
        Data provided by{' '}
        <span className="font-semibold text-teams-text-primary">Salesforce</span>
      </span>
      {updatedAt ? (
        <LastUpdatedInline
          updatedAt={updatedAt}
          recordTypeLabel={recordTypeLabel}
          recordName={recordName}
        />
      ) : null}
    </footer>
  )
}

/**
 * Compact "Last Updated <time> + refresh button" affordance
 * surfaced inline beside the record-type subtitle in every record
 * card and side-panel header (Lead / Account / Contact /
 * Opportunity / Account Plan / Close Plan).  Replaces the
 * right-side cluster that used to live in {@link RecordCardSalesforceFooter}
 * — moving the freshness signal up into the title region keeps it
 * adjacent to the record name (where the seller's eye already
 * lands when scanning the card) and frees the footer to read as a
 * stable provenance row.
 *
 * Visual: the bullet separator is owned by the caller (each card's
 * subtitle is "{recordTypeLabel} •&nbsp;Last Updated …"), so this
 * component renders only the "Last Updated <time>" run + the
 * Fluent refresh icon button.  The refresh button animates a brief
 * spin (~800ms) when clicked to confirm the action visually —
 * actual re-fetch is a no-op (demo data is static).  Renders
 * nothing when `updatedAt` is empty / undefined so the bullet +
 * label only appear when there's a real freshness stamp to show.
 */
export function LastUpdatedInline({
  updatedAt,
  recordTypeLabel,
  recordName,
}: {
  updatedAt?: string
  /** Threaded into the refresh button's `aria-label`. */
  recordTypeLabel: string
  /**
   * Specific record this affordance is attached to (e.g. "Acme
   * Corp").  Threaded into the refresh button's `aria-label`.
   */
  recordName?: string
}) {
  if (!updatedAt) return null

  const refreshLabel = formatRefreshTimestamp(updatedAt)
  return (
    <span className="ml-1 inline-flex shrink-0 items-center gap-0.5">
      <span className="whitespace-nowrap">Last Updated {refreshLabel}</span>
      <RefreshIconButton recordTypeLabel={recordTypeLabel} recordName={recordName} />
    </span>
  )
}

/**
 * Standalone refresh icon-button — the trailing affordance that
 * lives inside {@link LastUpdatedInline} (in the record-card +
 * panel footers) and also inside the listview cards' header
 * subtitles, right after "Last Updated on <time>".  Animates a
 * brief ~800ms `animate-spin` on click to confirm the action
 * visually; the actual re-fetch is a no-op (demo data is static).
 *
 * `recordTypeLabel` + `recordName` are threaded into the button's
 * `aria-label` so screen readers announce
 * `"Refresh <recordType> details for <recordName>"` (or just
 * `"Refresh <recordType>"` for surfaces like the Sales-tab list
 * views that attribute a whole table rather than a single
 * record).  Click handler calls `event.stopPropagation()` so the
 * button can sit inside a parent that's itself clickable
 * (e.g. side-panel headers, card rows) without the parent's
 * onClick firing alongside the refresh.
 */
export function RefreshIconButton({
  recordTypeLabel,
  recordName,
  lastUpdatedAt,
}: {
  recordTypeLabel: string
  recordName?: string
  /**
   * Optional last-updated timestamp — when set, the tooltip
   * reads "Last updated on {time}" instead of the default
   * "Refresh".  Used by the Sales tab listview header chrome
   * where the freshness stamp moved off the subtitle and
   * into the refresh control itself, so the tooltip now
   * doubles as the freshness disclosure.
   */
  lastUpdatedAt?: string
}) {
  const [refreshing, setRefreshing] = useState(false)

  function refresh() {
    setRefreshing(true)
    window.setTimeout(() => setRefreshing(false), 800)
  }

  /*
    Tooltip wording — per the Jun 18 redesign the affordance
    reads as "Sync" (not "Refresh") so the label echoes the
    Salesforce nomenclature for the cross-system data
    handshake the button represents.  When the host threads
    a `lastUpdatedAt` stamp the tooltip surfaces it as
    "Last synced on {timestamp}" so the freshness signal
    doubles as the disclosure.
  */
  const tooltipContent = lastUpdatedAt
    ? `Last synced on ${lastUpdatedAt}`
    : 'Sync'

  return (
    <Tooltip content={tooltipContent} relationship="label" withArrow>
      <Button
        appearance="subtle"
        size="small"
        icon={
          <ArrowClockwise16Regular
            className={refreshing ? 'animate-spin' : undefined}
          />
        }
        aria-label={
          recordName
            ? `Sync ${recordTypeLabel} details for ${recordName}`
            : `Sync ${recordTypeLabel}`
        }
        onClick={(event) => {
          event.stopPropagation()
          refresh()
        }}
      />
    </Tooltip>
  )
}

/** Legacy `···` kebab — used by stacked + factset Lead cards (no popover). */
function OverflowButton({ name }: { name: string }) {
  return (
    <Button
      appearance="subtle"
      size="small"
      icon={<MoreHorizontal16Regular />}
      aria-label={`More actions on ${name}`}
      onClick={(event) => event.stopPropagation()}
    />
  )
}

/** Initials helper used by the inline OwnerPill. */
function ownerInitials(name?: string): string {
  if (!name) return ''
  const parts = name.trim().split(/\s+/)
  if (parts.length === 0) return ''
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

/**
 * Compact owner chip for the adaptive record card body — a small
 * brand avatar with the owner's name. Mirrors the larger OwnerPill
 * rendered in the right-rail detail panels so the two surfaces feel
 * like the same artifact. Exported so sibling adaptive record cards
 * (Opportunity, Account, Contact) can reuse the same person-cell
 * treatment for their `*Owner` fields.
 */
export function OwnerInlinePill({
  name,
  isCurrentUser,
}: {
  name: string
  isCurrentUser?: boolean
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-teams-brand-tint py-0.5 pl-0.5 pr-2 text-[12px] leading-4 text-teams-text-primary">
      <span className="inline-flex size-4 items-center justify-center rounded-full bg-teams-brand text-[9px] font-semibold leading-none text-white">
        {ownerInitials(name)}
      </span>
      <span className="font-medium">
        {name}
        {isCurrentUser ? ' (you)' : null}
      </span>
    </span>
  )
}

/**
 * Truncating email cell for the adaptive card body — collapses long
 * addresses to a single ellipsized line and reveals the full email
 * in a small dark tooltip just below on hover/focus. Exported so
 * sibling adaptive record cards (Contact, etc.) can reuse it.
 */
export function EmailCellWithTooltip({ email }: { email: string }) {
  return (
    <span className="group/email relative block min-w-0 max-w-full">
      <a
        href={`mailto:${email}`}
        onClick={(event) => event.stopPropagation()}
        title={email}
        className="block max-w-full truncate text-teams-accent underline decoration-teams-accent/50 underline-offset-2 hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
      >
        {email}
      </a>
      <span
        role="tooltip"
        className="pointer-events-none invisible absolute left-0 top-full z-20 mt-1 max-w-[260px] truncate rounded-md bg-[#242424] px-2 py-1 text-[12px] font-normal leading-4 text-white opacity-0 shadow-[0_4px_12px_rgb(0_0_0/0.2)] transition-opacity duration-150 group-hover/email:visible group-hover/email:opacity-100 group-focus-within/email:visible group-focus-within/email:opacity-100"
      >
        {email}
      </span>
    </span>
  )
}

/* -------------------------------------------------------------------------- */
/* Legacy field grids (stacked + factset)                                     */
/* -------------------------------------------------------------------------- */

type LeadField = { label: string; value?: string; valueNode?: ReactNode }

/** Slack-style 2-column grid — label above value, generous vertical rhythm. */
function LeadFieldGridStacked({ fields }: { fields: LeadField[] }) {
  const visible = fields.filter((f) => f.value || f.valueNode)
  if (visible.length === 0) return null
  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-4">
      {visible.map((f) => (
        <div key={f.label} className="flex min-w-0 flex-col gap-1">
          <span className="text-[13px] font-normal leading-4 text-teams-text-secondary">
            {f.label}
          </span>
          <span className="break-words text-[14px] font-semibold leading-5 text-teams-text-primary">
            {f.valueNode ?? f.value}
          </span>
        </div>
      ))}
    </div>
  )
}

/** Teams Adaptive Card FactSet layout — label left, value right, single column. */
function LeadFieldGridFactSet({ fields }: { fields: LeadField[] }) {
  const visible = fields.filter((f) => f.value || f.valueNode)
  if (visible.length === 0) return null
  return (
    <div className="flex min-w-0 flex-col gap-2">
      {visible.map((f) => (
        <div
          key={f.label}
          className="grid min-w-0 grid-cols-[120px_minmax(0,1fr)] items-baseline gap-3"
        >
          <span className="text-[13px] font-normal leading-5 text-teams-text-secondary">
            {f.label}
          </span>
          <span className="min-w-0 break-words text-[14px] font-semibold leading-5 text-teams-text-primary">
            {f.valueNode ?? f.value}
          </span>
        </div>
      ))}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Legacy card (stacked + factset)                                            */
/* -------------------------------------------------------------------------- */

function LegacyLeadCard({
  lead,
  embedded,
  layout,
  onOpenDetail,
}: {
  lead: SalesforceLeadCard
  embedded?: boolean
  layout: 'stacked' | 'factset'
  onOpenDetail?: () => void
}) {
  const typography = useTeamsTypography()
  const padX = embedded ? 'px-3' : 'px-4 sm:px-6'
  const { firstName, lastName } = splitName(lead)
  const subtitleAccount = lead.company
  const asOf = asOfFooterText(lead.createdAt)
  const isClickable = Boolean(onOpenDetail)

  const emailNode = lead.email ? (
    <RecordCardLink href={`mailto:${lead.email}`}>{lead.email}</RecordCardLink>
  ) : undefined

  const companyNode = lead.companyUrl ? (
    <RecordCardLink href={lead.companyUrl}>{lead.company}</RecordCardLink>
  ) : undefined

  function handleCardClick(event: React.MouseEvent<HTMLElement>) {
    if (!onOpenDetail) return
    const target = event.target as HTMLElement | null
    if (target && target.closest('a, button')) return
    onOpenDetail()
  }

  function handleCardKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    if (!onOpenDetail) return
    if (event.key !== 'Enter' && event.key !== ' ') return
    const target = event.target as HTMLElement | null
    if (target && target.closest('a, button')) return
    event.preventDefault()
    onOpenDetail()
  }

  const fields: LeadField[] = [
    { label: 'First Name', value: firstName },
    { label: 'Last Name', value: lastName },
    { label: 'Title', value: lead.title },
    { label: 'Company', value: lead.company, valueNode: companyNode },
    { label: 'Phone', value: lead.phone },
    { label: 'Email', value: lead.email, valueNode: emailNode },
  ]

  return (
    <article
      className={`group/leadcard w-full overflow-hidden rounded-md border bg-white text-teams-text-primary transition-shadow ${
        embedded
          ? 'border-[#c8cadf] shadow-[0_1px_2px_rgb(0_0_0/0.06)]'
          : 'max-w-[600px] border-[#d1d1d1] shadow-[0_0_1px_rgb(0_0_0/0.12),0_8px_16px_rgb(0_0_0/0.14)]'
      } ${
        isClickable
          ? 'cursor-pointer hover:border-teams-brand/60 hover:shadow-[0_0_0_1px_rgb(91,95,199,0.35),0_4px_12px_rgb(0_0_0/0.08)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand'
          : ''
      }`}
      data-name={`Adaptive card / Salesforce Lead unfurl (${layout})`}
      data-node-id="59368:170982"
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onClick={isClickable ? handleCardClick : undefined}
      onKeyDown={isClickable ? handleCardKeyDown : undefined}
      aria-label={isClickable ? `Open Lead details for ${lead.name}` : undefined}
    >
      <header className={`flex items-start gap-3 ${padX} ${embedded ? 'py-3' : 'py-4'}`}>
        <LeadGlyphSmall />
        <div className="min-w-0 flex-1">
          <h3 className={`truncate text-teams-text-primary ${typography.cardTitle}`}>
            {lead.name}
          </h3>
          <p className={`mt-0.5 truncate text-teams-text-secondary ${typography.recordType}`}>
            {subtitleAccount ? `Lead · ${subtitleAccount}` : 'Lead'}
          </p>
        </div>
        <OverflowButton name={lead.name} />
      </header>

      <RecordCardDivider embedded={embedded} inset={false} />

      {/*
        Body padding indents past the 32px icon + 12px gap in the
        header so the field-grid labels left-align with the title row's
        text (not with the icon's left edge).
      */}
      <div
        className={`${embedded ? 'pl-[3.5rem] pr-3 py-3' : 'pl-[3.75rem] pr-4 sm:pl-[4.25rem] sm:pr-6 py-4'}`}
      >
        {layout === 'factset' ? (
          <LeadFieldGridFactSet fields={fields} />
        ) : (
          <LeadFieldGridStacked fields={fields} />
        )}
      </div>

      {asOf ? (
        <>
          <RecordCardDivider embedded={embedded} inset={false} />
          <footer
            className={`flex items-center bg-[#f5f5f5] ${padX} ${embedded ? 'py-2' : 'py-2.5'}`}
          >
            <p className="text-[12px] leading-4 text-teams-text-secondary">{asOf}</p>
          </footer>
        </>
      ) : null}
    </article>
  )
}

/* -------------------------------------------------------------------------- */
/* Adaptive card (current explore)                                            */
/* -------------------------------------------------------------------------- */

function EmphasisChip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded bg-teams-brand-tint px-1.5 py-0.5 text-[12px] font-semibold leading-4 text-teams-brand">
      {children}
    </span>
  )
}

function StatusPill({ status }: { status: SalesforceLeadStatus }) {
  return <EmphasisChip>{status}</EmphasisChip>
}

/**
 * Compact label/value FactSet used in the adaptive card body.
 * Labels are short (no trailing colons per design) and sit in a
 * fixed-width grey column on the left; values are bolder dark text
 * on the right. Each row uses a fixed `min-h-6` (24 px) and is
 * top-aligned so a multi-line value (e.g. a wrapping address) keeps
 * its first line flush with the label rather than re-centering and
 * pushing the label down. Empty rows are dropped. Exported so the
 * Account / Contact / Opportunity adaptive cards can reuse the same
 * factset rendering.
 */
export function MiniFactSet({
  items,
  labelWidth,
}: {
  items: { label: string; value?: ReactNode }[]
  labelWidth: number
}) {
  const visible = items.filter(
    (i) => i.value !== undefined && i.value !== '' && i.value !== null,
  )
  if (visible.length === 0) return null
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      {visible.map((it) => (
        <div
          key={it.label}
          className="grid min-h-6 min-w-0 items-start gap-2"
          style={{ gridTemplateColumns: `${labelWidth}px minmax(0, 1fr)` }}
        >
          <span className="pt-px text-[12px] font-normal leading-4 text-teams-text-secondary">
            {it.label}
          </span>
          <span className="min-w-0 break-words text-[13px] font-medium leading-4 text-teams-text-primary">
            {it.value}
          </span>
        </div>
      ))}
    </div>
  )
}

/**
 * Stacked label-over-value variant of {@link MiniFactSet} — used by
 * the Cassidy Alvarez (modal) chat where the adaptive Lead / Account
 * / Contact / Opportunity unfurls present each field as a bold label
 * row with the value flowing below, instead of the compact two-column
 * FactSet rendering used in the other Cassidy variants. Empty rows
 * are dropped so the column doesn't reserve whitespace for missing
 * fields.
 */
export function StackedFactSet({
  items,
}: {
  items: { label: string; value?: ReactNode }[]
}) {
  const typography = useTeamsTypography()
  const visible = items.filter(
    (i) => i.value !== undefined && i.value !== '' && i.value !== null,
  )
  if (visible.length === 0) return null
  return (
    <div className="flex min-w-0 flex-col gap-4">
      {visible.map((it) => (
        <div key={it.label} className="flex min-w-0 flex-col gap-1">
          <span className={`text-teams-text-primary ${typography.fieldLabel}`}>
            {it.label}
          </span>
          <span className="min-w-0 break-words text-[13px] font-normal leading-5 text-teams-text-primary">
            {it.value}
          </span>
        </div>
      ))}
    </div>
  )
}

/**
 * Fluent-style "expand to full view" icon — two diagonally-opposed
 * L-shaped arrowheads (top-right + bottom-left) pointing outward,
 * with short diagonal shafts toward the center. Used in the
 * Cassidy Alvarez (modal) chat as an explicit affordance for
 * launching the task-module modal from an adaptive card header.
 */
export function IconExpand({ className = 'size-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M9 3h4v4M7 13H3V9M13 3 9 7M3 13l4-4"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Header-mounted expand button rendered to the immediate left of the
 * record card's {@link HeaderMoreMenu}. Wraps a tappable button with
 * an aria-label scoped to the active record name so the action reads
 * sensibly to screen readers (e.g. "Expand Account details for
 * Northwind Foods"). Click-bubbling is stopped so the parent card's
 * whole-surface click handler doesn't double-fire.
 */
export function HeaderExpandButton({
  recordTypeLabel,
  name,
  onClick,
}: {
  recordTypeLabel: string
  name: string
  onClick: () => void
}) {
  return (
    <Button
      appearance="subtle"
      size="small"
      icon={<IconExpand />}
      aria-label={`Expand ${recordTypeLabel} details for ${name}`}
      onClick={(event) => {
        event.stopPropagation()
        onClick()
      }}
    />
  )
}

/**
 * Brand-tinted checkbox glyph used in the adaptive Lead card body to
 * render the `Decision Maker` flag — visually matches the
 * `IconCheckbox` rendering inside `SalesforceLeadDetailPanel` so the
 * card → panel transition reads as a continuation of the same row.
 * Hidden from assistive tech because the surrounding label
 * ("Decision Maker") + the panel's full Yes/No semantics already
 * convey the value, and stacking a checkbox role here would be
 * misleading (it isn't an interactive control inside the unfurl).
 */
function DecisionCheckbox({ checked }: { checked: boolean }) {
  if (!checked) {
    return (
      <span
        aria-hidden
        className="inline-block size-[18px] rounded border border-[#bdbdbd] bg-white align-middle"
      />
    )
  }
  return (
    <span
      aria-hidden
      className="inline-flex size-[18px] items-center justify-center rounded bg-teams-brand text-white align-middle"
    >
      <svg viewBox="0 0 12 12" className="size-3" fill="none">
        <path
          d="m2.5 6.2 2.4 2.4 4.6-4.6"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}

/**
 * Compact Lead unfurl card — pixel-mirrors the compact
 * factset opportunity chrome used by the Record Mention flow's
 * `RecordMentionOpportunityCard` (in {@link MainStage}), rebadged
 * for the Lead schema.  Rendered in place of the default
 * {@link AdaptiveLeadCard} for glance-only adaptive unfurls (see
 * the dispatch in {@link AdaptiveLeadCard} below).
 *
 * Structural parity with `RecordMentionOpportunityCard`:
 *   - `article.relative w-full max-w-[640px] overflow-hidden
 *     rounded-[8px] border border-[#d1d1d1] bg-white
 *     shadow-[0_2px_4px_rgba(0,0,0,0.04),0_0_2px_rgba(0,0,0,0.06)]`
 *   - Header: 36px Lead icon + record name (h3, 16/22 semibold) +
 *     "Lead" subtitle + optional `Open in Salesforce ↗` external-
 *     link trigger tucked into the top-right.
 *   - Body: single `dl.grid grid-cols-2 gap-x-6 gap-y-5` factset
 *     with 8 Lead fields (Title / Lead Owner / Company / Lead
 *     Source / Industry / Email / Decision Timeframe / Decision
 *     Maker) interleaved column-first so the 4-row output mirrors
 *     the Jordan Reeves reference the user shared.
 *   - Footer: `RecordCardSalesforceFooter` when
 *     `attributionUpdatedAt` is provided (matches the user's
 *     "keep the footer like this" instruction — the "Data
 *     provided by Salesforce · Last Updated Today, HH:MM" band
 *     stays intact edge-to-edge under the body).
 *
 * Preserved from the legacy adaptive card:
 *   - `onOpenDetail` clickability → same whole-surface click
 *     handler, hover ring, focus outline, aria-label so the card
 *     still opens the right-rail Lead panel on the GA Cassidy /
 *     Christy chats.
 *   - `HeaderMoreMenu` kebab — the compact factset is otherwise
 *     bare of chrome, so keeping the `···` popover preserves the
 *     "Copy link / Share / Clone record / Open in Salesforce"
 *     entry point the GA adaptive card already offers.
 *
 * Intentionally NOT supported here — callers requesting these
 * features fall through to the full AdaptiveLeadCard render (see
 * the dispatch in `AdaptiveLeadCard`):
 *   - `inlineExpand` — the "Show more / Show less" chrome relies
 *     on the full StackedFactSet layout to look right; the
 *     compact factset was designed as a one-shot glance card,
 *     not an expandable surface.
 *   - `forceExpanded` — same reason: the modal task-module
 *     variant renders the card in its permanently-expanded form
 *     with the full panel body inline underneath, which needs
 *     the AdaptiveLeadCard's body chrome.
 *   - `mvpChrome` — MVP chrome is a distinct visual language
 *     with brand hyperlink owner rows + hidden status pill; it
 *     doesn't compose with the compact factset (and shouldn't
 *     ever fire on the GA bundle anyway since MVP scope only
 *     ships from the mvpdesign / pilot variants).
 */
function GaCompactLeadCard({
  lead,
  onOpenDetail,
  attributionUpdatedAt,
}: {
  lead: SalesforceLeadCard
  onOpenDetail?: () => void
  attributionUpdatedAt?: string
}) {
  const decisionMakerText =
    lead.decisionMaker === undefined
      ? undefined
      : lead.decisionMaker
        ? 'Yes'
        : 'No'
  /*
   * Column-first interleaving so the rendered 4-row output
   * matches the Jordan Reeves reference the user shared:
   *   row 1 → Title            | Lead Owner
   *   row 2 → Company          | Lead Source
   *   row 3 → Industry         | Email
   *   row 4 → Decision Timeframe | Decision Maker
   * Missing fields render as `—` so the grid keeps a stable
   * 4-row rhythm even for sparser Lead payloads.
   */
  const fields: Array<{ label: string; value: string | undefined }> = [
    { label: 'Title', value: lead.title },
    { label: 'Lead Owner', value: lead.owner },
    { label: 'Company', value: lead.company },
    { label: 'Lead Source', value: lead.source },
    { label: 'Industry', value: lead.industry },
    { label: 'Email', value: lead.email },
    { label: 'Decision Timeframe', value: lead.decisionTimeframe },
    { label: 'Decision Maker', value: decisionMakerText },
  ]

  const isClickable = Boolean(onOpenDetail)

  function handleCardClick(event: React.MouseEvent<HTMLElement>) {
    if (!onOpenDetail) return
    const target = event.target as HTMLElement | null
    if (target && target.closest('a, button')) return
    onOpenDetail()
  }

  function handleCardKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    if (!onOpenDetail) return
    if (event.key !== 'Enter' && event.key !== ' ') return
    const target = event.target as HTMLElement | null
    if (target && target.closest('a, button')) return
    event.preventDefault()
    onOpenDetail()
  }

  return (
    <article
      className={`relative w-full max-w-[640px] overflow-hidden rounded-[8px] border border-[#d1d1d1] bg-white text-teams-text-primary shadow-[0_2px_4px_rgba(0,0,0,0.04),0_0_2px_rgba(0,0,0,0.06)] ${
        isClickable
          ? 'cursor-pointer transition-shadow hover:border-teams-brand/60 hover:shadow-[0_0_0_1px_rgb(91,95,199,0.35),0_4px_12px_rgb(0_0_0/0.08)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand'
          : ''
      }`}
      aria-label={`${lead.name} Lead record card`}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onClick={isClickable ? handleCardClick : undefined}
      onKeyDown={isClickable ? handleCardKeyDown : undefined}
      data-name="Salesforce Lead unfurl (GA compact)"
    >
      <header className="flex items-start gap-3 px-5 pt-5 pb-4">
        <img
          src={leadIconUrl}
          alt=""
          aria-hidden
          draggable={false}
          className="size-9 shrink-0 select-none"
        />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[16px] font-semibold leading-[22px] text-[#242424]">
            {lead.name}
          </h3>
          <p className="truncate text-[13px] leading-[18px] text-[#616161]">
            Lead
          </p>
        </div>
        {/*
          Header trailing cluster — Open-in-Salesforce external-
          link icon (mirrors the Omega record-mention card's
          top-right trigger, target the user's reference), plus
          the standard {@link HeaderMoreMenu} kebab so the
          compact GA card doesn't lose the "Copy link / Share /
          Clone record / Open in Salesforce" entry point the
          full AdaptiveLeadCard offers.
        */}
        <div className="flex shrink-0 items-center gap-0.5">
          {lead.url ? (
            <a
              href={lead.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${lead.name} in Salesforce`}
              onClick={(event) => event.stopPropagation()}
              className="grid size-7 place-items-center rounded text-teams-text-secondary transition-colors hover:bg-black/[0.05] hover:text-teams-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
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
          <HeaderMoreMenu
            name={lead.name}
            url={lead.url}
            cloneSource={{
              recordTypeLabel: 'Lead',
              iconUrl: leadIconUrl,
              summary: [
                { label: 'Company', value: lead.company ?? '—' },
                { label: 'Title', value: lead.title ?? '—' },
                { label: 'Status', value: lead.status ?? '—' },
                { label: 'Owner', value: lead.owner ?? '—' },
              ],
            }}
          />
        </div>
      </header>

      <div className="border-t border-[#e0e0e0] px-5 py-5">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-5 text-[13px] leading-[18px]">
          {fields.map((f) => (
            <div key={f.label} className="min-w-0">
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

      {attributionUpdatedAt ? (
        /*
          Preserve the canonical "Data provided by Salesforce ·
          Last Updated Today, HH:MM" band per the user's "keep
          the footer like this" instruction.  Same
          {@link RecordCardSalesforceFooter} the full
          AdaptiveLeadCard uses so the footer chrome stays
          pixel-identical across the GA compact + full-fat
          renders.
        */
        <RecordCardSalesforceFooter
          recordTypeLabel="Lead"
          recordName={lead.name}
          updatedAt={attributionUpdatedAt}
          embedded={false}
          variant="last-refresh"
          recordUrl={lead.url}
        />
      ) : null}
    </article>
  )
}

function AdaptiveLeadCard({
  lead,
  embedded,
  onOpenDetail,
  inlineExpand,
  forceExpanded,
  /*
   * Stacked label-over-value FactSet is now the canonical
   * rendering for adaptive Lead unfurls across every variant —
   * same Jun 22 design call that flipped the Opportunity card
   * (and the Account / Contact cards) to the stacked layout.
   * Callers can still pass `stackedFields={false}` to opt back
   * into the compact MiniFactSet, but none do today.
   */
  stackedFields = true,
  attributionUpdatedAt,
  mvpChrome,
}: {
  lead: SalesforceLeadCard
  embedded?: boolean
  onOpenDetail?: () => void
  inlineExpand?: boolean
  forceExpanded?: boolean
  stackedFields?: boolean
  attributionUpdatedAt?: string
  mvpChrome?: boolean
}) {
  const typography = useTeamsTypography()
  /*
   * Inline-expand mode (current-explore chat) — local boolean state
   * drives whether the panel-style detail body is rendered inside
   * the card. When this mode is enabled the card no longer fires the
   * `onOpenDetail` callback; clicks just toggle the expansion.
   * `forceExpanded` overrides this state and is used by the modal
   * variant to render the card permanently in its expanded form.
   */
  const [expanded, setExpanded] = useState(false)
  const isExpanded = forceExpanded || expanded
  const showInlineFooter = inlineExpand && !forceExpanded
  const showExpandedBody = (inlineExpand || forceExpanded) && isExpanded
  /*
   * Horizontal padding is shared between the header and body so the
   * field labels in the body grid line up exactly with the left edge
   * of the Lead icon avatar in the header. Right padding is the same
   * value so the right-most value cells line up with the trailing
   * `···` more-menu button.
   *
   *   embedded     → px-4 (16px) — sits inside a chat bubble, modest
   *                  inset is enough.
   *   non-embedded → px-6 (24px) — standalone card, more generous
   *                  breathing room.
   */
  const padX = embedded ? 'px-4' : 'px-6'
  const padYHeader = embedded ? 'py-3' : 'py-4'
  /*
   * The body keeps its existing top padding but gains a fixed 24 px
   * tail (`pb-6`) under the last factset row. This visually anchors
   * the bottom of the card and separates the values from the rounded
   * border edge.
   */
  /*
   * The body keeps its existing top padding but the bottom tail is
   * trimmed to `pb-3` when an inline-expand footer is present so the
   * footer rests flush against the body without an oversized gap.
   * Modal (`forceExpanded`) renders the card without a footer at all,
   * so the body tail gets full breathing room above the divider.
   */
  const padYBody = embedded
    ? showInlineFooter ? 'pt-3 pb-3' : 'pt-3 pb-6'
    : showInlineFooter ? 'pt-4 pb-4' : 'pt-4 pb-6'
  /*
   * In inline-expand mode the card is always interactive — clicks
   * toggle expansion, even when no `onOpenDetail` is provided.
   * `forceExpanded` cards (modal display) are non-interactive — the
   * modal is already open, so clicks do nothing.
   */
  const isClickable = forceExpanded ? false : inlineExpand ? true : Boolean(onOpenDetail)

  function activateCard() {
    if (forceExpanded) return
    if (inlineExpand) {
      // Card-click only expands — never collapses. Collapsing must
      // happen via the explicit "Show less" footer button so users
      // don't accidentally close the panel-style body by clicking
      // somewhere inside it.
      if (!expanded) setExpanded(true)
      return
    }
    if (onOpenDetail) onOpenDetail()
  }

  function handleCardClick(event: React.MouseEvent<HTMLElement>) {
    const target = event.target as HTMLElement | null
    if (target && target.closest('a, button')) return
    activateCard()
  }

  function handleCardKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    if (event.key !== 'Enter' && event.key !== ' ') return
    const target = event.target as HTMLElement | null
    if (target && target.closest('a, button')) return
    event.preventDefault()
    activateCard()
  }

  /*
   * Adaptive card body now exposes a Lead Owner row (col 1, top) and a
   * dedicated Company Website row (col 2). The Company row reverts to
   * plain text since the URL gets its own dedicated row immediately
   * below it — keeping each row focused on a single value.
   */
  /*
   * `Company Website` is no longer surfaced in the inline-body
   * field cap (we cap at 8 fields per card; see the comment in the
   * FactSet block below). The full URL still renders in the
   * right-rail Lead detail panel + inline expand body, so we
   * deliberately drop the `websiteNode` computation here.
   */

  /*
   * Owner cell render — mirrors the Opportunity card's mvpChrome
   * pattern: brand hyperlink under MVP chrome (so the Lead Owner
   * reads as a click-through, consistent with the MVP listview
   * Name column), {@link OwnerInlinePill} initials chip under the
   * default GA chrome (so the owner cell reads as the same
   * person-pill across all GA record cards).  `lead.url` doubles
   * as the link target — the prototype doesn't expose a
   * dedicated owner URL on the Lead payload, but the link is
   * `preventDefault`'d anyway (demo cards), so the href is just
   * for tooltip / copy / a11y completeness.
   */
  const ownerNode = lead.owner
    ? mvpChrome
      ? (
        <a
          href={lead.url ?? '#'}
          onClick={(event) => {
            event.preventDefault()
            event.stopPropagation()
          }}
          className="block max-w-full truncate text-teams-brand underline decoration-teams-brand underline-offset-2 hover:opacity-90"
        >
          {lead.owner}
        </a>
      )
      : <OwnerInlinePill name={lead.owner} isCurrentUser={lead.ownerIsCurrentUser} />
    : undefined

  const decisionMakerNode =
    lead.decisionMaker !== undefined ? (
      <DecisionCheckbox checked={lead.decisionMaker} />
    ) : undefined

  return (
    <article
      className={`group/leadcard w-full overflow-hidden rounded-md border bg-white text-teams-text-primary transition-shadow ${
        embedded
          ? 'border-[#c8cadf] shadow-[0_1px_2px_rgb(0_0_0/0.06)]'
          : 'max-w-[600px] border-[#d1d1d1] shadow-[0_0_1px_rgb(0_0_0/0.12),0_8px_16px_rgb(0_0_0/0.14)]'
      } ${
        isClickable
          ? 'cursor-pointer hover:border-teams-brand/60 hover:shadow-[0_0_0_1px_rgb(91,95,199,0.35),0_4px_12px_rgb(0_0_0/0.08)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand'
          : ''
      }`}
      data-name="Adaptive card / Salesforce Lead unfurl (adaptive)"
      data-node-id="59368:170982"
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onClick={isClickable ? handleCardClick : undefined}
      onKeyDown={isClickable ? handleCardKeyDown : undefined}
      aria-label={isClickable ? `Open Lead details for ${lead.name}` : undefined}
    >
      {/*
        `overflow-visible` on the article (in place of the usual
        `overflow-hidden`) so the More-menu popover and the email
        truncation tooltip can extend past the card's bottom edge
        without being clipped by the rounded border.
      */}
      <header className={`flex items-center gap-3 ${padX} ${padYHeader}`}>
        <LeadGlyphAvatar size={embedded ? 36 : 40} />
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-2">
            <h3 className={`truncate text-teams-text-primary ${typography.cardTitle}`}>
              {lead.name}
            </h3>
            {/*
              Status emphasis pill hidden on the MVP chrome variant —
              matches the Opportunity card's StageHeaderPill gating
              ({@link mvpChrome}).  The status value still surfaces
              elsewhere (clone summary, right-rail panel header) so
              dropping the chip just trims redundant chrome.
            */}
            {lead.status && !mvpChrome ? <StatusPill status={lead.status} /> : null}
          </div>
          <p className={`truncate text-teams-text-secondary ${typography.recordType}`}>Lead</p>
        </div>
        {/*
          {@link HeaderMoreMenu} kebab hidden on the MVP chrome
          variant — same rationale as the Opportunity card.  The
          footer's `Open in Salesforce ↗` link is the
          deck-approved escape hatch for MVP cards; the kebab
          surfaces other actions the MVP demo isn't ready to
          resolve.  GA cards keep the kebab.
        */}
        {mvpChrome ? null : (
          <HeaderMoreMenu
            name={lead.name}
            url={lead.url}
            cloneSource={{
              recordTypeLabel: 'Lead',
              iconUrl: leadIconUrl,
              summary: [
                { label: 'Company', value: lead.company ?? '—' },
                { label: 'Title', value: lead.title ?? '—' },
                { label: 'Status', value: lead.status ?? '—' },
                { label: 'Owner', value: lead.owner ?? '—' },
              ],
            }}
          />
        )}
      </header>

      <RecordCardDivider embedded={embedded} inset={Boolean(mvpChrome)} />

      {/*
        Columns 1 and 2 of the original spec are intentionally swapped
        here — Title / Company / Company Website / Industry /
        Decision Timeframe now lead on the left, with Lead Owner / Lead
        Source / Phone / Email / Decision Maker mirrored on the right.
      */}
      <div className={`grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 ${padX} ${padYBody}`}>
        {stackedFields ? (
          <>
            {/*
             * Inline-body field cap: only 8 fields surface here so the
             * adaptive card stays glanceable in chat. The remaining
             * Salesforce fields (Company Website, Phone, etc.) live in
             * the right-rail detail panel / inline expand body.
             */}
            <StackedFactSet
              items={[
                { label: 'Title', value: lead.title },
                { label: 'Company', value: lead.company },
                { label: 'Industry', value: lead.industry },
                { label: 'Decision Timeframe', value: lead.decisionTimeframe },
              ]}
            />
            <StackedFactSet
              items={[
                { label: 'Lead Owner', value: ownerNode },
                { label: 'Lead Source', value: lead.source },
                {
                  label: 'Email',
                  value: lead.email ? <EmailCellWithTooltip email={lead.email} /> : undefined,
                },
                { label: 'Decision Maker', value: decisionMakerNode },
              ]}
            />
          </>
        ) : (
          <>
            <MiniFactSet
              labelWidth={120}
              items={[
                { label: 'Title', value: lead.title },
                { label: 'Company', value: lead.company },
                { label: 'Industry', value: lead.industry },
                { label: 'Decision Timeframe', value: lead.decisionTimeframe },
              ]}
            />
            <MiniFactSet
              labelWidth={96}
              items={[
                { label: 'Lead Owner', value: ownerNode },
                { label: 'Lead Source', value: lead.source },
                {
                  label: 'Email',
                  value: lead.email ? <EmailCellWithTooltip email={lead.email} /> : undefined,
                },
                { label: 'Decision Maker', value: decisionMakerNode },
              ]}
            />
          </>
        )}
      </div>

      {showExpandedBody ? (
        <>
          <RecordCardDivider embedded={embedded} inset={Boolean(mvpChrome)} />
          <div className="py-2 pb-4">
            <SalesforceLeadDetailBody lead={lead} />
          </div>
        </>
      ) : null}

      {showInlineFooter ? (
        <>
          <RecordCardDivider embedded={embedded} inset={Boolean(mvpChrome)} />
          <RecordCardInlineExpandFooter
            open={expanded}
            onToggle={() => setExpanded((v) => !v)}
            recordTypeLabel="Lead"
            embedded={embedded}
          />
        </>
      ) : null}

      {attributionUpdatedAt ? (
        <>
          {/*
            Attribution-footer divider stays full-bleed even on
            MVP chrome — the gray `#fafafa` footer band reads as
            a discrete attribution row, so the rule above it has
            to run edge-to-edge to clearly delineate the band.
            Mirrors the Opportunity card's footer-divider
            handling.
          */}
          <RecordCardDivider embedded={embedded} inset={false} />
          <RecordCardSalesforceFooter
            recordTypeLabel="Lead"
            recordName={lead.name}
            updatedAt={attributionUpdatedAt}
            embedded={embedded}
            variant={mvpChrome ? 'open-in-salesforce' : 'last-refresh'}
            recordUrl={lead.url}
          />
        </>
      ) : null}
    </article>
  )
}

/* -------------------------------------------------------------------------- */
/* Public dispatcher                                                          */
/* -------------------------------------------------------------------------- */

/**
 * Salesforce Lead unfurl card — three render variants tied to the
 * three Cassidy demo chats:
 *
 * - `stacked`  → original Slack-style two-column grid (archived v1)
 * - `factset`  → Teams Adaptive Card FactSet layout (archived v2)
 * - `adaptive` → pixel-port of the production AdaptiveCard schema
 *   (current explore) — Lead icon avatar, `···` overflow, Lead Status
 *   emphasis chip and a Description / relationship-tip row.
 *
 * The legacy variants share their chrome (Lead PNG icon header, `···`
 * overflow button, "As of {date}" footer) and only diverge in the
 * field-grid layout. The adaptive variant is a separate composition
 * with no footer.
 */
export function SalesforceLeadUnfurlCard({
  lead,
  embedded,
  layout = 'stacked',
  onOpenDetail,
  inlineExpand,
  forceExpanded,
  stackedFields,
  attributionUpdatedAt,
  mvpChrome,
}: Props) {
  if (layout === 'adaptive') {
    /*
     * Redirect adaptive Lead unfurls to the compact factset
     * {@link GaCompactLeadCard} that mirrors the Record Mention
     * Opportunity card's chrome (rounded-[8px] border-[#d1d1d1]
     * shell, 36px Lead icon + "Lead" subtitle + Open-in-SF
     * external-link trigger + kebab, `dl.grid grid-cols-2` body
     * with 8 Lead fields, and the "Data provided by Salesforce
     * · Last Updated …" band pinned to the bottom when
     * `attributionUpdatedAt` is set).  Gated at the dispatcher
     * (not inside {@link AdaptiveLeadCard}) so `AdaptiveLeadCard`'s
     * hooks always run when it's mounted (Rules of Hooks stays
     * trivially satisfied).
     *
     * Gated so the compact card only fires where its
     * glance-only chrome makes sense:
     *   - `!inlineExpand` — the "Show more / Show less" chrome
     *     relies on the AdaptiveLeadCard's StackedFactSet body
     *     to layer the panel-detail body underneath.
     *   - `!forceExpanded` — the modal task-module variant
     *     renders the fully-expanded card inline (also needs
     *     the AdaptiveLeadCard body chrome).
     *   - `!mvpChrome` — MVP chrome is a distinct visual
     *     language (brand hyperlink owner rows, hidden status
     *     pill) that doesn't compose with the compact factset.
     */
    if (
      !inlineExpand &&
      !forceExpanded &&
      !mvpChrome
    ) {
      return (
        <GaCompactLeadCard
          lead={lead}
          onOpenDetail={onOpenDetail}
          attributionUpdatedAt={attributionUpdatedAt}
        />
      )
    }
    return (
      <AdaptiveLeadCard
        lead={lead}
        embedded={embedded}
        onOpenDetail={onOpenDetail}
        inlineExpand={inlineExpand}
        forceExpanded={forceExpanded}
        stackedFields={stackedFields}
        attributionUpdatedAt={attributionUpdatedAt}
        mvpChrome={mvpChrome}
      />
    )
  }
  return (
    <LegacyLeadCard
      lead={lead}
      embedded={embedded}
      layout={layout}
      onOpenDetail={onOpenDetail}
    />
  )
}
