import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  ChevronDown16Regular,
  Dismiss16Regular,
  Edit16Regular,
} from '@fluentui/react-icons'
import type {
  SalesforceAccountPlanCard,
  SalesforceAccountPlanStatus,
} from './chatTypes'
import { RecordCardDivider, RecordCardLink } from './RecordCardField'
import {
  HeaderMoreMenu,
  RecordCardSalesforceFooter,
  RecordGlyphAvatar,
} from './SalesforceLeadUnfurlCard'
import { RecordCardInlineExpandFooter } from './RecordCardInlineExpand'
import { useStatusPillClasses, type StatusTone } from './teamsStatusPill'
import { useTeamsTypography } from './teamsTypography'
import accountIconUrl from '../assets/salesforce/account.png'

export type AccountPlanCardLayout = 'stacked' | 'factset' | 'adaptive' | 'full'

type Props = {
  plan: SalesforceAccountPlanCard
  embedded?: boolean
  /**
   * - `stacked` / `factset` → archived legacy chats. Original
   *   collapsible Slack-style card.
   * - `adaptive` → current explore — pixel-port of the Lead /
   *   Account / Contact / Opportunity adaptive card chrome
   *   (avatar header + name + status pill + kebab + 3-tile
   *   `HighlightStrip` body — Annual revenue / Employees /
   *   Industry — matching the Omega close-plan visual; click-
   *   through opens the right-rail Account panel's Plan tab).
   * - `full` → always-expanded canvas used inside the right-rail
   *   Account Plan tab body. Same avatar header / kebab chrome as the
   *   adaptive variant, with the full plan content (highlight strip,
   *   narrative sections, SWOT 2x2 grid) rendered inline below. Not
   *   click-through.
   */
  layout?: AccountPlanCardLayout
  /**
   * When provided (only honored by the `adaptive` layout), the entire
   * card becomes clickable; clicks outside `<a>` / `<button>` invoke
   * this to open the right-rail Account detail panel on the Account
   * Plan tab. Ignored when `inlineExpand` is `true`.
   */
  onOpenDetail?: () => void
  /**
   * When `true` (adaptive layout only), the card swaps the right-rail
   * panel click-through for an inline "Show more / Show less" footer.
   * Expanding the card swaps the collapsed `HighlightStrip` body
   * for the full plan canvas (Highlight strip, Account Vision,
   * Strategic Priorities / Customer KPIs / SWOT 2x2, etc.) — the
   * same content the Account panel's Plan tab surfaces.
   */
  inlineExpand?: boolean
  /**
   * When `true` (adaptive layout only), the card is locked in its
   * fully-expanded state — used by the task-module modal.
   */
  forceExpanded?: boolean
  /**
   * When set (adaptive layout only), the card renders the shared
   * Salesforce attribution footer at the bottom — see
   * `RecordCardSalesforceFooter`. Sourced from the chat message
   * timestamp on the Cassidy Alvarez (current) chat.
   */
  attributionUpdatedAt?: string
  /**
   * Optional override for the subtitle rendered under the plan name
   * in the modern card chrome (`adaptive` / `full` / `LegacyPlanCard`
   * modern variant). Also flows into the
   * `RecordCardSalesforceFooter`'s `recordTypeLabel` and the card's
   * `aria-label`, so screen readers / hover text stay in sync.
   * Defaults to `"Account Plan"`. Used by the Omega channel to
   * surface the close-plan card as "Close Plan".
   */
  recordTypeLabel?: string
  /**
   * Optional override for the header glyph used by the modern card
   * chrome. Defaults to the Salesforce Account PNG. The Omega
   * channel passes the Opportunity PNG so the close-plan card reads
   * as an Opportunity-rooted artifact rather than the underlying
   * Account.
   */
  iconUrl?: string
  /**
   * Forwards to {@link FullPlanBody}'s `opportunityFocused` prop —
   * only meaningful for `layout="full"`. Switches narrative section
   * titles to deal-strategy vocabulary so the same plan data
   * renders as an Opportunity-level close plan.
   */
  opportunityFocused?: boolean
  /**
   * When `true` (adaptive / full layouts only), the card switches
   * to the MVP chrome set — same polish the Opportunity / Lead /
   * Account / Contact cards receive via their `mvpChrome` prop,
   * so plan unfurls dropped into the MVP Agentforce surfaces read
   * as the canonical "updated record detail" treatment:
   *
   *   - Header → body divider renders inset; footer divider stays
   *     full-bleed.
   *   - Status emphasis pill in the header is hidden.
   *   - {@link HeaderMoreMenu} kebab is hidden.
   *   - Footer uses `variant="open-in-salesforce"` (no
   *     "Last refresh" text, no refresh button).
   *
   * Default keeps the canonical GA chrome.
   */
  mvpChrome?: boolean
  /**
   * When `true`, suppresses the status emphasis pill (e.g. "IN
   * PROGRESS") in the card header without flipping any of the
   * other `mvpChrome` chrome changes (divider inset, kebab
   * visibility, footer variant).  Useful for chat-side close-plan
   * bubbles where the surrounding Agentforce framing already
   * names the artifact and the pill reads as redundant chrome.
   */
  hideStatusPill?: boolean
  /**
   * When `true` (full layout only), the inner card header (avatar +
   * plan name + record-type subtitle + kebab) is suppressed.  The
   * right-rail Account / Opportunity panels enable this now that
   * the outer `SalesforceRecordDetailShell` carries the same chrome
   * on the panel header itself.
   */
  hideHeader?: boolean
  /**
   * When `true` (full layout only), the inner Salesforce
   * attribution footer is suppressed.  Companion to {@link hideHeader}
   * — the right-rail panel shell renders the sticky footer at the
   * bottom of the entire panel, so the inner footer would double-up.
   */
  hideFooter?: boolean
}

/* -------------------------------------------------------------------------- */
/* Status pill                                                                */
/* -------------------------------------------------------------------------- */

/**
 * Maps an Account Plan status onto the Fluent 2 semantic tone set
 * (see {@link statusPillClasses}). Draft / Archived collapse onto
 * neutral; In Progress is the "in-flight" info tone; Active is the
 * positive-outcome green; Approved uses the Teams brand tint to
 * distinguish "ready to execute" from "still being executed".
 */
function planStatusTone(status: SalesforceAccountPlanStatus): StatusTone {
  switch (status) {
    case 'Draft':
      return 'neutral'
    case 'In Progress':
      return 'info'
    case 'Active':
      return 'success'
    case 'Approved':
      return 'brand'
    case 'Archived':
      return 'neutral'
  }
}

function StatusPill({ status }: { status: SalesforceAccountPlanStatus }) {
  const pillClasses = useStatusPillClasses()
  return (
    <span
      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${pillClasses[planStatusTone(status)]}`}
    >
      {status}
    </span>
  )
}

/* -------------------------------------------------------------------------- */
/* Common pieces                                                              */
/* -------------------------------------------------------------------------- */

/**
 * Salesforce "Account Plan" object icon. Account Plan is a child
 * object of Account in the Salesforce object model and Figma uses the
 * same `account.png` SLDS Action Icon for the canvas header
 * (`Property_1_Accounts`).
 */
function AccountPlanGlyph() {
  return (
    <img
      src={accountIconUrl}
      alt=""
      aria-hidden
      className="size-10 shrink-0 select-none"
      draggable={false}
    />
  )
}

function ExternalLinkGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" aria-hidden>
      <path
        d="M9 3h4v4M13 3 7.5 8.5M11 9.5V12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h2.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ChevronGlyph({ open }: { open: boolean }) {
  return (
    <ChevronDown16Regular
      className={`size-4 shrink-0 text-teams-icon transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
    />
  )
}

/**
 * Highlights strip — three big-number metrics in a rounded bordered
 * card. Mirrors the "Highlights" row in the Figma `account plan canvas`
 * (node `59351:87662`) but compacted for the chat unfurl context.
 */
function HighlightStrip({
  annualRevenue,
  employees,
  industry,
}: {
  annualRevenue?: string
  employees?: string
  industry?: string
}) {
  const items = [
    { value: annualRevenue, label: 'Annual revenue' },
    { value: employees, label: 'Employees' },
    { value: industry, label: 'Industry' },
  ].filter((i) => Boolean(i.value))
  if (items.length === 0) return null
  /*
   * `gap-x-3` (12px) keeps the three columns apart at the right-rail
   * panel's 420px width without crowding "Employees" against
   * "Industry". `px-4` and `py-2.5` shrink the strip's outer padding
   * accordingly so the BANs read as a tight summary card. Inner
   * values use `truncate` so unusually long industry labels clip
   * gracefully instead of pushing the next column off-frame.
   */
  return (
    <div className="flex flex-wrap gap-x-3 gap-y-2 rounded-2xl border border-[#c9c9c9] bg-white px-4 py-2.5">
      {items.map((it) => (
        <div key={it.label} className="min-w-0 flex-1">
          <p className="truncate text-[18px] font-medium leading-7 text-[#0d0d0d]">
            {it.value}
          </p>
          <p className="truncate text-[11px] leading-4 text-teams-text-secondary">
            {it.label}
          </p>
        </div>
      ))}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Section collapse plumbing                                                   */
/* -------------------------------------------------------------------------- */

/**
 * Context that opts a subtree of sections into collapsible
 * behavior.  Default (no provider) means non-collapsible —
 * sections render their title + body inline, matching the pre-
 * close-plan visual.  When a provider is mounted (only by
 * `FullPlanBody` under `opportunityFocused`), every wrapped
 * `CollapsibleSection` becomes click-to-toggle and snaps to
 * `forceTarget` whenever `forceVersion` bumps — the mechanic the
 * "Expand all / Collapse all" toolbar drives.
 */
type CollapseContextValue = {
  /** Monotonic counter — sections re-sync open state when this changes. */
  forceVersion: number
  /** Desired open state to snap to on the next `forceVersion` bump. */
  forceTarget: boolean
}
const SectionCollapseContext = createContext<CollapseContextValue | null>(null)

/**
 * Generic collapsible section wrapper used by every close-plan
 * body section.  Header row carries the section title on the
 * left, an optional `badge` slot pushed to the right (via
 * `ml-auto`), and a chevron on the far right that rotates with
 * open state.  Click anywhere on the header row toggles.  When
 * no `SectionCollapseContext.Provider` is mounted upstream, the
 * component falls back to its non-collapsible variant (no
 * chevron, no click target) — preserves the original Account-
 * plan / archived-chat appearance.
 */
/* -------------------------------------------------------------------------- */
/* Section edit context — close-plan side panel "edit each section" UX       */
/*                                                                            */
/* `FullPlanBody` mounts this provider so every wrapped `NarrativeSection`    */
/* can register a draft text edit for its section (keyed by id) into a        */
/* shared pending dictionary. The provider exposes the dictionary via         */
/* `getEdit` + the mutator via `setEdit`. Once `pendingEdits` is non-empty,   */
/* the panel renders a sticky "Confirm Updates / Cancel" footer at the       */
/* bottom; Confirm promotes every pending entry to `committedEdits` which     */
/* take over the displayed paragraph / bullets for the section.               */
/* -------------------------------------------------------------------------- */

type SectionEditContextValue = {
  getEdit: (id: string) => string | undefined
  setEdit: (id: string, value: string | undefined) => void
}

const SectionEditContext = createContext<SectionEditContextValue | null>(null)

/** Serialize a string[] of bullets into newline-separated text for editing. */
function bulletsToText(bullets: string[] | undefined): string {
  return (bullets ?? []).join('\n')
}

/** Parse newline-separated edit text back into a trimmed bullet array. */
function textToBullets(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/^[\s•\-\*]+/, '').trim())
    .filter((line) => line.length > 0)
}

function CollapsibleSection({
  title,
  badge,
  defaultOpen = true,
  children,
  headerExtra,
  forceOpen,
}: {
  title: string
  badge?: ReactNode
  defaultOpen?: boolean
  children: ReactNode
  /**
   * Optional trailing affordance rendered to the right of the section
   * title (and left of any `badge`). Used by editable narrative
   * sections to surface a hover-revealed pencil / close button.
   */
  headerExtra?: ReactNode
  /**
   * When `true`, the section is locked open and the toggle button
   * becomes a no-op. Used by editable sections in active edit mode
   * so the body (the textarea) stays visible regardless of the
   * collapse state — closing while editing would hide the editor.
   */
  forceOpen?: boolean
}) {
  const ctx = useContext(SectionCollapseContext)
  const collapsible = ctx !== null
  const [open, setOpen] = useState(defaultOpen)
  const isOpen = forceOpen ? true : open
  /*
   * Snap-to-target effect — only fires when the parent toolbar
   * bumps `forceVersion`.  Tracked via a ref so individual user
   * toggles in between bumps don't get overwritten on every
   * render.
   */
  const lastVersionRef = useRef(ctx?.forceVersion ?? -1)
  useEffect(() => {
    if (!ctx) return
    if (ctx.forceVersion !== lastVersionRef.current) {
      lastVersionRef.current = ctx.forceVersion
      setOpen(ctx.forceTarget)
    }
  }, [ctx])

  if (!collapsible) {
    /*
     * Non-collapsible variant — title + optional badge + body
     * rendered inline.  Matches the pre-close-plan section
     * cadence so Account-plan / archived-chat surfaces stay
     * visually unchanged.
     */
    return (
      <section className="group/section flex flex-col gap-1.5 pb-3">
        <div className="flex items-center gap-2">
          <h4 className="text-sm font-semibold leading-5 text-[#1d1c1d]">{title}</h4>
          {headerExtra}
          {badge ? <span className="ml-auto">{badge}</span> : null}
        </div>
        {children}
      </section>
    )
  }

  return (
    <section className="group/section flex flex-col gap-1.5 pb-3">
      {/*
        Header row — two siblings (chevron-toggle button +
        optional pencil/extra affordance) inside a shared flex
        row so the pencil is its own focusable target instead
        of a nested <button> inside the toggle.
      */}
      <div className="-mx-1 flex w-full items-center gap-2 rounded px-1 py-0.5 transition-colors hover:bg-black/[0.03]">
        <button
          type="button"
          onClick={() => {
            if (forceOpen) return
            setOpen((v) => !v)
          }}
          aria-expanded={isOpen}
          aria-disabled={forceOpen || undefined}
          className="flex min-w-0 flex-1 items-center gap-2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
        >
          {/*
            Chevron lives on the LEFT (before the title) so
            collapse/expand affordance reads consistently with
            common file-tree / nav-tree patterns.
          */}
          <ChevronDown16Regular
            aria-hidden
            className={`size-4 shrink-0 text-teams-text-secondary transition-transform ${isOpen ? 'rotate-180' : ''}`}
          />
          <h4 className="text-sm font-semibold leading-5 text-[#1d1c1d]">{title}</h4>
        </button>
        {headerExtra}
        {badge ? <span className="ml-auto">{badge}</span> : null}
      </div>
      {/*
        Body content is indented `pl-6` (24px = chevron 16 +
        gap-2 8) so it lines up flush with the section title's
        left edge instead of the chevron — matches the
        Opportunity-panel `CollapsibleFieldGroup` treatment and
        the visual rhythm the design called out.
      */}
      {isOpen ? <div className="flex flex-col gap-2 pl-6">{children}</div> : null}
    </section>
  )
}

/**
 * "Collapse all / Expand all" toolbar — single toggle button
 * that bumps the `SectionCollapseContext.forceVersion` counter
 * to snap every wrapped `CollapsibleSection` open or closed in
 * one click.  Label flips to reflect the next action.  Lives at
 * the top of the close-plan body (`FullPlanBody`), only rendered
 * when `opportunityFocused` is true.
 */
function ExpandCollapseToolbar({
  allOpen,
  onToggle,
}: {
  allOpen: boolean
  onToggle: () => void
}) {
  /*
   * Left-justified so the toolbar visually anchors to the same
   * column as the chevrons below — both sit on the left edge of
   * the section header cluster, which keeps the eye-line tidy.
   * Pill chrome matches the `DueDateBadge` token (`rounded-full`,
   * `ring-1` tint border, `px-2 py-0.5 text-[11px] font-semibold`)
   * but keeps the Teams brand purple instead of the amber/red
   * date palette so it reads as an action rather than a status
   * indicator.
   */
  return (
    <div className="flex justify-start pb-2">
      <button
        type="button"
        onClick={onToggle}
        className="inline-flex items-center gap-1 rounded-full bg-teams-brand-tint/60 px-2 py-0.5 text-[11px] font-semibold text-teams-brand ring-1 ring-teams-brand/25 transition-colors hover:bg-teams-brand-tint focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
      >
        {allOpen ? 'Collapse all' : 'Expand all'}
      </button>
    </div>
  )
}

function NarrativeSection({
  id,
  title,
  paragraph,
  bullets,
}: {
  /**
   * Unique key threaded into `SectionEditContext` so the close-plan
   * panel's pending-edit dictionary stores per-section drafts.
   * Required for editable sections; when omitted the section
   * renders read-only (used by the account-plan / archived-chat
   * surfaces that don't mount the edit context).
   */
  id?: string
  title: string
  paragraph?: string
  bullets?: string[]
}) {
  if (!paragraph && (!bullets || bullets.length === 0)) return null

  const editCtx = useContext(SectionEditContext)
  const editable = Boolean(editCtx && id)
  const [isEditing, setIsEditing] = useState(false)

  /*
   * Initial textarea value seeded from the current display value
   * (committed edit ?? original). Local-only — once the user types
   * the value flows up via `editCtx.setEdit`.
   */
  const initialText = bullets && bullets.length > 0
    ? bulletsToText(bullets)
    : (paragraph ?? '')
  const pendingValue = editable ? editCtx?.getEdit(id!) : undefined
  const draftValue = pendingValue ?? initialText

  function handleStartEdit() {
    if (!editable) return
    setIsEditing(true)
    /*
     * Seed the pending dictionary with the current text immediately
     * so the footer's "any pending edits?" check picks up the
     * section even before the user types. Re-seeded each entry so
     * canceling and re-opening always starts from the latest
     * committed text.
     */
    if (pendingValue === undefined) editCtx!.setEdit(id!, initialText)
  }

  function handleStopEdit() {
    setIsEditing(false)
    /*
     * When the user closes the editor without changes (draft text
     * still matches the initial display value), drop the pending
     * entry so the global footer doesn't claim there's a pending
     * change. Real edits stay in `pendingEdits` until the panel's
     * Confirm Updates / Cancel resolves them.
     */
    if (editable && (editCtx!.getEdit(id!) ?? '') === initialText) {
      editCtx!.setEdit(id!, undefined)
    }
  }

  function handleChange(value: string) {
    if (!editable) return
    editCtx!.setEdit(id!, value)
  }

  /*
   * Body — switches between the read-only paragraph/bullet
   * rendering and a multi-line textarea bound to the pending
   * edit. `pendingValue` is always reflected so committed +
   * pending changes survive between collapse/expand toggles.
   */
  const readonlyBody = (() => {
    /*
     * When a pending or committed edit exists, parse it back into
     * the appropriate display shape (bullets vs paragraph) so the
     * read-only view stays in sync after the user clicks the
     * pencil's "done" affordance.
     */
    const liveText = pendingValue ?? initialText
    if (bullets && bullets.length > 0) {
      const liveBullets = textToBullets(liveText)
      if (liveBullets.length === 0) {
        return (
          <p className="text-[13px] leading-5 text-[#2e2e2e]">{liveText}</p>
        )
      }
      return (
        <ul className="ml-4 list-disc space-y-0.5 text-[13px] leading-5 text-[#2e2e2e]">
          {liveBullets.map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ul>
      )
    }
    return (
      <p className="text-[13px] leading-5 text-[#2e2e2e]">{liveText}</p>
    )
  })()

  const headerExtra = editable ? (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation()
        if (isEditing) handleStopEdit()
        else handleStartEdit()
      }}
      aria-label={isEditing ? `Stop editing ${title}` : `Edit ${title}`}
      className={`inline-flex size-6 shrink-0 items-center justify-center rounded transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand hover:bg-black/[0.06] ${
        isEditing
          ? 'opacity-100 text-teams-brand'
          : 'opacity-0 text-teams-text-secondary group-hover/section:opacity-100 focus-visible:opacity-100'
      }`}
    >
      {isEditing ? (
        <Dismiss16Regular className="size-3.5" aria-hidden />
      ) : (
        <Edit16Regular className="size-3.5" aria-hidden />
      )}
    </button>
  ) : undefined

  return (
    <CollapsibleSection title={title} headerExtra={headerExtra} forceOpen={isEditing}>
      {isEditing ? (
        <textarea
          value={draftValue}
          onChange={(e) => handleChange(e.target.value)}
          rows={Math.max(3, (draftValue.match(/\n/g)?.length ?? 0) + 2)}
          className="w-full resize-y rounded-md border border-teams-brand/55 bg-white px-3 py-2 text-[13px] leading-5 text-[#2e2e2e] outline-none focus:border-teams-brand"
          aria-label={`Edit ${title}`}
        />
      ) : (
        readonlyBody
      )}
    </CollapsibleSection>
  )
}

function SwotCell({
  title,
  bullets,
  bg,
}: {
  title: string
  bullets?: string[]
  bg: string
}) {
  if (!bullets || bullets.length === 0) return null
  return (
    <div
      className="flex min-w-0 flex-col gap-1.5 rounded-lg p-3"
      style={{ backgroundColor: bg }}
    >
      <h5 className="text-[13px] font-semibold leading-5 text-[#1d1c1d]">{title}</h5>
      <ul className="ml-4 list-disc space-y-0.5 text-[12px] leading-4 text-[#2e2e2e]">
        {bullets.map((b, i) => (
          <li key={i}>{b}</li>
        ))}
      </ul>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Close-plan deal-cycle sections                                              */
/* -------------------------------------------------------------------------- */

/**
 * Shared rounded pill chip used by the close-plan sections to flag
 * role / status / posture / severity values.  Centralizes the tone
 * → tailwind-class lookup so every section reads visually
 * consistent (uppercase 10px, 1px ring, tight horizontal padding).
 * The Tailwind ring/background combo keeps the chip legible on the
 * card's neutral panel background without competing with the
 * canonical `StatusPill` (which lives in the card header).
 */
/*
 * CloseTone / CLOSE_TONE_CLASSES / MiniPill helpers were removed
 * alongside `BuyingCenterSection` when the close-plan side panel
 * was further consolidated to Strategic Steps → SWOT.  Those
 * pills only existed to flag stakeholder role / status on the
 * Buying Center cards; with that section gone they had no
 * remaining caller.  Restore the trio (and the section
 * component) from git history (commit 67dd35a / 634af4c) when
 * needed.  The `buyingCenter` data still lives on
 * `SalesforceAccountPlanCard` for any future surface that wants
 * to render the section again.
 *
 * Tone / dot-class lookups for the Mutual Action Plan, Competitive
 * Strategy, and Close Risks sections were removed alongside their
 * renderers when the side-panel close plan was consolidated to
 * "clean, simple, actionable, impactful".  The underlying data
 * still lives on `SalesforceAccountPlanCard` for any future
 * surface that wants to render those sections again — re-add the
 * lookups here when that happens.
 */

/**
 * Specific Pain & ROI section — the deal's "why" (the exact
 * problem this solution solves) paired with the quantified
 * business value the customer will realize.  ROI items render in
 * a brand-tinted 2-up grid so the dollar / percent / time numbers
 * read at a glance, with `detail` carrying any qualifying note.
 */
function PainAndRoiSection({
  data,
}: {
  data: NonNullable<SalesforceAccountPlanCard['painAndRoi']>
}) {
  return (
    <CollapsibleSection title="Specific Pain & ROI">
      <p className="text-[13px] leading-5 text-[#2e2e2e]">{data.pain}</p>
      {data.rois.length > 0 ? (
        <div className="mt-1 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {data.rois.map((roi, i) => (
            <div
              key={i}
              className="rounded-lg border border-[#dfe1eb] bg-[#f6f8ff] px-3 py-2"
            >
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#4338ca]">
                {roi.label}
              </p>
              <p className="mt-0.5 text-[18px] font-semibold leading-6 text-[#1d1c1d]">
                {roi.value}
              </p>
              {roi.detail ? (
                <p className="mt-0.5 text-[11px] leading-4 text-teams-text-secondary">
                  {roi.detail}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}
    </CollapsibleSection>
  )
}

/**
 * Amber "deadline" pill — clock icon + label, ring-tinted to
 * signal time-bound.  Used both by `CompellingEventSection`
 * (deadline) and `NextActionNarrative` (owner + due date) so
 * the two due-date affordances read identically across the
 * close-plan panel.  Right-justified into a `CollapsibleSection`
 * header via the `badge` slot.
 */
function DueDateBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200">
      <svg viewBox="0 0 16 16" className="size-3" fill="none" aria-hidden>
        <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.4" />
        <path
          d="M8 4.5V8l2.2 1.4"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
      {label}
    </span>
  )
}

/**
 * Compelling Event section — the deadline or trigger that forces a
 * buy decision now.  Renders the deadline as an amber clock pill
 * (signals "time-bound") beside the headline; the cost-of-inaction
 * line lives in a red-tinted callout so the consequence reads as
 * urgent rather than informational.
 */
function CompellingEventSection({
  data,
}: {
  data: NonNullable<SalesforceAccountPlanCard['compellingEvent']>
}) {
  return (
    <CollapsibleSection
      title="Compelling Event"
      badge={data.deadline ? <DueDateBadge label={data.deadline} /> : undefined}
    >
      <p className="text-[13px] leading-5 text-[#2e2e2e]">{data.headline}</p>
      {data.costOfInaction ? (
        <p className="rounded-md border-l-2 border-red-300 bg-red-50 px-3 py-2 text-[12px] leading-4 text-red-900">
          <span className="font-semibold">Cost of inaction:</span> {data.costOfInaction}
        </p>
      ) : null}
    </CollapsibleSection>
  )
}

/*
 * BuyingCenterSection renderer was intentionally removed when
 * the close-plan side panel was further consolidated.  The
 * stakeholder data still lives on `SalesforceAccountPlanCard`
 * (`buyingCenter`) for any future surface that wants to render
 * the section; restore from git history (commit 67dd35a) when
 * needed.
 *
 * MutualActionPlanSection / CompetitiveStrategySection /
 * CloseRisksSection renderers were intentionally removed when the
 * close-plan side panel was consolidated to "clean, simple,
 * actionable, impactful".  The underlying data still lives on
 * `SalesforceAccountPlanCard` (mutualActionPlan / competitiveStrategy
 * / closeRisks) so any future surface that wants to re-render
 * those sections can drop them back in without re-plumbing the
 * data model.  Restore from git history (commit 4120160) when
 * needed.
 */

/**
 * Win Strategy teaser rendered inside the chat-side close-plan
 * card body — displays the first two lines of the close plan's
 * `vision` (line-clamp-2 + ellipsis), followed by a "See More"
 * affordance that visually invites the user to expand into the
 * right-rail panel.  Rendered as a `<span>` (not `<a>`) so the
 * parent card's `handleCardClick` (which gates on `closest('a,
 * button')` for nested interactive controls) doesn't swallow
 * the click — the whole card is the navigation target, the
 * "See More" cue just signals it.
 */
function WinStrategyTeaser({ vision }: { vision: string }) {
  return (
    <div className="flex flex-col gap-1">
      <h5 className="text-[11px] font-semibold uppercase tracking-wide text-[#4338ca]">
        Win Strategy
      </h5>
      <p className="line-clamp-2 text-[13px] leading-[18px] text-[#2e2e2e]">
        {vision}
      </p>
      <span className="mt-0.5 inline-flex w-fit items-center text-[12px] font-semibold leading-4 text-teams-brand underline decoration-from-font decoration-solid underline-offset-[3px]">
        See More
      </span>
    </div>
  )
}

/**
 * Next Immediate Action narrative — single concrete step required
 * to advance the deal to its next pipeline stage, rendered with
 * the same cadence as the other body sections (heading +
 * paragraph + tight metadata line) so it slots in cleanly
 * directly under Win Strategy instead of reading as a
 * standalone callout card.  Replaces the prior brand-tinted
 * `NextActionSection` callout box.
 */
function NextActionNarrative({
  data,
}: {
  data: NonNullable<SalesforceAccountPlanCard['nextAction']>
}) {
  /*
   * Due date alone in the right-justified `DueDateBadge` —
   * mirrors the Compelling Event deadline pill so the two
   * sections expose the same time-bound affordance.  Owner is
   * intentionally dropped from the badge to keep the pill scan
   * to "what's the deadline" rather than "who owns it"; the
   * owner is already discoverable in the description body and
   * in the Buying Center stakeholder cards below.
   */
  return (
    <CollapsibleSection
      title="Next Immediate Action"
      badge={<DueDateBadge label={data.dueDate} />}
    >
      <p className="text-[13px] leading-5 text-[#2e2e2e]">{data.description}</p>
    </CollapsibleSection>
  )
}

/**
 * Full canvas body used by the `full` (panel) layout — renders the
 * complete Account Plan: highlight strip (3 KPI BANs), Account Vision
 * paragraph, Strategic Priorities / Customer KPIs / Customer
 * Challenges / Industry Trends bullet sections, the SWOT 2x2 grid,
 * and a footer line of plan owner / created metadata. Sections with
 * no underlying data render as `null`, so synthesized plans that
 * only carry the highlight metrics + vision (the Sales-tab fallback
 * built by `derivePlanFromAccount`) collapse to just those two
 * elements.
 */
/* -------------------------------------------------------------------------- */
/* Editable-narrative section ids                                             */
/*                                                                            */
/* Each id maps to a slot on `SalesforceAccountPlanCard`.  Kept as a typed    */
/* tuple so the apply-edits reducer can iterate them exhaustively without     */
/* drifting from the panel render order.                                      */
/* -------------------------------------------------------------------------- */
const EDITABLE_PLAN_FIELDS = [
  'vision',
  'strategicPriorities',
  'customerKpis',
  'customerChallenges',
  'industryTrends',
] as const
type EditablePlanFieldId = (typeof EDITABLE_PLAN_FIELDS)[number]

const PARAGRAPH_PLAN_FIELDS: ReadonlySet<EditablePlanFieldId> = new Set(['vision'])

function applyEditsToPlan(
  plan: SalesforceAccountPlanCard,
  committed: Record<string, string>,
): SalesforceAccountPlanCard {
  const next = { ...plan }
  for (const field of EDITABLE_PLAN_FIELDS) {
    const raw = committed[field]
    if (raw === undefined) continue
    if (PARAGRAPH_PLAN_FIELDS.has(field)) {
      // Paragraph fields keep the raw text verbatim (trimmed only of
      // leading/trailing whitespace) so multi-paragraph drafts survive.
      ;(next as Record<string, unknown>)[field] = raw.trim()
    } else {
      ;(next as Record<string, unknown>)[field] = textToBullets(raw)
    }
  }
  return next
}

/**
 * Renderer for the rich close-plan body (highlights strip + SWOT
 * + narrative sections + buying committee).  Exported so embedders
 * can drop the body straight into their own surrounding chrome
 * without the full {@link SalesforceAccountPlanUnfurlCard} article
 * wrapper — used by the Opportunity right-rail panel's
 * `ClosePlanSection` so the section can host a single bordered
 * article that combines the compact view, the expanded body, and
 * the See plan details / See less toggle footer as one
 * "attached" surface.
 */
export function FullPlanBody({
  plan,
  padX,
  opportunityFocused,
}: {
  plan: SalesforceAccountPlanCard
  padX: string
  /**
   * When true, the narrative section titles + highlight strip are
   * relabeled in deal-strategy vocabulary ("Win Strategy", "Next
   * Strategic Steps", "Success Metrics", "Deal Blockers", "Buying
   * Committee Signals"). Used by the Omega channel's Close Plan
   * pin and the right-rail Opportunity panel's Close Plan tab so
   * the same `SalesforceAccountPlanCard` data renders as an
   * Opportunity-level close plan rather than an account-wide plan.
   */
  opportunityFocused?: boolean
}) {
  const hasSwot = Boolean(
    plan.strengths?.length ||
      plan.weaknesses?.length ||
      plan.opportunities?.length ||
      plan.threats?.length,
  )
  const visionTitle = opportunityFocused ? 'Win Strategy' : 'Account Vision'
  const prioritiesTitle = opportunityFocused
    ? 'Next Strategic Steps'
    : 'Strategic Priorities'
  const kpisTitle = opportunityFocused ? 'Success Metrics' : 'Customer KPIs'
  const challengesTitle = opportunityFocused ? 'Deal Blockers' : 'Customer Challenges'
  const trendsTitle = opportunityFocused
    ? 'Buying Committee Signals'
    : 'Industry Trends'
  /*
   * Deal-cycle sections are only surfaced when the plan is being
   * rendered as an Opportunity-level close plan.  Account-plan
   * surfaces keep the original account-flavored narrative-only
   * body so the existing Account → Account Plan tab and the
   * Sales-tab synthesized fallback render unchanged.
   *
   * `allOpen` + `forceVersion` drive the bulk Expand all /
   * Collapse all toolbar.  Each tap toggles `allOpen` and bumps
   * `forceVersion`; every `CollapsibleSection` listens to the
   * version bump via context and snaps to the new target.
   * Individual section toggles still work in between bumps —
   * the toolbar is a bulk action, not a sync source of truth.
   * Provider only mounts when `opportunityFocused` so Account-
   * plan surfaces stay non-collapsible.
   */
  const showDealSections = opportunityFocused
  const [allOpen, setAllOpen] = useState(true)
  const [forceVersion, setForceVersion] = useState(0)
  function handleToggleAll() {
    setAllOpen((open) => {
      const next = !open
      setForceVersion((v) => v + 1)
      return next
    })
  }
  const contextValue = useMemo<CollapseContextValue | null>(
    () =>
      showDealSections
        ? { forceVersion, forceTarget: allOpen }
        : null,
    [showDealSections, forceVersion, allOpen],
  )

  /*
   * Editable-section state — pending drafts the user is composing
   * vs committed values that have replaced the original plan
   * paragraph/bullets. `displayPlan` projects committed edits onto
   * the incoming `plan` prop so the rendered text always reflects
   * the latest saved drafts. Edit context is only mounted in the
   * opportunity-focused close-plan body — the account-plan /
   * archived-chat surfaces stay read-only.
   */
  const [pendingEdits, setPendingEdits] = useState<Record<string, string>>({})
  const [committedEdits, setCommittedEdits] = useState<Record<string, string>>({})
  const editsEnabled = showDealSections
  const sectionEditContextValue = useMemo<SectionEditContextValue | null>(
    () =>
      editsEnabled
        ? {
            getEdit: (id) =>
              pendingEdits[id] ?? committedEdits[id],
            setEdit: (id, value) =>
              setPendingEdits((prev) => {
                const next = { ...prev }
                if (value === undefined) {
                  delete next[id]
                } else {
                  next[id] = value
                }
                return next
              }),
          }
        : null,
    [editsEnabled, pendingEdits, committedEdits],
  )
  const pendingCount = Object.keys(pendingEdits).length
  const displayPlan = useMemo(
    () =>
      Object.keys(committedEdits).length > 0
        ? applyEditsToPlan(plan, committedEdits)
        : plan,
    [plan, committedEdits],
  )
  function handleConfirmEdits() {
    setCommittedEdits((prev) => ({ ...prev, ...pendingEdits }))
    setPendingEdits({})
  }
  function handleCancelEdits() {
    setPendingEdits({})
  }

  /*
   * SWOT rendering: in opportunity-focused mode the 2x2 grid is
   * wrapped in a `CollapsibleSection` titled "SWOT" so the
   * Expand all / Collapse all toolbar can fold it like every
   * other section.  Account-plan surfaces keep the original
   * untitled 2x2 grid (each SwotCell carries its own heading)
   * so the existing chrome doesn't regress.
   */
  const swotGrid = hasSwot ? (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <SwotCell title="Strengths" bullets={displayPlan.strengths} bg="#ebf7e6" />
      <SwotCell title="Weaknesses" bullets={displayPlan.weaknesses} bg="#fbf3e0" />
      <SwotCell
        title="Opportunities"
        bullets={displayPlan.opportunities}
        bg="#eaf5fe"
      />
      <SwotCell title="Threats" bullets={displayPlan.threats} bg="#fef1ee" />
    </div>
  ) : null
  const swotBody = hasSwot
    ? showDealSections
      ? <CollapsibleSection title="SWOT">{swotGrid}</CollapsibleSection>
      : <div className="mt-1">{swotGrid}</div>
    : null

  return (
    <div className={`${padX} flex flex-col py-4`}>
      <div className="pb-4">
        <HighlightStrip
          annualRevenue={displayPlan.annualRevenue}
          employees={displayPlan.employees}
          industry={displayPlan.industry}
        />
      </div>
      <SectionCollapseContext.Provider value={contextValue}>
        <SectionEditContext.Provider value={sectionEditContextValue}>
          {showDealSections ? (
            <ExpandCollapseToolbar allOpen={allOpen} onToggle={handleToggleAll} />
          ) : null}
          <NarrativeSection
            id="vision"
            title={visionTitle}
            paragraph={displayPlan.vision}
          />
          {/*
            Next Immediate Action — directly under Win Strategy so
            the seller lands on "what do I do today" right after
            the strategic frame.  Renders as a `CollapsibleSection`
            with the owner + due date condensed into a right-
            justified amber badge in the header.
          */}
          {showDealSections && displayPlan.nextAction ? (
            <NextActionNarrative data={displayPlan.nextAction} />
          ) : null}
          {showDealSections && displayPlan.painAndRoi ? (
            <PainAndRoiSection data={displayPlan.painAndRoi} />
          ) : null}
          {showDealSections && displayPlan.compellingEvent ? (
            <CompellingEventSection data={displayPlan.compellingEvent} />
          ) : null}
          {/*
            Sections intentionally removed from the close-plan
            (opportunity-focused) body:
              - Deal Buying Center (BuyingCenterSection)
              - Success Metrics (kpisTitle)
              - Deal Blockers (challengesTitle)
              - Buying Committee Signals (trendsTitle)
            These render too much pipeline-strategy chrome below
            the strategic priorities; the panel now stays at
            Strategic Steps → SWOT for a cleaner deal scan.
            Mutual Action Plan / Competitive Strategy / Close
            Risks remain commented-out for the same reason.
            Underlying data still lives on
            `SalesforceAccountPlanCard` for any future surface
            that wants to render them again.

            Account-plan surfaces (`!showDealSections`) keep KPIs
            / Challenges / Trends because the account-wide plan
            uses these as its core narrative — only the
            opportunity-focused close plan drops them.
          */}
          <NarrativeSection
            id="strategicPriorities"
            title={prioritiesTitle}
            bullets={displayPlan.strategicPriorities}
          />
          {!showDealSections ? (
            <>
              <NarrativeSection
                id="customerKpis"
                title={kpisTitle}
                bullets={displayPlan.customerKpis}
              />
              <NarrativeSection
                id="customerChallenges"
                title={challengesTitle}
                bullets={displayPlan.customerChallenges}
              />
              <NarrativeSection
                id="industryTrends"
                title={trendsTitle}
                bullets={displayPlan.industryTrends}
              />
            </>
          ) : null}
          {swotBody}
        </SectionEditContext.Provider>
      </SectionCollapseContext.Provider>
      {editsEnabled && pendingCount > 0 ? (
        /*
          Sticky "Confirm Updates / Cancel" footer — appears only
          when at least one section has a pending draft edit. Cancel
          discards every draft (the body re-renders with the prior
          committed values); Confirm promotes every pending entry
          to `committedEdits` so the section paragraphs/bullets
          render the new text and the footer collapses.
        */
        <div className="sticky bottom-0 z-10 -mx-6 mt-4 flex items-center justify-end gap-2 border-t border-teams-border-subtle bg-white px-6 py-3 shadow-[0_-2px_8px_rgb(0_0_0/0.04)]">
          <button
            type="button"
            onClick={handleCancelEdits}
            className="inline-flex h-8 items-center rounded border border-[#d1d1d1] bg-white px-3 text-[13px] font-semibold leading-5 text-teams-text-primary transition-colors hover:bg-[#f5f5f5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirmEdits}
            className="inline-flex h-8 items-center rounded bg-teams-brand px-3 text-[13px] font-semibold leading-5 text-white transition-colors hover:bg-teams-brand/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
          >
            Confirm Updates
          </button>
        </div>
      ) : null}
      {/*
        "Plan owner: … · Created: …" meta footer used to live
        here, just below the SWOT grid.  Removed: the body now
        renders inside a `RecordDetailsCard`-equivalent canvas
        whose shared Salesforce attribution footer already
        carries the "Last refresh …" stamp, and the owner
        surfaces via the chat bubble (Agentforce hand-off) plus
        the Opportunity panel's Details tab — the inline meta
        line was duplicate signal.  Restore from git history
        (commit a159bd3) if a surface needs the inline meta
        back.
      */}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Adaptive (current-explore) variant                                          */
/* -------------------------------------------------------------------------- */

function AdaptivePlanCard({
  plan,
  embedded,
  onOpenDetail,
  inlineExpand,
  forceExpanded,
  attributionUpdatedAt,
  recordTypeLabel = 'Account Plan',
  iconUrl = accountIconUrl,
  mvpChrome,
}: {
  plan: SalesforceAccountPlanCard
  embedded?: boolean
  onOpenDetail?: () => void
  inlineExpand?: boolean
  forceExpanded?: boolean
  attributionUpdatedAt?: string
  recordTypeLabel?: string
  iconUrl?: string
  mvpChrome?: boolean
}) {
  const typography = useTeamsTypography()
  const [expanded, setExpanded] = useState(false)
  const isExpanded = forceExpanded || expanded
  const showInlineFooter = inlineExpand && !forceExpanded
  const showExpandedBody = (inlineExpand || forceExpanded) && isExpanded
  const padX = embedded ? 'px-4' : 'px-6'
  const padYHeader = embedded ? 'py-3' : 'py-4'
  const padYBody = embedded
    ? showInlineFooter ? 'pt-3 pb-3' : 'pt-3 pb-6'
    : showInlineFooter ? 'pt-4 pb-4' : 'pt-4 pb-6'
  const isClickable = forceExpanded ? false : inlineExpand ? true : Boolean(onOpenDetail)

  function activateCard() {
    if (forceExpanded) return
    if (inlineExpand) {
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

  return (
    <article
      className={`group/planCard w-full overflow-hidden rounded-md border bg-white text-teams-text-primary transition-shadow ${
        embedded
          ? 'border-[#c8cadf] shadow-[0_1px_2px_rgb(0_0_0/0.06)]'
          : 'max-w-[600px] border-[#d1d1d1] shadow-[0_0_1px_rgb(0_0_0/0.12),0_8px_16px_rgb(0_0_0/0.14)]'
      } ${
        isClickable
          ? 'cursor-pointer hover:border-teams-brand/60 hover:shadow-[0_0_0_1px_rgb(91,95,199,0.35),0_4px_12px_rgb(0_0_0/0.08)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand'
          : ''
      }`}
      data-name="Adaptive card / Salesforce Account Plan unfurl (adaptive)"
      data-node-id="59351:87634"
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onClick={isClickable ? handleCardClick : undefined}
      onKeyDown={isClickable ? handleCardKeyDown : undefined}
      aria-label={isClickable ? `Open ${recordTypeLabel} details for ${plan.name}` : undefined}
    >
      <header className={`flex items-center gap-3 ${padX} ${padYHeader}`}>
        <RecordGlyphAvatar src={iconUrl} size={embedded ? 36 : 40} />
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-2">
            <h3 className={`truncate text-teams-text-primary ${typography.cardTitle}`}>
              {plan.name}
            </h3>
            {/*
              Status emphasis pill hidden on the MVP chrome
              variant — matches the Opportunity / Lead cards'
              header-pill gating.
            */}
            {plan.status && !mvpChrome ? <StatusPill status={plan.status} /> : null}
          </div>
          <p className={`truncate text-teams-text-secondary ${typography.recordType}`}>
            {recordTypeLabel}
          </p>
        </div>
        {/*
          {@link HeaderMoreMenu} kebab hidden on the MVP chrome
          variant — same rationale as the Opportunity / Lead /
          Account / Contact cards.
        */}
        {mvpChrome ? null : (
          <HeaderMoreMenu
            name={plan.name}
            url={plan.url}
            cloneSource={{
              recordTypeLabel,
              iconUrl,
              summary: [
                { label: 'Account', value: plan.account ?? '—' },
                { label: 'Status', value: plan.status ?? '—' },
                { label: 'Annual revenue', value: plan.annualRevenue ?? '—' },
                { label: 'Employees', value: plan.employees ?? '—' },
                { label: 'Industry', value: plan.industry ?? '—' },
              ],
            }}
          />
        )}
      </header>

      <RecordCardDivider embedded={embedded} inset={Boolean(mvpChrome)} />

      {/*
       * Body slot — when the card is collapsed we render the same
       * 3-tile `HighlightStrip` (Annual revenue / Employees /
       * Industry) the Omega close-plan card uses, so the modern
       * Cassidy chats and the Omega channel share a single visual
       * vocabulary for plan unfurls. When the card is expanded
       * (inline expand or `forceExpanded`) the body is skipped so
       * `FullPlanBody` — which renders its own HighlightStrip at
       * the top of the canvas — doesn't double-print it.
       *
       * The parent `accountNode` link / `MiniFactSet` data (Plan
       * owner, Created, Status, Account) is still surfaced via the
       * header (StatusPill + subtitle) and the right-rail Account
       * Plan panel that the card click-through opens; nothing
       * about that flow has changed.
       */}
      {!showExpandedBody ? (
        <div className={`${padX} ${padYBody}`}>
          <HighlightStrip
            annualRevenue={plan.annualRevenue}
            employees={plan.employees}
            industry={plan.industry}
          />
        </div>
      ) : null}

      {showExpandedBody ? <FullPlanBody plan={plan} padX={padX} /> : null}

      {showInlineFooter ? (
        <>
          <RecordCardDivider embedded={embedded} inset={Boolean(mvpChrome)} />
          <RecordCardInlineExpandFooter
            open={expanded}
            onToggle={() => setExpanded((v) => !v)}
            recordTypeLabel={recordTypeLabel}
            embedded={embedded}
          />
        </>
      ) : null}

      {attributionUpdatedAt ? (
        <>
          <RecordCardDivider embedded={embedded} inset={false} />
          <RecordCardSalesforceFooter
            recordTypeLabel={recordTypeLabel}
            recordName={plan.name}
            updatedAt={attributionUpdatedAt}
            embedded={embedded}
            variant={mvpChrome ? 'open-in-salesforce' : 'last-refresh'}
            recordUrl={plan.url}
          />
        </>
      ) : null}
    </article>
  )
}

/* -------------------------------------------------------------------------- */
/* Full (panel) variant — always expanded, no click-through                    */
/* -------------------------------------------------------------------------- */

function FullPlanCard({
  plan,
  embedded,
  attributionUpdatedAt,
  recordTypeLabel = 'Account Plan',
  iconUrl = accountIconUrl,
  opportunityFocused,
  mvpChrome,
  hideHeader,
  hideFooter,
}: {
  plan: SalesforceAccountPlanCard
  embedded?: boolean
  /**
   * When set, renders the shared `RecordCardSalesforceFooter`
   * ("Data provided by Salesforce — Last refresh …") at the bottom
   * of the always-expanded panel canvas, matching the inline
   * adaptive-card chrome elsewhere in the prototype. Used by the
   * right-rail Account Plan tab so the panel echoes the attribution
   * stamped on the originating chat message.
   */
  attributionUpdatedAt?: string
  recordTypeLabel?: string
  iconUrl?: string
  /** Forwards to {@link FullPlanBody}'s `opportunityFocused` prop. */
  opportunityFocused?: boolean
  mvpChrome?: boolean
  /**
   * When `true`, the inner record-card header (avatar + plan name
   * + record-type subtitle + kebab) is suppressed.  Used by the
   * right-rail Account / Opportunity panels now that the outer
   * `SalesforceRecordDetailShell` carries the same chrome on the
   * panel header itself — the duplicate inner header just adds
   * visual noise inside the panel body.
   */
  hideHeader?: boolean
  /**
   * When `true`, the inner Salesforce attribution footer is
   * suppressed (the panel shell now renders the sticky footer at
   * the bottom of the entire panel, so the inner footer would
   * double-up).
   */
  hideFooter?: boolean
}) {
  const typography = useTeamsTypography()
  const padX = embedded ? 'px-4' : 'px-6'
  return (
    <article
      className={`w-full overflow-hidden rounded-md border bg-white text-teams-text-primary ${
        embedded
          ? 'border-[#c8cadf] shadow-[0_1px_2px_rgb(0_0_0/0.06)]'
          : 'border-[#d1d1d1] shadow-[0_0_1px_rgb(0_0_0/0.12),0_8px_16px_rgb(0_0_0/0.14)]'
      }`}
      data-name="Adaptive card / Salesforce Account Plan unfurl (full)"
      data-node-id="59351:87634"
    >
      {hideHeader ? null : (
        <>
          <header className={`flex items-center gap-3 ${padX} ${embedded ? 'py-3' : 'py-4'}`}>
            <RecordGlyphAvatar src={iconUrl} size={embedded ? 36 : 40} />
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-center gap-2">
                <h3 className={`truncate text-teams-text-primary ${typography.cardTitle}`}>
                  {plan.name}
                </h3>
                {/*
                  IN PROGRESS / Status pill is also suppressed when
                  `opportunityFocused` is true.  In that mode the
                  card is rendering an Opportunity close plan inside
                  the right-rail panel — the plan-level workflow
                  status reads as redundant chrome beside the
                  Opportunity name (the Opportunity's stage is
                  already surfaced in the Details tab), so we keep
                  the header clean.
                */}
                {plan.status && !mvpChrome && !opportunityFocused ? (
                  <StatusPill status={plan.status} />
                ) : null}
              </div>
              <p className={`truncate text-teams-text-secondary ${typography.recordType}`}>
                {recordTypeLabel}{plan.account ? ` · ${plan.account}` : ''}
              </p>
            </div>
            {mvpChrome ? null : (
              <HeaderMoreMenu
                name={plan.name}
                url={plan.url}
                cloneSource={{
                  recordTypeLabel,
                  iconUrl,
                  summary: [
                    { label: 'Account', value: plan.account ?? '—' },
                    { label: 'Status', value: plan.status ?? '—' },
                    { label: 'Annual revenue', value: plan.annualRevenue ?? '—' },
                    { label: 'Employees', value: plan.employees ?? '—' },
                    { label: 'Industry', value: plan.industry ?? '—' },
                  ],
                }}
              />
            )}
          </header>

          <RecordCardDivider embedded={embedded} inset={Boolean(mvpChrome)} />
        </>
      )}

      <FullPlanBody plan={plan} padX={padX} opportunityFocused={opportunityFocused} />

      {attributionUpdatedAt && !hideFooter ? (
        <>
          <RecordCardDivider embedded={embedded} inset={false} />
          <RecordCardSalesforceFooter
            recordTypeLabel={recordTypeLabel}
            recordName={plan.name}
            updatedAt={attributionUpdatedAt}
            embedded={embedded}
            variant={mvpChrome ? 'open-in-salesforce' : 'last-refresh'}
            recordUrl={plan.url}
          />
        </>
      ) : null}
    </article>
  )
}

/* -------------------------------------------------------------------------- */
/* Legacy stacked / factset variant (archived chats)                          */
/* -------------------------------------------------------------------------- */

function LegacyPlanCard({
  plan,
  embedded,
  onOpenDetail,
  attributionUpdatedAt,
  recordTypeLabel = 'Account Plan',
  iconUrl = accountIconUrl,
  hideStatusPill,
}: {
  plan: SalesforceAccountPlanCard
  embedded?: boolean
  /** Suppresses the status pill in the modernized header. */
  hideStatusPill?: boolean
  /**
   * When provided, the entire card body becomes clickable; clicks
   * that don't land on a nested `<a>` / `<button>` fire this to open
   * the right-rail Account detail panel on the Account Plan tab.
   * Used by the Omega channel's close-plan reply so the compact
   * preview can hand off to the same "full view" panel that
   * `AdaptivePlanCard` opens elsewhere in the app, while keeping the
   * inline "Show more" / "View account" / "Open in Salesforce"
   * affordances intact.
   */
  onOpenDetail?: () => void
  /**
   * When set, switches the card into the "modernized" chrome used by
   * the Omega channel: items-center header with `RecordGlyphAvatar`
   * + `HeaderMoreMenu` (no inline "Open in Salesforce" link, no
   * "items-start" alignment), and a `RecordCardSalesforceFooter`
   * ("Data provided by Salesforce — Last refresh …") in place of the
   * "Show more / View account / ···" footer. The inline expand
   * affordance is removed because the right-rail panel handles the
   * full view. When this prop is omitted (archived chats), the
   * original legacy chrome and inline expand toggle render.
   */
  attributionUpdatedAt?: string
  recordTypeLabel?: string
  iconUrl?: string
}) {
  const modernChrome = Boolean(attributionUpdatedAt)
  const [open, setOpen] = useState(false)
  const padX = modernChrome
    ? (embedded ? 'px-4' : 'px-6')
    : (embedded ? 'px-3' : 'px-4 sm:px-6')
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
      className={`w-full overflow-hidden rounded-md border bg-white text-teams-text-primary transition-shadow ${
        embedded
          ? 'border-[#c8cadf] shadow-[0_1px_2px_rgb(0_0_0/0.06)]'
          : 'max-w-[600px] border-[#d1d1d1] shadow-[0_0_1px_rgb(0_0_0/0.12),0_8px_16px_rgb(0_0_0/0.14)]'
      } ${
        isClickable
          ? 'cursor-pointer hover:border-teams-brand/60 hover:shadow-[0_0_0_1px_rgb(91,95,199,0.35),0_4px_12px_rgb(0_0_0/0.08)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand'
          : ''
      }`}
      data-name="Adaptive card / Salesforce Account Plan unfurl"
      data-node-id="59351:87634"
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      aria-label={isClickable ? `Open ${recordTypeLabel} details for ${plan.name}` : undefined}
      onClick={isClickable ? handleCardClick : undefined}
      onKeyDown={isClickable ? handleCardKeyDown : undefined}
    >
      {modernChrome ? (
        <ModernPlanHeader
          plan={plan}
          padX={padX}
          embedded={embedded}
          recordTypeLabel={recordTypeLabel}
          iconUrl={iconUrl}
          hideStatusPill={hideStatusPill}
        />
      ) : (
        <LegacyPlanHeader plan={plan} padX={padX} embedded={embedded} />
      )}

      <RecordCardDivider embedded={embedded} inset={false} />

      <div className={`${padX} ${embedded ? 'py-3' : 'py-4'} flex flex-col gap-3`}>
        <HighlightStrip
          annualRevenue={plan.annualRevenue}
          employees={plan.employees}
          industry={plan.industry}
        />
        {/*
          Win Strategy teaser — replaces the earlier deal-status
          pill rail (PAIN / deadline / NEXT + buying-center avatar
          stack).  Surfaces the first two lines of the close
          plan's `vision` (line-clamp-2 + ellipsis), followed by
          a "See More" affordance.  The whole card is already
          click-through to the side panel via the parent
          `onOpenDetail`, so "See More" reads as visual cue —
          the click on it bubbles up to the card click handler
          (`<span>`, not `<a>`/`<button>`, so the parent's
          `closest('a, button')` guard doesn't swallow the event).
        */}
        {plan.vision ? <WinStrategyTeaser vision={plan.vision} /> : null}
      </div>

      {!modernChrome && open ? (
        <>
          <RecordCardDivider embedded={embedded} />
          <div className={`${padX} ${embedded ? 'py-3' : 'py-4'} flex flex-col`}>
            <NarrativeSection title="Account Vision" paragraph={plan.vision} />
            <NarrativeSection
              title="Strategic Priorities"
              bullets={plan.strategicPriorities}
            />
            <NarrativeSection title="Customer KPIs" bullets={plan.customerKpis} />
            <NarrativeSection
              title="Customer Challenges"
              bullets={plan.customerChallenges}
            />
            <NarrativeSection
              title="Industry Trends"
              bullets={plan.industryTrends}
            />

            {(plan.strengths?.length ||
              plan.weaknesses?.length ||
              plan.opportunities?.length ||
              plan.threats?.length) ? (
              <div className="mt-1 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <SwotCell title="Strengths" bullets={plan.strengths} bg="#ebf7e6" />
                <SwotCell title="Weaknesses" bullets={plan.weaknesses} bg="#fbf3e0" />
                <SwotCell
                  title="Opportunities"
                  bullets={plan.opportunities}
                  bg="#eaf5fe"
                />
                <SwotCell title="Threats" bullets={plan.threats} bg="#fef1ee" />
              </div>
            ) : null}

            {plan.owner || plan.createdAt ? (
              <p className="mt-3 text-[11px] leading-4 text-teams-text-secondary">
                {plan.owner ? (
                  <>
                    Plan owner:{' '}
                    {plan.ownerUrl ? (
                      <RecordCardLink href={plan.ownerUrl}>
                        {plan.owner}
                      </RecordCardLink>
                    ) : (
                      plan.owner
                    )}
                  </>
                ) : null}
                {plan.owner && plan.createdAt ? '  ·  ' : null}
                {plan.createdAt ? <>Created: {plan.createdAt}</> : null}
              </p>
            ) : null}
          </div>
        </>
      ) : null}

      <RecordCardDivider embedded={embedded} inset={false} />

      {modernChrome ? (
        <RecordCardSalesforceFooter
          recordTypeLabel={recordTypeLabel}
          recordName={plan.name}
          updatedAt={attributionUpdatedAt!}
          embedded={embedded}
        />
      ) : (
        <footer
          className={`flex flex-wrap items-center gap-2 bg-[#f5f5f5] ${padX} ${embedded ? 'py-2.5' : 'py-3'}`}
        >
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? `Collapse ${recordTypeLabel} details` : `Expand ${recordTypeLabel} details`}
            className="inline-flex min-h-8 items-center gap-1.5 rounded border border-[#d1d1d1] bg-white px-3 py-1.5 text-sm font-semibold text-teams-text-primary hover:bg-teams-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
          >
            <span>{open ? 'Show less' : 'Show more'}</span>
            <ChevronGlyph open={open} />
          </button>
          <a
            href={plan.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.preventDefault()}
            className="inline-flex min-h-8 min-w-[4.5rem] items-center justify-center rounded bg-teams-brand px-3 py-1.5 text-sm font-semibold text-white hover:opacity-95 sm:hidden"
          >
            Open
          </a>
          <button
            type="button"
            className="inline-flex min-h-8 items-center justify-center rounded border border-[#d1d1d1] bg-white px-3 py-1.5 text-sm font-semibold text-teams-text-primary hover:bg-teams-surface"
          >
            View account
          </button>
          <button
            type="button"
            aria-label="More actions"
            className="ml-auto inline-flex size-8 items-center justify-center rounded text-teams-icon hover:bg-black/[0.04]"
          >
            <span className="text-lg leading-none" aria-hidden>
              ···
            </span>
          </button>
        </footer>
      )}
    </article>
  )
}

/**
 * Modernized Account Plan card header. Mirrors `AdaptivePlanCard` /
 * `AdaptiveOpportunityCard`: items-center alignment, `RecordGlyphAvatar`
 * (Account icon PNG), name + StatusPill, "Account Plan" subtitle,
 * and the shared `HeaderMoreMenu` kebab. No inline "Open in
 * Salesforce" link — that affordance moves into the kebab menu.
 */
function ModernPlanHeader({
  plan,
  padX,
  embedded,
  recordTypeLabel = 'Account Plan',
  iconUrl = accountIconUrl,
  hideStatusPill,
}: {
  plan: SalesforceAccountPlanCard
  padX: string
  embedded?: boolean
  recordTypeLabel?: string
  iconUrl?: string
  /** Suppresses the status emphasis pill (e.g. "IN PROGRESS"). */
  hideStatusPill?: boolean
}) {
  const typography = useTeamsTypography()
  return (
    <header className={`flex items-center gap-3 ${padX} ${embedded ? 'py-3' : 'py-4'}`}>
      <RecordGlyphAvatar src={iconUrl} size={embedded ? 36 : 40} />
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center gap-2">
          <h3 className={`truncate text-teams-text-primary ${typography.cardTitle}`}>
            {plan.name}
          </h3>
          {plan.status && !hideStatusPill ? <StatusPill status={plan.status} /> : null}
        </div>
        <p className={`truncate text-teams-text-secondary ${typography.recordType}`}>
          {recordTypeLabel}
        </p>
      </div>
      <HeaderMoreMenu
        name={plan.name}
        url={plan.url}
        cloneSource={{
          recordTypeLabel,
          iconUrl,
          summary: [
            { label: 'Account', value: plan.account ?? '—' },
            { label: 'Status', value: plan.status ?? '—' },
            { label: 'Annual revenue', value: plan.annualRevenue ?? '—' },
            { label: 'Employees', value: plan.employees ?? '—' },
            { label: 'Industry', value: plan.industry ?? '—' },
          ],
        }}
      />
    </header>
  )
}

/**
 * Original (archived-chat) Account Plan card header — items-start
 * alignment with the inline `AccountPlanGlyph`, "Account Plan ·
 * Account Name" subtitle, and a hidden-on-mobile "Open in Salesforce"
 * link in the trailing slot. Preserved so the archived-chats
 * (`stacked` / `factset` layouts) still render their original chrome.
 */
function LegacyPlanHeader({
  plan,
  padX,
  embedded,
}: {
  plan: SalesforceAccountPlanCard
  padX: string
  embedded?: boolean
}) {
  return (
    <header className={`flex items-start gap-3 ${padX} ${embedded ? 'py-3' : 'py-4'}`}>
      <AccountPlanGlyph />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="truncate text-sm font-bold leading-5 text-teams-text-primary">
            <RecordCardLink href={plan.url}>{plan.name}</RecordCardLink>
          </h3>
          {plan.status ? <StatusPill status={plan.status} /> : null}
        </div>
        <p className="mt-0.5 truncate text-xs leading-4 text-teams-text-secondary">
          Account Plan{plan.account ? ` · ${plan.account}` : ''}
        </p>
      </div>
      <a
        href={plan.url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.preventDefault()}
        className="hidden shrink-0 items-center gap-1 self-start rounded px-2 py-1 text-xs font-medium text-teams-accent hover:bg-black/[0.04] sm:inline-flex"
        aria-label={`Open ${plan.name} in Salesforce`}
      >
        <span>Open in Salesforce</span>
        <ExternalLinkGlyph className="size-3.5" />
      </a>
    </header>
  )
}

/* -------------------------------------------------------------------------- */
/* Public dispatcher                                                           */
/* -------------------------------------------------------------------------- */

/**
 * Salesforce **Account Plan** unfurl. Four render variants:
 *
 * - `stacked` / `factset` → archived legacy chats — original
 *   collapsible Slack-style card with a 3-tile HighlightStrip
 *   preview and a "Show more / View account" footer. When the caller
 *   wires `onOpenDetail`, the card additionally becomes clickable
 *   into the right-rail panel (used by the Omega channel's close-
 *   plan reply) while keeping the inline expand affordance.
 * - `adaptive` → current-explore chat unfurl. Pixel-port of the Lead /
 *   Account / Contact / Opportunity adaptive card chrome with a
 *   3-tile `HighlightStrip` body (Annual revenue / Employees /
 *   Industry) and click-through into the Account panel's Plan tab.
 * - `full` → always-expanded canvas used inside the right-rail
 *   Account Plan tab body. Same chrome as the adaptive variant, with
 *   the full plan content (highlight strip, narrative sections, SWOT
 *   2x2 grid) rendered inline below.
 */
export function SalesforceAccountPlanUnfurlCard({
  plan,
  embedded,
  layout = 'stacked',
  onOpenDetail,
  inlineExpand,
  forceExpanded,
  attributionUpdatedAt,
  recordTypeLabel,
  iconUrl,
  opportunityFocused,
  mvpChrome,
  hideStatusPill,
  hideHeader,
  hideFooter,
}: Props) {
  if (layout === 'adaptive') {
    return (
      <AdaptivePlanCard
        plan={plan}
        embedded={embedded}
        onOpenDetail={onOpenDetail}
        inlineExpand={inlineExpand}
        forceExpanded={forceExpanded}
        attributionUpdatedAt={attributionUpdatedAt}
        recordTypeLabel={recordTypeLabel}
        iconUrl={iconUrl}
        mvpChrome={mvpChrome}
      />
    )
  }
  if (layout === 'full') {
    return (
      <FullPlanCard
        plan={plan}
        embedded={embedded}
        attributionUpdatedAt={attributionUpdatedAt}
        recordTypeLabel={recordTypeLabel}
        iconUrl={iconUrl}
        opportunityFocused={opportunityFocused}
        mvpChrome={mvpChrome}
        hideHeader={hideHeader}
        hideFooter={hideFooter}
      />
    )
  }
  return (
    <LegacyPlanCard
      plan={plan}
      embedded={embedded}
      onOpenDetail={onOpenDetail}
      attributionUpdatedAt={attributionUpdatedAt}
      recordTypeLabel={recordTypeLabel}
      iconUrl={iconUrl}
      hideStatusPill={hideStatusPill}
    />
  )
}
