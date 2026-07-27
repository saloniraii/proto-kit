import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from 'react'
import { Button } from '@fluentui/react-components'
import {
  Briefcase16Regular,
  Call16Regular,
  CalendarAdd16Regular,
  ChevronDown16Regular,
  Mail16Regular,
  TaskListSquareLtr16Regular,
} from '@fluentui/react-icons'
import type {
  SalesforceAccountPlanCard,
  SalesforceOpportunityCard,
  SalesforceOpportunityStage,
  OpportunityRetroItem,
} from './chatTypes'
import opportunityIconUrl from '../assets/salesforce/opportunity.png'
import {
  CollapsibleSection,
  FieldRow,
  FieldSectionDivider,
  OpportunityTeamSection,
  type OpportunityTeamMember,
  OwnerPill,
  QuickActionsFooter,
  type QuickActionItem,
  RecordDetailsCard,
  RelatedListsSection,
  SalesforceRecordDetailShell,
  useRecordDetailsCompact,
} from './SalesforceRecordDetailShell'
import { OpportunityActivitySection } from './OpportunityActivitySection'
import {
  addOpportunityTask,
  useOpportunityActivity,
  type OpportunityActivityItem,
} from './opportunityActivityStore'
import {
  SalesforceLogTaskModal,
  type LogTaskSavePayload,
} from './SalesforceLogTaskModal'
import { SaveToast, type SaveToastState } from './SaveToast'
import { ownerInitials } from './salesforcePanelHelpers'
import { usePanelEdits, type UsePanelEdits } from './usePanelEdits'
import { FullPlanBody as ClosePlanFullBody } from './SalesforceAccountPlanUnfurlCard'
import { RetroPromptList } from './SalesforceOpportunityUnfurlCard'

/*
 * Option lists driving the `select`-kind FieldRow editors. The
 * Stage list mirrors the `SalesforceOpportunityStage` union plus the
 * widened `string & {}` escape valve we pass through `chatTypes`.
 */
export const OPPORTUNITY_STAGE_OPTIONS: readonly SalesforceOpportunityStage[] = [
  'Prospecting',
  'Qualification',
  'Needs Analysis',
  'Value Proposition',
  'Proposal',
  'Negotiation',
  'Closed Won',
  'Closed Lost',
]
export const OPPORTUNITY_TYPE_OPTIONS: readonly string[] = [
  'New Business',
  'Existing Business',
  'Renewal',
  'Existing Business — Expansion',
]
export const OPPORTUNITY_FORECAST_CATEGORY_OPTIONS: readonly string[] = [
  'Pipeline',
  'Best Case',
  'Most Likely',
  'Commit',
  'Closed',
  'Omitted',
]
const OPPORTUNITY_SOURCE_OPTIONS: readonly string[] = [
  'Web',
  'Phone Inquiry',
  'Partner Referral',
  'Conference',
  'Existing Customer',
  'Outbound',
  'Other',
]

type Props = {
  opportunity: SalesforceOpportunityCard
  onClose: () => void
  /**
   * When true, every {@link FieldRow} inside the panel renders with
   * its label stacked above the value (matching the adaptive
   * Opportunity card's `StackedFactSet`). Used by the Omega channel's
   * inline-card → side-panel expansion so the chat-side and panel-side
   * Opportunity surfaces share one field-layout pattern.
   */
  stacked?: boolean
  /**
   * When set, renders the shared "Data provided by Salesforce —
   * Last refresh …" footer at the bottom of the inner record card,
   * matching the inline adaptive-card variant that delivered the
   * Opportunity into chat in the first place.
   */
  attributionUpdatedAt?: string
  /**
   * When provided, the panel surfaces a sticky bottom action bar
   * ("Cancel" + "Confirm changes") whenever the user has at least
   * one pending field edit. Clicking Confirm calls this callback
   * with the per-field edits map (keyed by the `FieldRow` ids the
   * body wires up — e.g. `closeDate`, `amount`, `stage`, …). The
   * caller is expected to merge the patch into its source-of-truth
   * data so subsequent renders of the listview / panel reflect it.
   */
  onSaveChanges?: (patch: Record<string, string>) => void
  /**
   * Optional live-edit firehose — fires on every inline FieldRow
   * commit (not just on "Confirm changes") so a parent can mirror
   * the in-flight value back into a sibling surface that has to
   * stay in sync without a save round-trip.  Today the canonical
   * caller is {@link ActivityStage}'s opportunity-close-alert wiring
   * — every Close Date commit inside the side panel needs to
   * immediately project onto the alert card sitting next to the
   * panel so the seller sees their edit reflected in the
   * record-summary card without having to click Save.  Receives
   * the full pending-edits patch so the parent can decide which
   * fields it cares about.
   */
  onLiveEdit?: (patch: Record<string, string>) => void
  /**
   * Optional Account Plan record powering the panel's `Close Plan`
   * section.  When provided (and `showClosePlan` is `true`), the
   * panel renders a {@link ClosePlanSection} between Record details
   * and Related lists; the section's expanded body reuses
   * {@link SalesforceAccountPlanUnfurlCard} with
   * `opportunityFocused` so the same rich content the inline chat
   * card renders is available inside the panel.
   */
  closePlan?: SalesforceAccountPlanCard
  /**
   * Header glyph used by the Close Plan section's expanded record
   * card. Defaults to the Opportunity PNG so the close plan reads
   * as an Opportunity-rooted artifact.
   */
  closePlanIconUrl?: string
  /** Record-type label rendered below the Close Plan card title. */
  closePlanRecordTypeLabel?: string
  /**
   * Gates the Close Plan section's appearance.  Defaults to `true`
   * (legacy behaviour — section is shown whenever `closePlan` is
   * provided).  The host can set this to `false` to keep the
   * section hidden until the Agentforce close-plan flow has
   * actually delivered a close-plan card to the channel; the GA
   * narrative threads this through so the seller doesn't see a
   * stub "Close Plan" section before they've asked the agent to
   * draft one.
   */
  showClosePlan?: boolean
  /**
   * Optional cue telling the panel to scroll one of its sections
   * into view on mount.  Used by the chat-card → side-panel
   * routing in `OmegaChannelStage`: clicking the close-plan card
   * lands the panel scrolled to the Close Plan section, clicking
   * the retro region lands the panel scrolled to the Retro
   * section.  When omitted, the panel scrolls to the top
   * (default behaviour).  Replaces the deprecated `initialTabId`
   * prop — there are no longer tabs to select, only sections to
   * scroll to.
   */
  initialFocusSection?: OpportunitySection
  /**
   * Tailwind class controlling the outer shell `<aside>` width.
   * Defaults to `'w-[420px]'` (the docked side-panel width).
   * The unfurl card's "See more" modal overrides this to a
   * wider value so the centered modal feels generous on
   * monitor-sized viewports.
   */
  widthClassName?: string
  /**
   * When `true`, the inner `RecordDetailsCard` boots with every
   * long-tail field already visible (See less affordance shows
   * on first paint).  The unfurl card's "See more" modal flips
   * this on so clicking the See more link opens the modal with
   * every field expanded — matches the intent of the See more
   * affordance (one tap to reveal everything).  Defaults to
   * `false` for the docked side-panel.
   */
  defaultExpandRecordDetails?: boolean
}

/*
 * Stage labels are kept canonical in the data (matches the
 * Salesforce platform) but the field cell displays a short alias
 * for stages whose names overflow narrow chrome.  Keep this map
 * in sync with `AgentforceOpportunitiesListCard` so the listview
 * cell and the panel field row always read the same.
 *
 * `StagePill` + `panelStageTone` (the brand-tinted badge wrapper
 * + Fluent 2 tone lookup) were removed when the Stage field
 * switched to plain-text rendering — the badge treatment read
 * inconsistent against the surrounding stacked field grid.
 * Restore the trio from git history (commit 508a665) if a future
 * surface wants the at-a-glance pill back.
 */
const PANEL_STAGE_DISPLAY_LABEL: Partial<Record<SalesforceOpportunityStage, string>> = {
  'Value Proposition': 'Value Prop',
}

/*
 * Six-step pipeline used by the right-rail panel's
 * `StageRibbon`.  Mirrors the same six-step path
 * `SalesforceOpportunityUnfurlCard` renders for the chat-side
 * adaptive card, so the ribbon's stage cadence reads the same
 * everywhere a deal surfaces.  `Value Proposition` and
 * `Closed Lost` are intentionally off-ribbon — those stages
 * collapse onto the nearest neighbour visually (and the
 * `StageRibbon` falls back to hiding when the active stage
 * isn't on the path).
 */
const STAGE_RIBBON_STAGES: SalesforceOpportunityStage[] = [
  'Prospecting',
  'Qualification',
  'Needs Analysis',
  'Proposal',
  'Negotiation',
  'Closed Won',
]

function StageRibbonCheck({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" className={className} fill="none" aria-hidden>
      <path
        d="m3 6.2 2 2 4-4.4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Six-segment Salesforce-style stage ribbon rendered at the top
 * of the right-rail Opportunity panel's Details tab — directly
 * above the "Opportunity Owner" `FieldRow`.
 *
 * Each segment is a pill carrying a native `title` attribute +
 * an `sr-only` companion label so the canonical stage name is
 * reachable on hover and to assistive tech.  Visual palette
 * mirrors the chat-side `StagePath` (Teams brand purple light /
 * dark, green won, white future) so the deal-progress signal
 * stays recognisable across surfaces.
 *
 * Segment states:
 *   - completed   →  light purple (`#7c79ff`), white check
 *   - current     →  dark purple (`#3a37a8`), no check
 *   - current+won →  green (`#15803d`), white check
 *   - future      →  white with hairline border
 *
 * Hidden entirely when the opportunity's stage is off the
 * six-step ribbon (`Value Proposition`, `Closed Lost`) so the
 * panel doesn't render a misleading "no progress" rail.
 */
/*
 * Pill-shape segments — each step renders as an independent
 * rounded-full capsule, separated from its neighbours by a 4px
 * horizontal gap.  Earlier iterations tried both a tessellating
 * chevron and a standalone chamfered chevron, but the design
 * review settled on the pill silhouette — reads as a glanceable
 * Salesforce-style stage path without the visual weight of a
 * fully-pointed arrow.  Future segments use a real CSS border
 * (1px `#d1d5db`) now that we're no longer clip-path'ing — the
 * border survives because `rounded-full` is a `border-radius`
 * effect, not a polygon clip.
 */
/**
 * Outside-click + Escape dismissal helper for the
 * {@link PanelStagePickerMenu}.  Local twin of the same helper
 * used by the chat-side unfurl card — kept in this file so the
 * panel doesn't pull in a cross-file dependency (the unfurl
 * card already imports from this panel, so the dependency
 * direction has to stay one-way).
 */
function useDismissOnOutsideClick(
  open: boolean,
  containerRef: { current: HTMLElement | null },
  onDismiss: () => void,
) {
  useEffect(() => {
    if (!open) return
    function handlePointerDown(event: PointerEvent) {
      const root = containerRef.current
      if (!root) return
      if (event.target instanceof Node && root.contains(event.target)) return
      onDismiss()
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onDismiss()
    }
    document.addEventListener('pointerdown', handlePointerDown, true)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, containerRef, onDismiss])
}

/**
 * Absolute-positioned stage list surfaced when the
 * {@link StageRibbonEditTrigger} opens.  Mirrors the chat-side
 * unfurl card's stage picker pixel-for-pixel so the editing
 * vocabulary stays consistent across surfaces.
 */
function PanelStagePickerMenu({
  stage,
  onPick,
  onDismiss,
}: {
  stage: SalesforceOpportunityStage
  onPick: (next: SalesforceOpportunityStage) => void
  onDismiss: () => void
}) {
  return (
    <ul
      role="listbox"
      aria-label="Stage"
      className="absolute right-0 top-[calc(100%+4px)] z-40 min-w-[160px] overflow-hidden rounded-md border border-[#d6d6d6] bg-white py-1 shadow-[0_8px_24px_rgb(0_0_0/0.18)]"
      onClick={(event) => event.stopPropagation()}
    >
      {OPPORTUNITY_STAGE_OPTIONS.map((s) => {
        const isCurrent = s === stage
        return (
          <li key={s}>
            <button
              type="button"
              role="option"
              aria-selected={isCurrent}
              onClick={(event) => {
                event.stopPropagation()
                onDismiss()
                if (s !== stage) {
                  onPick(s as SalesforceOpportunityStage)
                }
              }}
              className={`flex w-full items-center gap-2 px-3 py-1.5 text-left text-[13px] leading-5 transition-colors hover:bg-[#f5f5ff] focus-visible:bg-[#f5f5ff] focus-visible:outline-none ${
                isCurrent
                  ? 'font-semibold text-teams-brand'
                  : 'font-normal text-teams-text-primary'
              }`}
            >
              <span className="min-w-0 flex-1 truncate">
                {PANEL_STAGE_DISPLAY_LABEL[s] ?? s}
              </span>
              {isCurrent ? (
                <span aria-hidden className="text-teams-brand">
                  ✓
                </span>
              ) : null}
            </button>
          </li>
        )
      })}
    </ul>
  )
}

/**
 * Small chevron-only "Edit Stage" trigger surfaced at the
 * right edge of the side-panel stage ribbon.  Opens the
 * {@link PanelStagePickerMenu} so the seller can change the
 * stage without hunting for a separate field row — the
 * ribbon now owns the editing affordance, mirroring the
 * chat-side unfurl card.
 */
function StageRibbonEditTrigger({
  stage,
  onPick,
}: {
  stage: SalesforceOpportunityStage
  onPick: (next: SalesforceOpportunityStage) => void
}) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLSpanElement | null>(null)
  useDismissOnOutsideClick(open, containerRef, () => setOpen(false))
  return (
    <span ref={containerRef} className="relative inline-flex shrink-0">
      <button
        type="button"
        aria-label={`Edit Stage (current: ${PANEL_STAGE_DISPLAY_LABEL[stage] ?? stage})`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={(event) => {
          event.stopPropagation()
          setOpen((prev) => !prev)
        }}
        className="flex size-6 items-center justify-center rounded-full border border-[#d1d5db] bg-white text-teams-text-secondary transition-colors hover:bg-[#f5f5ff] hover:text-teams-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
      >
        <ChevronDown16Regular aria-hidden className="size-3.5" />
      </button>
      {open ? (
        <PanelStagePickerMenu
          stage={stage}
          onPick={onPick}
          onDismiss={() => setOpen(false)}
        />
      ) : null}
    </span>
  )
}

/**
 * Side-panel stage ribbon — pixel-for-pixel twin of the chat-
 * side unfurl card's `StageRibbonInline`.  Owns the full stage
 * editing vocabulary for the side panel:
 *
 *   - "Stage" eyebrow above the chip strip.
 *   - Active stage pill renders its display label inline as a
 *     badge so the seller can read the current stage without
 *     parsing the chevron palette.  Sized to its content so
 *     the label never truncates.
 *   - Completed + pending chips shrink to flex-1 equal-width
 *     segments that share the remaining horizontal space.
 *     Each carries a native `title` attribute + an `sr-only`
 *     label so the stage name is reachable via hover and
 *     assistive tech without the layout cost of the Fluent
 *     Tooltip wrapper (the wrapper was eating the chip's
 *     `w-full` sizing inside narrow side-panel chrome,
 *     collapsing every chip to zero width).
 *   - Trailing chevron trigger opens the
 *     {@link PanelStagePickerMenu} so the seller can change
 *     stage in-place — replaces the inline `<FieldRow>` the
 *     panel used to fold into the ribbon's now-removed
 *     `header` slot.
 *
 * Hidden when the opportunity's stage is off the canonical
 * six-step path (`Value Proposition`, `Closed Lost`) so the
 * panel doesn't surface a misleading "no progress" rail.
 */
function StageRibbon({
  stage,
  onPick,
}: {
  stage: SalesforceOpportunityStage
  /**
   * Optional commit hook — when provided, the ribbon paints a
   * chevron trigger at the right edge that opens the
   * {@link PanelStagePickerMenu}.  When omitted, the ribbon
   * renders read-only.
   */
  onPick?: (next: SalesforceOpportunityStage) => void
}) {
  const idx = STAGE_RIBBON_STAGES.indexOf(stage)
  if (idx < 0) return null
  return (
    <div className="flex min-w-0 flex-col gap-2" aria-label={`Sales stage: ${stage}`}>
      <p className="text-[13px] font-semibold leading-4 text-teams-text-primary">
        Stage
      </p>
      <div className="flex w-full items-center gap-1.5">
        <ol className="flex min-w-0 flex-1 items-center gap-1.5" role="list">
          {STAGE_RIBBON_STAGES.map((s, i) => {
            const isComplete = i < idx
            const isCurrent = i === idx
            const isWon = isCurrent && s === 'Closed Won'
            const showCheck = isComplete && !isCurrent
            const segmentClass = isWon
              ? 'bg-[#15803d] text-white'
              : isComplete
                ? 'bg-[#7c79ff] text-white'
                : isCurrent
                  ? 'bg-[#3a37a8] text-white'
                  : 'border border-[#d1d5db] bg-white text-transparent'
            /*
             * Current chip auto-sizes to its label so the
             * badge text never truncates.  Every other chip
             * stays `flex-1` so the leftover horizontal
             * space splits evenly across the completed +
             * pending segments.
             */
            const sizingClass = isCurrent
              ? 'flex-none px-2.5'
              : 'min-w-0 flex-1'
            /*
             * Hover affordance restored for non-active chips:
             * completed (purple fill) lifts on hover,
             * pending (white outline) picks up a faint
             * brand-tint fill.  Active chip stays neutral
             * (current selection — no action implied).
             */
            const hoverClass = isCurrent
              ? ''
              : isComplete
                ? 'hover:brightness-95'
                : 'hover:bg-[#f4f3fb]'
            const displayLabel = PANEL_STAGE_DISPLAY_LABEL[s] ?? s
            return (
              <li
                key={s}
                aria-current={isCurrent ? 'step' : undefined}
                className={`group/stage relative flex h-6 items-center justify-center rounded-full transition-[filter,background-color] ${sizingClass} ${segmentClass} ${hoverClass}`}
              >
                {isCurrent ? (
                  <span className="whitespace-nowrap text-[11px] font-semibold leading-4">
                    {displayLabel}
                  </span>
                ) : showCheck ? (
                  <StageRibbonCheck className="size-3" />
                ) : null}
                <span className="sr-only">
                  {displayLabel}{' '}
                  {isComplete ? '(complete)' : isCurrent ? '(current)' : '(pending)'}
                </span>
                {/*
                  CSS-only hover label — surfaces the stage name in
                  a dark floating chip above the segment when the
                  seller hovers a non-active chip.  Replaces the
                  native `title` attribute (slow, OS-styled) and
                  the previous Fluent `Tooltip` wrapper that was
                  swallowing the chip's `w-full` sizing inside the
                  narrow side-panel grid.  `pointer-events-none`
                  keeps the label out of hit-testing so the chip
                  itself stays the hover target; suppressed on the
                  active chip because the badge already shows the
                  name inline.
                */}
                {!isCurrent ? (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded bg-[#252423] px-2 py-1 text-[11px] font-medium leading-4 text-white opacity-0 shadow-[0_4px_12px_rgb(0_0_0/0.18)] transition-opacity duration-100 after:absolute after:left-1/2 after:top-full after:-translate-x-1/2 after:border-x-[5px] after:border-t-[5px] after:border-x-transparent after:border-t-[#252423] after:content-[''] group-hover/stage:opacity-100"
                  >
                    {displayLabel}
                  </span>
                ) : null}
              </li>
            )
          })}
        </ol>
        {onPick ? <StageRibbonEditTrigger stage={stage} onPick={onPick} /> : null}
      </div>
    </div>
  )
}

/**
 * Opportunity detail body — the FieldRow sections that fill the
 * panel's record-card body. Extracted as its own component so the
 * current-explore chat can inline this same payload underneath the
 * adaptive Opportunity unfurl card when the user expands it.
 */
export function SalesforceOpportunityDetailBody({
  opportunity,
  stacked,
  edits: externalEdits,
  hideStageField,
}: {
  opportunity: SalesforceOpportunityCard
  /**
   * When true, every {@link FieldRow} renders label-above-value
   * (adaptive `StackedFactSet` style). When false (default) the
   * fields render in the two-column FieldRow grid.
   */
  stacked?: boolean
  /**
   * Optional externally-owned edits hook. When provided, the body
   * routes all `FieldRow` reads/commits through it so the parent
   * panel can read the pending-edit map and surface a "Confirm
   * changes" footer. When omitted (the inline Omega-card embed) the
   * body falls back to a self-owned hook — preserving prior behaviour
   * where edits live and die with the embedded body.
   */
  edits?: UsePanelEdits
  /**
   * When true, the Stage `FieldRow` is omitted from the body.
   * The right-rail panel sets this to `true` because the
   * `StageRibbon` (rendered above this body) now owns the
   * Stage label, active-stage badge, and inline edit
   * affordance — rendering a duplicate Stage `FieldRow` here
   * would just stamp the same value twice.  The chat-side
   * inline expand keeps the default (Stage row visible)
   * because that surface doesn't render the ribbon.
   */
  hideStageField?: boolean
}) {
  /*
   * Per-field edits — see SalesforceLeadDetailPanel for the pattern.
   *
   * Every field on the panel is now editable (Apr 26 demo request).
   * Owner / Account were previously read-only because they're
   * cross-record references; in this prototype they accept free-
   * text so the seller can rename them inline without leaving the
   * record.  Created / Opportunity ID are typically server-assigned
   * in real Salesforce — here they're also editable so the demo can
   * showcase the full-row "everything is mutable" UX.  Read-only
   * fall-back display chrome (Owner pill, Account link) is
   * preserved when *not* actively editing, so the panel still
   * reads as a Salesforce record at rest.
   */
  const fallbackEdits = usePanelEdits()
  const edits = externalEdits ?? fallbackEdits
  const stageEditValue = edits.get('stage', opportunity.stage) as SalesforceOpportunityStage
  const typeEditValue = edits.get('type', opportunity.type)
  const forecastCategoryEditValue = edits.get('forecastCategory', opportunity.forecastCategory)
  const sourceEditValue = edits.get('source', opportunity.source)
  const ownerName = edits.get('owner', opportunity.owner) ?? ''
  const accountValue = edits.get('account', opportunity.account)
  /* See SalesforceContactDetailBody for the compact-mode rationale. */
  const compact = useRecordDetailsCompact()
  return (
    <>
      {/* Section 1 — Deal context (4 fields) */}
      <FieldRow
        label="Opportunity Owner"
        stacked={stacked}
        edit={edits.edit('owner', opportunity.owner)}
      >
        {ownerName ? (
          <OwnerPill name={ownerName} initials={ownerInitials(ownerName)} />
        ) : undefined}
      </FieldRow>
      <FieldRow
        label="Account"
        stacked={stacked}
        edit={edits.edit('account', opportunity.account)}
      >
        {accountValue ? (
          opportunity.accountUrl ? (
            /*
             * Visual-only link styling — rendered as a `<span>` so
             * we don't nest an interactive `<a>` inside the
             * FieldRow's click-to-edit `<button>` (invalid HTML +
             * React warning).  Original anchor was prevent-defaulted
             * — the prototype never navigates to the account URL.
             */
            <span className="text-teams-accent underline decoration-teams-accent/50 underline-offset-2">
              {accountValue}
            </span>
          ) : (
            accountValue
          )
        ) : undefined}
      </FieldRow>
      {hideStageField ? null : (
        <FieldRow
          label="Stage"
          stacked={stacked}
          edit={edits.edit('stage', opportunity.stage, {
            kind: 'select',
            choices: OPPORTUNITY_STAGE_OPTIONS,
          })}
        >
          {/*
            Stage value renders as plain text (matching every
            other field cell in the body) instead of the prior
            brand-tinted `StagePill` badge.  The badge treatment
            read as inconsistent against the surrounding stacked
            field grid — values like "Prospecting" should look
            like values, not status pills.  The
            `PANEL_STAGE_DISPLAY_LABEL` alias map is still
            applied so "Value Proposition" stays narrow
            ("Value Prop") when it surfaces.
          */}
          {stageEditValue
            ? (PANEL_STAGE_DISPLAY_LABEL[stageEditValue] ?? stageEditValue)
            : undefined}
        </FieldRow>
      )}
      <FieldRow
        label="Type"
        stacked={stacked}
        edit={edits.edit('type', opportunity.type, {
          kind: 'select',
          choices: OPPORTUNITY_TYPE_OPTIONS,
        })}
      >
        {typeEditValue || undefined}
      </FieldRow>

      {compact ? null : (
        <>
      <FieldSectionDivider />

      {/* Section 2 — Forecast & sales motion (5 fields) */}
      <FieldRow
        label="Amount"
        stacked={stacked}
        edit={edits.edit('amount', opportunity.amount)}
      >
        {edits.get('amount', opportunity.amount) || undefined}
      </FieldRow>
      <FieldRow
        label="Close Date"
        stacked={stacked}
        edit={edits.edit('closeDate', opportunity.closeDate, { kind: 'date' })}
      >
        {edits.get('closeDate', opportunity.closeDate) || undefined}
      </FieldRow>
      <FieldRow
        label="Probability"
        stacked={stacked}
        edit={edits.edit('probability', opportunity.probability)}
      >
        {edits.get('probability', opportunity.probability) || undefined}
      </FieldRow>
      <FieldRow
        label="Forecast Category"
        stacked={stacked}
        edit={edits.edit('forecastCategory', opportunity.forecastCategory, {
          kind: 'select',
          choices: OPPORTUNITY_FORECAST_CATEGORY_OPTIONS,
        })}
      >
        {forecastCategoryEditValue || undefined}
      </FieldRow>
      <FieldRow
        label="Lead Source"
        stacked={stacked}
        edit={edits.edit('source', opportunity.source, {
          kind: 'select',
          choices: OPPORTUNITY_SOURCE_OPTIONS,
        })}
      >
        {sourceEditValue || undefined}
      </FieldRow>

      <FieldSectionDivider />

      {/* Section 3 — Status & metadata (3 fields) */}
      <FieldRow
        label="Next Step"
        stacked={stacked}
        edit={edits.edit('nextStep', opportunity.nextStep)}
      >
        {edits.get('nextStep', opportunity.nextStep) || undefined}
      </FieldRow>
      <FieldRow
        label="Created"
        stacked={stacked}
        edit={edits.edit('createdAt', opportunity.createdAt, { kind: 'date' })}
      >
        {edits.get('createdAt', opportunity.createdAt) || undefined}
      </FieldRow>
      <FieldRow
        label="Opportunity ID"
        stacked={stacked}
        edit={edits.edit('id', opportunity.id)}
      >
        {edits.get('id', opportunity.id) || undefined}
      </FieldRow>
        </>
      )}
    </>
  )
}

/**
 * Field counts surfaced on the Opportunity panel's "See all (N)
 * fields" toggle.  The compact slice is 4 (Owner, Account, Stage,
 * Type) — Stage stays inside the Section-1 count even though the
 * `StageRibbon` (above the body grid) owns the inline edit
 * affordance: the user still reads "Stage" once in the compact
 * preview, just on the ribbon instead of as a FieldRow.
 */
export const OPPORTUNITY_DETAIL_FIELD_COUNTS = { compact: 4, total: 12 }

/**
 * Section identifier used by the chat-card → panel routing in
 * `OmegaChannelStage` (and the pinned tab equivalents) to tell the
 * surface "scroll the user to this section on mount".  Replaces the
 * deprecated `OpportunityDetailTabId` — the panel + pinned tabs no
 * longer carry tabs; they expose every section in one continuous
 * scroll and the click cue chooses which one is initially in view.
 *
 * Keep this union narrow — only sections that have a discoverable
 * chat-side entry point belong here.  `Record details` is omitted
 * because the panel scrolls to the top by default (which surfaces
 * Record details first regardless), and `Related lists` is omitted
 * because nothing in chat routes to it.
 */
export type OpportunitySection = 'closePlan' | 'retro'

/* -------------------------------------------------------------------------- */
/* Section focus hook — shared between panel + pinned tabs                    */
/* -------------------------------------------------------------------------- */

/**
 * Scrolls the element behind `ref` into view on mount whenever the
 * requested `section` matches the section the ref represents.  The
 * effect fires once per requested section change so consecutive
 * opens that target the same section don't re-trigger.
 *
 * Both the right-rail panel and the pinned Opportunity / Close
 * Plan tabs mount this hook against their own section refs so the
 * same `initialFocusSection` prop routes to either surface
 * identically.  `scroll-mt-*` classes on the section wrappers
 * compensate for sticky chrome above the scroller (panel header /
 * pinned-tab sticky record-header band) so the section lands flush
 * below the chrome instead of being clipped underneath it.
 */
export function useFocusOpportunitySection<T extends HTMLElement>(
  ref: RefObject<T | null>,
  section: OpportunitySection | undefined,
  matches: OpportunitySection,
) {
  useLayoutEffect(() => {
    if (section !== matches) return
    const el = ref.current
    if (!el) return
    /*
      `scrollIntoView` walks up to the nearest scrollable
      ancestor — the panel's `<aside>` scroll container in one
      case, the channel scroller `<div>` in the pinned-tab case —
      and aligns this section's top edge to its top.  Combined
      with the section's `scroll-mt-*` class the section ends up
      flush below any sticky chrome above the scroller.
    */
    el.scrollIntoView({ block: 'start' })
  }, [section, matches, ref])
}

/* -------------------------------------------------------------------------- */
/* Close Plan section                                                         */
/* -------------------------------------------------------------------------- */

/**
 * `Close Plan` section rendered inside the Opportunity panel + the
 * pinned Opportunity / Close Plan custom tabs once an Agentforce-
 * drafted close plan exists.  Mirrors the eyebrow + bordered-card
 * + "See plan details" toggle pattern used by
 * {@link RelatedListsSection} / {@link RecentActivitySection} /
 * {@link OpportunityTeamSection} so the panel reads with one
 * rhythm.
 *
 * Layout — one `<article>` wraps everything so the section reads
 * as a single attached card surface (compact body / expanded body
 * / footer toggle all live INSIDE the same border):
 *
 *   - Compact body (default):
 *       3-up highlight grid (Annual revenue / Employees /
 *       Industry) pulled from the highlight fields, plus an
 *       optional "Next action" headline beneath so the compact
 *       view always answers "what's the next move".
 *   - Expanded body (after "See plan details"):
 *       {@link FullPlanBody} dropped directly into the article
 *       (no inner unfurl-card wrapper) with `opportunityFocused`
 *       enabled — same rich content the legacy close-plan tab
 *       rendered, just without a second border.
 *   - Footer:
 *       `border-t` toggle row matching the "See all (N) X"
 *       pattern on the sibling sections — flush-attached to the
 *       article so the seller scans one card per section instead
 *       of "article + dangling button".
 *
 * `defaultExpanded` (optional) opens the section in its expanded
 * view on first paint — wired by the pinned tabs that have
 * meaningfully more horizontal real estate than the side panel,
 * and by callers that route in from the channel close-plan chat
 * card (where the seller has already committed to seeing the
 * full plan, so the compact preview reads as friction).
 */
export function ClosePlanSection({
  plan,
  /*
   * `iconUrl` and `recordTypeLabel` are legacy props kept for
   * call-site compatibility — the body renderer
   * ({@link FullPlanBody}) doesn't surface a header chip inside
   * the section any more (the `<h3>Close Plan</h3>` above carries
   * the label), so both values are intentionally unused today.
   * Drop on the next break-change pass.
   */
  iconUrl: _iconUrl,
  recordTypeLabel: _recordTypeLabel = 'Close Plan',
  defaultExpanded = false,
  sectionRef,
}: {
  plan: SalesforceAccountPlanCard
  iconUrl?: string
  recordTypeLabel?: string
  defaultExpanded?: boolean
  /**
   * Outer wrapper ref so the parent can call
   * {@link useFocusOpportunitySection} against this section.
   */
  sectionRef?: RefObject<HTMLElement | null>
}) {
  const [expanded, setExpanded] = useState(defaultExpanded)
  return (
    <CollapsibleSection
      title="Close Plan"
      ariaLabel="Close Plan"
      sectionRef={sectionRef}
      className="scroll-mt-4"
    >
      <article className="overflow-hidden rounded-md border border-[#c8cadf] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.06)]">
        {expanded ? (
          <ClosePlanFullBody plan={plan} padX="px-4" opportunityFocused />
        ) : (
          <ClosePlanCompactBody plan={plan} />
        )}
        <div className="border-t border-teams-border-subtle" />
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="w-full px-4 py-2.5 text-center text-[13px] font-medium leading-5 text-teams-brand transition-colors hover:bg-teams-brand-tint/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-1px] focus-visible:outline-teams-brand"
          aria-expanded={expanded}
        >
          {expanded ? 'See less' : 'See plan details'}
        </button>
      </article>
    </CollapsibleSection>
  )
}

/**
 * Compact-body content surfaced inside {@link ClosePlanSection}'s
 * outer `<article>` when the section is collapsed.  3-up
 * highlights + an optional `next action` headline below — pure
 * presentation, no border / shadow of its own (the section's
 * outer article owns the chrome so the toggle footer can attach
 * flush to the same surface).
 */
function ClosePlanCompactBody({ plan }: { plan: SalesforceAccountPlanCard }) {
  const highlights: Array<{ label: string; value: string }> = []
  if (plan.annualRevenue) highlights.push({ label: 'Annual revenue', value: plan.annualRevenue })
  if (plan.employees) highlights.push({ label: 'Employees', value: plan.employees })
  if (plan.industry) highlights.push({ label: 'Industry', value: plan.industry })
  return (
    <>
      {highlights.length > 0 ? (
        <ul
          role="list"
          className={`grid gap-3 px-4 pt-3 pb-3 ${
            /*
              `grid-cols-N` matches the highlight count so a plan
              with only 1 highlight doesn't render two empty
              columns to its right.  Cap at 3 because the panel
              is narrow; the rare 4th highlight would wrap to a
              second row at this width anyway.
            */
            highlights.length >= 3
              ? 'grid-cols-3'
              : highlights.length === 2
                ? 'grid-cols-2'
                : 'grid-cols-1'
          }`}
        >
          {highlights.map((h) => (
            <li key={h.label} className="min-w-0">
              <p className="truncate text-[11px] font-semibold uppercase leading-4 tracking-wide text-teams-text-secondary">
                {h.label}
              </p>
              <p className="mt-0.5 truncate text-[13px] font-semibold leading-5 text-teams-text-primary">
                {h.value}
              </p>
            </li>
          ))}
        </ul>
      ) : null}
      {plan.nextAction ? (
        <div
          className={`${highlights.length > 0 ? 'border-t border-teams-border-subtle' : ''} px-4 py-3`}
        >
          <p className="text-[11px] font-semibold uppercase leading-4 tracking-wide text-teams-text-secondary">
            Next action
          </p>
          <p className="mt-0.5 text-[13px] font-normal leading-5 text-teams-text-primary">
            {plan.nextAction.description}
          </p>
          <p className="mt-1 text-[12px] font-normal leading-4 text-teams-text-secondary">
            {plan.nextAction.owner} · Due {plan.nextAction.dueDate}
          </p>
        </div>
      ) : null}
      {highlights.length === 0 && !plan.nextAction ? (
        /*
          Defensive empty state — should never paint with a fully-
          authored plan but keeps the section from rendering as a
          bare label when an upstream payload is partial.
        */
        <div className="px-4 py-3 text-[13px] leading-5 text-teams-text-secondary">
          Close plan in progress — open the full plan to see what's been drafted.
        </div>
      ) : null}
    </>
  )
}

/* -------------------------------------------------------------------------- */
/* Retro section                                                              */
/* -------------------------------------------------------------------------- */

/**
 * `Retro` section rendered inside the Opportunity panel + pinned
 * tabs once the deal hits `Closed Won` and carries `retroItems`.
 * Reuses the existing {@link RetroPromptList} (read-only mode —
 * no `RetroEditorProvider` mounted here so the panel mirrors the
 * channel-level commit store without forking the editor).  Each
 * prompt collapses by default; clicking expands an individual
 * prompt to show its committed answer.
 *
 * Wrapped in the same eyebrow + section rhythm as `Record details`
 * and `Close Plan` so the panel scans top-to-bottom as one
 * cohesive surface.  No "See all" toggle — the prompt list is
 * always exactly the number of items the deal team authored
 * (typically 3), short enough that per-item collapse is the
 * right level of compactness.
 */
export function RetroSection({
  items,
  defaultExpanded = false,
  sectionRef,
}: {
  items: OpportunityRetroItem[]
  /**
   * When true, every prompt in the list paints in its expanded
   * state on first render.  Wired by the pinned tabs (where the
   * extra horizontal real estate makes expanded-by-default a
   * net positive); the side panel leaves this `false` so the
   * panel chrome stays scannable.
   */
  defaultExpanded?: boolean
  sectionRef?: RefObject<HTMLElement | null>
}) {
  if (items.length === 0) return null
  return (
    <CollapsibleSection
      title="Retro"
      ariaLabel="Retro"
      sectionRef={sectionRef}
      className="scroll-mt-4"
    >
      <article className="overflow-hidden rounded-md border border-[#c8cadf] bg-white p-3 shadow-[0_1px_2px_rgb(0_0_0/0.06)]">
        {/*
          `RetroPromptList` renders its own internal "Retro"
          eyebrow + the prompt list.  We hide the eyebrow with
          a sibling style override below to avoid duplicating
          the section `<h3>` above, but the simpler win is to
          render the list verbatim — the duplicated label is
          mild and the alternative (forking the list component
          just for the panel) is heavier.
        */}
        <RetroPromptList items={items} defaultExpanded={defaultExpanded} />
      </article>
    </CollapsibleSection>
  )
}

/* -------------------------------------------------------------------------- */
/* Related lists data                                                         */
/* -------------------------------------------------------------------------- */

/*
 * Quick Actions surfaced in the Opportunity panel footer.  Per
 * the Jun 22 deck — Email + Update Next Steps as the two
 * external linkouts (both deep-link into the seller's Lightning
 * workflow surface), Log a Call + New Task + New Event as the
 * in-app record-creation triad, Create Related Case as the
 * service-handoff escape hatch.  Order matches the screenshot
 * verbatim so the dropdown reads identically across the four
 * record panels (Lead / Contact / Account / Opportunity) where
 * the leading shared actions (Email, Log a Call, New Task) sit
 * in the same slots.
 */
export const OPPORTUNITY_QUICK_ACTIONS: QuickActionItem[] = [
  { id: 'log-call', label: 'Log a Call', icon: <Call16Regular /> },
  { id: 'new-task', label: 'New Task', icon: <TaskListSquareLtr16Regular /> },
  { id: 'new-event', label: 'New Event', icon: <CalendarAdd16Regular /> },
  { id: 'email', label: 'Email', icon: <Mail16Regular />, external: true },
  { id: 'create-related-case', label: 'Create Related Case', icon: <Briefcase16Regular /> },
]

/*
 * Seeded activity feed surfaced on the Opportunity panel.
 * Mirrors what a mid-stage deal would carry — outbound proposal,
 * follow-up call with the champion, scheduled review with the
 * exec sponsor, an open task waiting on Legal, plus a parked
 * note.  Each item is bucketed for the tabbed
 * {@link OpportunityActivitySection}:
 *
 *  - `upcomingOverdue` — open work the seller still has to
 *    drive: scheduled future event (exec sponsor review) and an
 *    in-flight task (pull legal redlines).
 *  - `past`            — closed-loop activity already on the
 *    record: sent proposal email, completed champion call, the
 *    pending-but-noted procurement signoff.
 *
 * Drives the seed for {@link useOpportunityActivity} so the same
 * fixture seeds every Opportunity that lands in the panel —
 * once the real per-record activity backend exists this fixture
 * shrinks to demo-only seeds for the hand-curated opportunities
 * we showcase in the prototype.
 */
export const OPPORTUNITY_SEED_ACTIVITY: OpportunityActivityItem[] = [
  {
    id: 'a1',
    kind: 'email',
    title: 'Sent revised proposal',
    detail: 'Geeta Joshi · Outbound email',
    timestamp: 'Today',
    bucket: 'past',
  },
  {
    id: 'a2',
    kind: 'call',
    title: 'Champion alignment call',
    detail: 'Geeta Joshi · 36 min',
    timestamp: '1d ago',
    bucket: 'past',
  },
  {
    id: 'a3',
    kind: 'event',
    title: 'Exec sponsor review · Wed 2:00 PM',
    detail: 'Geeta Joshi + 2 attendees',
    timestamp: 'Wed',
    bucket: 'upcomingOverdue',
  },
  {
    id: 'a4',
    kind: 'task',
    title: 'Pull legal redlines for SOW',
    detail: 'Assigned to Geeta Joshi',
    timestamp: 'Due Fri',
    bucket: 'upcomingOverdue',
  },
  {
    id: 'a5',
    kind: 'note',
    title: 'Procurement sign-off pending',
    detail: 'Waiting on CFO approval',
    timestamp: '4d ago',
    bucket: 'past',
  },
]

/**
 * @deprecated Renamed to {@link OPPORTUNITY_SEED_ACTIVITY} when
 * the Opportunity panel's activity feed gained the
 * Upcoming + Overdue / Past tab strip.  Kept around as a
 * `RecentActivityItem[]` re-export so the Omega channel's
 * inline-expanded Opportunity body (still using the untabbed
 * `RecentActivitySection`) keeps reading the same seeded
 * fixture without having to filter on `bucket` itself.  The
 * extra `bucket` field is harmless — `RecentActivityItem` is a
 * structural subset of `OpportunityActivityItem`, so the cast
 * is safe and TypeScript widens it without complaint.
 */
export const OPPORTUNITY_RECENT_ACTIVITY = OPPORTUNITY_SEED_ACTIVITY

/*
 * Seeded Opportunity team roster surfaced beneath Recent
 * activity.  Lead role first (Account Executive owns the deal),
 * then the cross-functional supporting cast (Sales Engineer,
 * Customer Success, Legal).  Mirrors the team make-up the
 * Salesforce Opportunity Team related-list surfaces.  Per
 * member's `accessLevel` flags Edit / Read sharing so the panel
 * communicates who has write access without opening the related
 * list.  The roster is intentionally synthesised here (no panel
 * input plumbing) so the section reads as populated regardless
 * of which Opportunity the panel opens against today; once a
 * real team-member backing payload exists we'll thread it
 * through the panel props.
 */
export const OPPORTUNITY_TEAM: OpportunityTeamMember[] = [
  { id: 't1', name: 'Geeta Joshi', initials: 'GJ', role: 'Account Executive', accessLevel: 'Edit' },
  { id: 't2', name: 'Marcus Lee', initials: 'ML', role: 'Sales Engineer', accessLevel: 'Edit' },
  { id: 't3', name: 'Priya Patel', initials: 'PP', role: 'Customer Success Manager', accessLevel: 'Edit' },
  { id: 't4', name: 'Jordan Reyes', initials: 'JR', role: 'Legal Counsel', accessLevel: 'Read' },
  { id: 't5', name: 'Sam Okafor', initials: 'SO', role: 'Deal Desk', accessLevel: 'Read' },
]

/*
 * Full set of related lists surfaced on the Opportunity panel.  See
 * SalesforceContactDetailPanel for the toggle behaviour.
 */
export const OPPORTUNITY_RELATED_LISTS = [
  { id: 'products', label: 'Products' },
  { id: 'contact-roles', label: 'Contact Roles' },
  { id: 'open-activities', label: 'Open Activities' },
  { id: 'activity-history', label: 'Activity History' },
  { id: 'notes-attachments', label: 'Notes & Attachments' },
  { id: 'files', label: 'Files' },
  { id: 'quotes', label: 'Quotes' },
  { id: 'competitors', label: 'Competitors' },
]

/**
 * Right-rail Salesforce **Opportunity** detail panel — opens when
 * the user clicks an inline Opportunity unfurl card in chat.
 * Shares the panel chrome with the Lead / Account / Contact panels
 * via {@link SalesforceRecordDetailShell}; the body stacks Record
 * details → (Close Plan) → (Retro) → Related lists as conditional
 * sections.  No tabs — every section is one scroll away.
 *
 * The optional `initialFocusSection` prop scrolls the requested
 * section into view on mount so chat-card click cues route to the
 * matching section without losing the surrounding context.
 */
export function SalesforceOpportunityDetailPanel({
  opportunity,
  onClose,
  stacked,
  attributionUpdatedAt,
  onSaveChanges,
  onLiveEdit,
  closePlan,
  closePlanIconUrl = opportunityIconUrl,
  closePlanRecordTypeLabel = 'Close Plan',
  showClosePlan = true,
  initialFocusSection,
  widthClassName,
  defaultExpandRecordDetails,
}: Props) {
  const edits = usePanelEdits()
  /*
   * Live-edit firehose: every time the user commits an inline
   * FieldRow change, project the full pending-edits patch up to
   * the host so it can mirror the in-flight values onto sibling
   * surfaces (e.g. the Activity-bell opportunity-close-alert card
   * that sits next to the panel) without waiting for the
   * sticky-footer "Confirm changes" handshake.  No-ops when the
   * host hasn't subscribed.
   */
  useEffect(() => {
    if (!onLiveEdit) return
    if (!edits.hasPendingEdits) return
    onLiveEdit(edits.pendingEdits)
  }, [edits.pendingEdits, edits.hasPendingEdits, onLiveEdit])
  const showSaveBar = Boolean(onSaveChanges) && edits.hasPendingEdits
  const cardFooter = showSaveBar ? (
    <div className="flex items-center justify-end gap-2 px-4 py-2.5">
      <Button
        appearance="secondary"
        size="small"
        onClick={() => edits.clearEdits()}
        aria-label="Discard pending Opportunity edits"
      >
        Cancel
      </Button>
      <Button
        appearance="primary"
        size="small"
        onClick={() => {
          if (!onSaveChanges) return
          onSaveChanges(edits.pendingEdits)
          edits.clearEdits()
        }}
        aria-label="Save Opportunity changes"
      >
        Save Changes
      </Button>
    </div>
  ) : undefined

  const closePlanRef = useRef<HTMLElement | null>(null)
  const retroRef = useRef<HTMLElement | null>(null)
  useFocusOpportunitySection(closePlanRef, initialFocusSection, 'closePlan')
  useFocusOpportunitySection(retroRef, initialFocusSection, 'retro')

  const showRetro = Boolean(opportunity.retroItems && opportunity.retroItems.length > 0)
  const showClosePlanSection = showClosePlan && Boolean(closePlan)

  /*
   * Log a Task wiring — `logTaskOpen` toggles the modal portal
   * mounted at the end of the tree; `toast` drives the dark
   * "Send Quote / Saved" confirmation bar that appears after a
   * successful Create.  Tasks themselves live in the shared
   * `opportunityActivityStore` so the panel + See more modal +
   * inline-editable unfurl card all read from the same per-
   * Opportunity list.
   */
  const [logTaskOpen, setLogTaskOpen] = useState(false)
  const [toast, setToast] = useState<SaveToastState | null>(null)
  const tasks = useOpportunityActivity(opportunity.id, OPPORTUNITY_SEED_ACTIVITY)
  /*
   * Per-instance Quick Actions array — the exported
   * `OPPORTUNITY_QUICK_ACTIONS` is a stable label / icon
   * registry; here we project an `onClick` onto the `new-task`
   * entry so the dropdown wires straight into the Log a Task
   * modal without needing the QuickActionsFooter to learn
   * about Opportunity-specific actions.  Other entries pass
   * through untouched — they keep their no-op behaviour until
   * the rest of the action menu gets fleshed out.
   */
  const quickActions = OPPORTUNITY_QUICK_ACTIONS.map((action) =>
    action.id === 'new-task'
      ? { ...action, onClick: () => setLogTaskOpen(true) }
      : action,
  )
  const handleLogTaskSave = (payload: LogTaskSavePayload) => {
    const task: OpportunityActivityItem = buildLoggedTaskItem(payload)
    addOpportunityTask(opportunity.id, task)
    setToast({
      id: Date.now(),
      title: 'New Task Saved',
    })
  }

  return (
    <>
      <SalesforceRecordDetailShell
        title={opportunity.name}
        onClose={onClose}
        closeAriaLabel="Close Opportunity details"
        recordUrl={opportunity.url}
        attributionUpdatedAt={attributionUpdatedAt}
        attributionRecordTypeLabel="Opportunity"
        attributionRecordName={opportunity.name}
        iconUrl={opportunityIconUrl}
        quickActionsFooter={<QuickActionsFooter actions={quickActions} />}
        widthClassName={widthClassName}
      >
        <div className="space-y-4">
          <CollapsibleSection title="Record details">
            <RecordDetailsCard
              iconUrl={opportunityIconUrl}
              name={opportunity.name}
              recordTypeLabel="Opportunity"
              url={opportunity.url}
              compactFieldCount={OPPORTUNITY_DETAIL_FIELD_COUNTS.compact}
              totalFieldCount={OPPORTUNITY_DETAIL_FIELD_COUNTS.total}
              cardFooter={cardFooter}
              hideHeader
              defaultExpanded={defaultExpandRecordDetails}
            >
              {/*
                Six-step `StageRibbon` sits at the very top of the
                Details body — above the "Opportunity Owner"
                `FieldRow` — so the deal's lifecycle progress is the
                first thing the seller reads when opening the panel.
                The ribbon now owns its own "Stage" eyebrow, the
                active-stage label badge, and the chevron trigger
                that opens the stage picker, so the old inline
                Stage `FieldRow` we used to fold into the ribbon's
                `header` slot is gone — the body still passes
                `hideStageField` to keep the field off the rest of
                the grid (it would otherwise paint twice).  Live-
                edited stage value is projected onto the chip strip
                so the active badge tracks the seller's selection
                on the same frame.
              */}
              {opportunity.stage ? (
                <StageRibbon
                  stage={
                    (edits.get('stage', opportunity.stage) as SalesforceOpportunityStage) ||
                    opportunity.stage
                  }
                  onPick={(next) =>
                    edits.edit('stage', opportunity.stage).onCommit(next)
                  }
                />
              ) : null}
              <SalesforceOpportunityDetailBody
                opportunity={opportunity}
                stacked={stacked}
                edits={edits}
                hideStageField
              />
            </RecordDetailsCard>
          </CollapsibleSection>
          <OpportunityActivitySection items={tasks} />
          <OpportunityTeamSection members={OPPORTUNITY_TEAM} />
          {showClosePlanSection ? (
            <ClosePlanSection
              plan={closePlan!}
              iconUrl={closePlanIconUrl}
              recordTypeLabel={closePlanRecordTypeLabel}
              sectionRef={closePlanRef}
              /*
                Auto-expand the Close Plan body on first paint
                whenever the panel was opened by clicking the
                channel close-plan unfurl card (i.e. the
                `initialFocusSection` cue from the host targets
                this section).  Any other entry leaves it
                collapsed so the panel reads as the standard
                compact preview.
              */
              defaultExpanded={initialFocusSection === 'closePlan'}
            />
          ) : null}
          {showRetro ? (
            <RetroSection items={opportunity.retroItems!} sectionRef={retroRef} />
          ) : null}
          <RelatedListsSection items={OPPORTUNITY_RELATED_LISTS} />
        </div>
      </SalesforceRecordDetailShell>
      <SalesforceLogTaskModal
        opportunity={opportunity}
        open={logTaskOpen}
        onClose={() => setLogTaskOpen(false)}
        onSave={handleLogTaskSave}
      />
      <SaveToast
        toast={toast}
        onDismiss={() => setToast(null)}
        tone="dark"
        leadIcon={
          <span
            aria-hidden
            className="grid size-7 shrink-0 place-items-center rounded-md bg-[#5b5fc7] text-white"
          >
            <TaskListSquareLtr16Regular className="size-4" />
          </span>
        }
      />
    </>
  )
}

/**
 * Helper for projecting a {@link LogTaskSavePayload} into the
 * shape the activity feed wants.  Pulled out of the panel
 * component so both the panel and the inline-editable unfurl
 * card (which mounts the same modal against the same
 * Opportunity) can stay in lockstep without duplicating the
 * Date-id + bucket-routing logic.  All freshly-created New
 * Tasks land in the `upcomingOverdue` bucket — the new modal
 * doesn't carry a Status field, and a brand-new task by
 * definition isn't a closed-loop past activity.
 */
export function buildLoggedTaskItem(
  payload: LogTaskSavePayload,
): OpportunityActivityItem {
  /*
   * Title priority:
   *  1. Subject = "Other" + seller typed a Subject Name →
   *     use the typed string verbatim ("Follow-up if blocked",
   *     etc.).  Lets the activity feed read as the seller
   *     intended instead of the literal "Other" picklist
   *     value.
   *  2. Any other picklist subject → use the picklist label.
   *  3. Empty / "--None--" → generic "New task" fall-back.
   */
  let title: string
  if (payload.subject === 'Other' && payload.subjectName?.trim()) {
    title = payload.subjectName.trim()
  } else if (!payload.subject || payload.subject === '--None--') {
    title = 'New task'
  } else {
    title = payload.subject
  }
  const detail = payload.dueDate
    ? `Due ${payload.dueDate} · Assigned to ${payload.assignedTo}`
    : `Assigned to ${payload.assignedTo}`
  return {
    id: `t-${Date.now()}`,
    kind: 'task',
    title,
    detail,
    timestamp: 'Just now',
    bucket: 'upcomingOverdue',
  }
}

