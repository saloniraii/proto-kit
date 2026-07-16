import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import {
  ChevronDown16Regular,
  Dismiss16Regular,
  Edit16Regular,
  TaskListSquareLtr16Regular,
} from '@fluentui/react-icons'
import type {
  OpportunityRetroItem,
  SalesforceOpportunityCard,
  SalesforceOpportunityStage,
} from './chatTypes'
import { RecordCardDivider, RecordCardFields, RecordCardLink } from './RecordCardField'
import {
  HeaderMoreMenu,
  MiniFactSet,
  OwnerInlinePill,
  RecordCardSalesforceFooter,
  RecordGlyphAvatar,
  StackedFactSet,
} from './SalesforceLeadUnfurlCard'
import { useStatusPillClasses, type StatusTone } from './teamsStatusPill'
import { useTeamsTypography } from './teamsTypography'
import { RecordCardInlineExpandFooter } from './RecordCardInlineExpand'
import {
  buildLoggedTaskItem,
  OPPORTUNITY_FORECAST_CATEGORY_OPTIONS,
  OPPORTUNITY_QUICK_ACTIONS,
  OPPORTUNITY_STAGE_OPTIONS,
  OPPORTUNITY_TYPE_OPTIONS,
  SalesforceOpportunityDetailBody,
  SalesforceOpportunityDetailPanel,
} from './SalesforceOpportunityDetailPanel'
import {
  FieldRow,
  QuickActionsFooter,
  RecordSeeAllModal,
} from './SalesforceRecordDetailShell'
import { usePanelEdits } from './usePanelEdits'
import { applyOpportunityPatch } from './recordPatchMergers'
import {
  SalesforceLogTaskModal,
  type LogTaskSavePayload,
} from './SalesforceLogTaskModal'
import { addOpportunityTask } from './opportunityActivityStore'
import { SaveToast, type SaveToastState } from './SaveToast'
import opportunityIconUrl from '../assets/salesforce/opportunity.png'

export type OpportunityCardLayout = 'stacked' | 'factset' | 'adaptive'

type Props = {
  opportunity: SalesforceOpportunityCard
  embedded?: boolean
  /**
   * `'stacked'` and `'factset'` are the legacy Slack-style /
   * Teams-FactSet renderings preserved for the v1 / archived-v2
   * Cassidy chats. `'adaptive'` is the new pixel-port of the Lead
   * adaptive card chrome — header avatar + name + Stage pill + kebab,
   * two-column FactSet body of up to 9 fields, click-through to the
   * right-rail Opportunity detail panel.
   */
  layout?: OpportunityCardLayout
  /**
   * When provided (adaptive layout only), the card becomes clickable
   * and opens the right-rail Opportunity panel. Ignored when
   * `inlineExpand` is `true`.
   */
  onOpenDetail?: () => void
  /**
   * When `true` (adaptive layout only), the card swaps the right-rail
   * panel click-through for an inline "Show more / Show less" footer.
   * Expanding the card renders the full Opportunity detail body
   * directly underneath the card's existing 2-column FactSet body.
   */
  inlineExpand?: boolean
  /**
   * When `true` (adaptive layout only), the card is locked in its
   * fully-expanded state — used by the task-module modal.
   */
  forceExpanded?: boolean
  /**
   * When `true` (adaptive layout only), the card body renders the
   * stacked label-over-value variant. Header expand button is
   * only shown when `stackedFields && onOpenDetail`.
   */
  stackedFields?: boolean
  /**
   * When set (adaptive layout only), the card renders the shared
   * Salesforce attribution footer at the bottom — see
   * `RecordCardSalesforceFooter`. Sourced from the chat message
   * timestamp.
   */
  attributionUpdatedAt?: string
  /**
   * When `true` (adaptive layout only), the Account field in the
   * FactSet body renders as plain text even when
   * `opportunity.accountUrl` is set.  Used by the MVP
   * "Agentforce Chat • In <Channel | Copilot | Salesforce App>"
   * flows so the Assurity record card doesn't advertise an
   * external Account hyperlink the MVP demo isn't ready to
   * resolve.  Default keeps the canonical `<a>` treatment for
   * GA surfaces.
   */
  disableAccountLink?: boolean
  /**
   * When `true` (adaptive layout only), the card switches to the
   * MVP chrome set the team approved for the post-write
   * confirmation + click-a-row reveal bubbles in the
   * "Agentforce Chat • <surface>" flows:
   *
   *   - Section dividers render **inset** (default
   *     `RecordCardDivider` behavior) instead of full-bleed —
   *     matches the Acme Corp reference card's gutter-aligned
   *     divider.
   *   - Opportunity Owner renders as a brand-color underlined
   *     hyperlink (same treatment as the listview Name column)
   *     instead of the {@link OwnerInlinePill} initials chip —
   *     so the field reads as a click-through affordance
   *     rather than a static people picker.
   *   - Footer uses `variant="open-in-salesforce"` (no
   *     "Last refresh" text, no refresh button) — the post-write
   *     record was just committed, so the refresh affordance
   *     reads as noise; the explicit "Open in Salesforce ↗"
   *     link gives the demo a clearer escape hatch to
   *     Salesforce proper.
   *
   * Default keeps the canonical GA chrome (full-bleed dividers,
   * owner pill, last-refresh footer).
   */
  mvpChrome?: boolean
  /**
   * Opt-in override that re-enables the `HeaderMoreMenu` kebab
   * even when {@link mvpChrome} would normally suppress it.
   * Used by the GA Omega channel's chat Opportunity unfurl so
   * the card can keep the MVP-approved header chrome (no stage
   * header pill, brand-link owner, "Open in Salesforce" footer)
   * AND still surface the standard kebab actions (Copy link /
   * Share / Clone / Open in Salesforce) — the close-plan card
   * directly below it carries the kebab, and the team wants the
   * two adjacent cards to share that affordance.  Default keeps
   * the original `mvpChrome`-only suppression.
   */
  forceHeaderMoreMenu?: boolean
  /**
   * When provided (adaptive layout only), the Account field's
   * hyperlink becomes a click-handled affordance that opens the
   * right-rail `SalesforceAccountDetailPanel` for the linked
   * Account record instead of navigating out to Salesforce in a
   * new tab.  Default keeps the canonical `<a target="_blank">`
   * external-link behavior — sellers can still get to Salesforce
   * via the `HeaderMoreMenu` "Open in Salesforce" action.
   * Ignored when `disableAccountLink` is set (account renders
   * as plain text) or when the opportunity has no `accountUrl`.
   */
  onOpenAccount?: () => void
  /**
   * When `true` (adaptive layout only), each editable field on the
   * card body (Amount / Close Date / Stage / Forecast Category /
   * Type / Next Step) becomes click-to-edit using the same
   * {@link FieldRow} pattern the side panel uses — hover-reveal
   * pencil, inline editor on click (text input / `<select>` /
   * Calendar popover for dates), commit on Enter / blur / day-pick.
   *
   * Mutually exclusive with {@link onOpenDetail}: when inline
   * editing is on, the whole-card click target is stripped so a
   * field click doesn't accidentally race the panel open.  Hosts
   * pick exactly one of "click-to-open-panel" or "edit-on-card"
   * per surface.
   *
   * The Jun 22 design call splits the two modes by left-nav
   * surface: every nav OTHER than the Salesforce app left-nav
   * item gets `inlineEditable` (Activity / Chat / Copilot / etc.),
   * while the Salesforce app itself keeps the click-through-to-
   * side-panel behavior.  MVP scopes (Product Design > MVP) keep
   * the original click-through everywhere.
   */
  inlineEditable?: boolean
  /**
   * Live-edit firehose paired with {@link inlineEditable}.  Fires
   * whenever the inline editor commits a field change, with the
   * full pending-edits patch (keyed by `FieldRow` id — `amount`,
   * `closeDate`, `stage`, `forecastCategory`, `type`, `nextStep`).
   * Hosts that need to mirror the in-flight values onto a sibling
   * surface (e.g. the Activity-bell close-alert card mirroring
   * onto the side panel's record-summary) subscribe here.
   */
  onLiveEdit?: (patch: Record<string, string>) => void
  /**
   * Optional override for the card's footer slot — when provided
   * (adaptive + `inlineEditable` only), it **replaces** the
   * canonical Quick Actions footer.  Use when the host needs the
   * card itself to carry a write-confirmation pattern (e.g. the
   * Agentforce pending-Opportunity bubble's Cancel / Save row +
   * Saving… progress strip).  Should include its own top border
   * + background so the row reads as a footer band, not a free-
   * floating element.
   */
  pendingFooter?: ReactNode
  /**
   * Suppresses the inner "See more" link + the See-all-fields
   * modal on the inline-editable adaptive variant.  Used by the
   * Agentforce pending-Opportunity bubble (Scene 4 of the
   * "Julie Sweet's Sweet Day" walkthrough) — the synthetic record
   * doesn't have a long-tail extended-fields set worth surfacing
   * via a modal (everything sellers care about is already on the
   * grid), and the saved card stays mounted as an in-place
   * confirmation, so a "See more" link here would just look like
   * dead weight.  No-op on every other branch.
   */
  suppressSeeAll?: boolean
  /**
   * Right-aligned status chip rendered next to the "Record
   * details" eyebrow on the inline-editable adaptive variant.
   * Used by the Agentforce pending-Opportunity bubble to drop a
   * "Saved · {time}" indicator above the grid the moment the
   * Save phase completes (mirrors the email-draft card's "Sent ·
   * {time}" pill placement, so the two write-confirmation
   * surfaces telegraph the same "this committed" beat).  No-op
   * on every other branch.
   */
  headerStatusPill?: ReactNode
}

/**
 * Bare label-over-value stacked field used by the inline-editable
 * adaptive card branch for cells that aren't editable (Owner /
 * Account — both linked records that route to other panels).
 * Matches the {@link FieldRow stacked} read-only layout pixel-for-
 * pixel so the editable + read-only cells align inside the same
 * 2-column body grid.
 */
function ReadOnlyStackedField({
  label,
  value,
}: {
  label: string
  value: ReactNode
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <p className="text-[12px] font-normal leading-4 text-teams-text-secondary">
        {label}
      </p>
      <div className="min-w-0 text-[13px] font-normal leading-5 text-teams-text-primary">
        {value}
      </div>
    </div>
  )
}

const STAGES: SalesforceOpportunityStage[] = [
  'Prospecting',
  'Qualification',
  'Needs Analysis',
  'Proposal',
  'Negotiation',
  'Closed Won',
]

/**
 * Maps an Opportunity stage to a Fluent 2 semantic tone for use with
 * {@link statusPillClasses}. The four named stages map onto the
 * four meaningful tones (success / danger / warning / info); every
 * other stage in the pipeline (Prospecting / Qualification / Needs
 * Analysis / Proposal) falls through to `info` as a neutral
 * "in-flight, not yet decided" signal.
 */
function stageTone(stage: SalesforceOpportunityStage): StatusTone {
  if (stage === 'Closed Won') return 'success'
  if (stage === 'Closed Lost') return 'danger'
  if (stage === 'Negotiation') return 'warning'
  return 'info'
}

function useStagePillClasses(): Record<SalesforceOpportunityStage, string> {
  const pillClasses = useStatusPillClasses()
  return {
    Prospecting: pillClasses[stageTone('Prospecting')],
    Qualification: pillClasses[stageTone('Qualification')],
    'Needs Analysis': pillClasses[stageTone('Needs Analysis')],
    'Value Proposition': pillClasses[stageTone('Value Proposition')],
    Proposal: pillClasses[stageTone('Proposal')],
    Negotiation: pillClasses[stageTone('Negotiation')],
    'Closed Won': pillClasses[stageTone('Closed Won')],
    'Closed Lost': pillClasses[stageTone('Closed Lost')],
  }
}

function OpportunityGlyph() {
  return (
    <img
      src={opportunityIconUrl}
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

function CheckGlyph({ className }: { className?: string }) {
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

function StagePath({ stage }: { stage: SalesforceOpportunityStage }) {
  const stagePillClasses = useStagePillClasses()
  const idx = STAGES.indexOf(stage)
  if (idx < 0) return null
  const isLost = stage === 'Closed Lost'
  return (
    <div className="w-full" aria-label={`Sales stage: ${stage}`}>
      <p className="mb-2 flex flex-wrap items-center gap-2 text-[13px] font-semibold leading-5 text-teams-text-primary">
        <span>Stage:</span>
        <span
          className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${stagePillClasses[stage]}`}
        >
          {stage}
        </span>
      </p>
      <ol className="flex w-full items-center gap-1.5" role="list">
        {STAGES.map((s, i) => {
          const isComplete = i < idx
          const isCurrent = i === idx
          const isWon = isCurrent && stage === 'Closed Won'
          const isLostHere = isCurrent && isLost
          const showCheck = isComplete || isWon
          const segmentClass = isWon
            ? 'bg-[#15803d] text-white'
            : isLostHere
              ? 'bg-[#b91c1c] text-white'
              : isComplete
                ? 'bg-[#7c79ff] text-white'
                : isCurrent
                  ? 'bg-[#3a37a8] text-white'
                  : 'border border-[#d1d5db] bg-white text-transparent'
          return (
            <li
              key={s}
              title={s}
              aria-current={isCurrent ? 'step' : undefined}
              className={`flex h-6 min-w-0 flex-1 items-center justify-center rounded-full ${segmentClass}`}
            >
              {showCheck ? <CheckGlyph className="size-3" /> : null}
              <span className="sr-only">
                {s} {isComplete ? '(complete)' : isCurrent ? '(current)' : '(pending)'}
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Retro section — closed-won deal retro prompts                              */
/* -------------------------------------------------------------------------- */

/* -------------------------------------------------------------------------- */
/* Retro editor context                                                       */
/*                                                                            */
/* When mounted, the chat-side retro list switches from the read-only         */
/* "click to expand" cadence into the editable "expanded by default +         */
/* hover pencil + inline Confirm Updates / Cancel" cadence the Omega          */
/* close-plan flow uses to capture deal-team retro notes. The Omega channel   */
/* lifts pending + committed state up so the "Pre-fill Retro" pill (typewriter)*/
/* and the inline Confirm / Cancel buttons mutate the same shared store.      */
/* -------------------------------------------------------------------------- */
export type RetroEditorContextValue = {
  /** Item ids currently in textarea-edit mode. */
  editingIds: ReadonlySet<string>
  /** Per-item in-flight draft answers (replaces the canonical answer). */
  pendingAnswers: Readonly<Record<string, string>>
  /**
   * Per-item answers the seller has already confirmed via the inline
   * "Confirm Updates" footer. Surfaced through the context so the
   * chat-side retro card — which reads from the static closed-won
   * payload (`OMEGA_OPPORTUNITY_CLOSED_WON.retroItems`, intentionally
   * empty by default) — can fall back to the committed value when
   * neither a pending draft nor a canonical answer exists.
   */
  committedAnswers: Readonly<Record<string, string>>
  /** Toggle a single item between read-only and edit mode. */
  toggleEdit: (id: string) => void
  /** User typed (or typewriter advanced) into the textarea. */
  setPending: (id: string, value: string) => void
  /** Footer "Confirm Updates" — promote pending → committed in parent. */
  confirm: () => void
  /** Footer "Cancel" — drop every pending draft + exit edit mode. */
  cancel: () => void
  /** Convenience flag — true when at least one item carries a pending edit. */
  hasPending: boolean
  /**
   * One-shot pre-fill driver — promotes every retro prompt into
   * edit mode and typewriter-animates the canonical pre-fill copy
   * into each textarea sequentially.  Wired by `RetroPromptItem` to
   * the first click on any prompt's edit affordance OR the first
   * focus on any textarea so the seller no longer needs a discrete
   * "Pre-fill Retro" button to see the suggested copy fill in.
   * Idempotent — subsequent calls after the first run are no-ops
   * (the parent latches a `prefillRetroFired` flag), so the
   * RetroPromptItem caller can fire eagerly without worrying about
   * re-triggering mid-edit.  Optional so non-Omega editors that
   * haven't wired a pre-fill driver still satisfy the type.
   */
  prefillAll?: () => void
}

const RetroEditorContext = createContext<RetroEditorContextValue | null>(null)

/**
 * Provider wrapper used by `OmegaChannelStage` to thread the editable
 * retro store into the chat-side `RetroPromptList`. Surfaces outside
 * the chat (right-rail record card, custom Opportunity tab) skip the
 * provider so their lists stay read-only.
 */
export function RetroEditorProvider({
  value,
  children,
}: {
  value: RetroEditorContextValue
  children: ReactNode
}) {
  return (
    <RetroEditorContext.Provider value={value}>{children}</RetroEditorContext.Provider>
  )
}

/**
 * Vertical list of retro prompt buttons rendered below the Opportunity
 * card's field summary when `opportunity.retroItems` is non-empty.
 *
 * Two modes:
 *   - No `RetroEditorContext` (right-rail Retro tab, custom Opportunity
 *     tab) → read-only collapsible prompts, optional `defaultExpanded`.
 *   - With `RetroEditorContext` (chat-side retro card) → every prompt
 *     renders expanded by default, hover surfaces a pencil affordance
 *     that flips the answer into a textarea, and an inline Confirm
 *     Updates / Cancel footer appears whenever any prompt has a
 *     pending draft.
 */
export function RetroPromptList({
  items,
  defaultExpanded = false,
}: {
  items: OpportunityRetroItem[]
  /**
   * When `true`, every prompt renders expanded on initial paint.
   * Used by the right-rail panel's `Retro` tab where the user has
   * already drilled into the record and expects all answers visible.
   * Ignored in editor mode (always expanded there).
   */
  defaultExpanded?: boolean
}) {
  const editor = useContext(RetroEditorContext)
  return (
    <div className="flex flex-col gap-2">
      <p className="text-[13px] font-semibold leading-5 text-teams-text-primary">
        Retro
      </p>
      <div className="flex flex-col gap-2">
        {items.map((item) => (
          <RetroPromptItem
            key={item.id}
            item={item}
            defaultExpanded={defaultExpanded}
            editor={editor}
          />
        ))}
      </div>
      {editor && editor.hasPending ? (
        /*
          Inline Confirm Updates / Cancel footer — only rendered when
          the user (or the Pre-fill Retro typewriter) has staged at
          least one pending answer. Confirm promotes every pending
          entry to the channel-level `committedRetroAnswers` store so
          the chat card + right-rail record card + pinned Opportunity
          Retro tab all re-render with the new copy. Cancel drops the
          drafts + collapses every textarea back to its prior text.
        */
        <div className="mt-2 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              editor.cancel()
            }}
            className="inline-flex h-8 items-center rounded border border-[#d1d1d1] bg-white px-3 text-[13px] font-semibold leading-5 text-teams-text-primary transition-colors hover:bg-[#f5f5f5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              editor.confirm()
            }}
            className="inline-flex h-8 items-center rounded bg-teams-brand px-3 text-[13px] font-semibold leading-5 text-white transition-colors hover:bg-teams-brand/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
          >
            Confirm Updates
          </button>
        </div>
      ) : null}
    </div>
  )
}

function RetroPromptItem({
  item,
  defaultExpanded,
  editor,
}: {
  item: OpportunityRetroItem
  defaultExpanded: boolean
  editor: RetroEditorContextValue | null
}) {
  const isEditorMode = editor !== null
  /*
   * Read-only legacy variant — click-to-expand button. Preserves
   * existing surfaces (right-rail Retro tab, custom Opportunity tab)
   * that consume `defaultExpanded` and don't mount the editor.
   */
  if (!isEditorMode) {
    return <ReadOnlyRetroPromptItem item={item} defaultExpanded={defaultExpanded} />
  }

  /*
   * Editor variant — body always shows the answer (no collapse) and
   * a pencil-on-hover swaps it into a textarea bound to the parent's
   * pending dictionary. The current display value is the pending
   * draft (if any) → otherwise the canonical `item.answer`, which
   * `OmegaChannelStage` already projects committed edits onto.
   */
  const isEditing = editor.editingIds.has(item.id)
  const pending = editor.pendingAnswers[item.id]
  /*
   * Display precedence: pending draft (textarea text the user is
   * currently typing / Pre-fill Retro is animating) → committed
   * answer (Confirm Updates promoted) → canonical `item.answer` from
   * the closed-won payload (intentionally empty by default so the
   * card reads as a fresh retro waiting to be filled in).
   */
  const displayValue =
    pending ?? editor.committedAnswers[item.id] ?? item.answer
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)
  /*
   * Auto-resize the textarea to its content so the typewriter
   * pre-fill animation feels natural — each appended character
   * extends the visible field instead of letting the field add a
   * scrollbar. Bumps on every value change (including programmatic
   * pre-fills) so the height tracks live.
   */
  useEffect(() => {
    const el = textareaRef.current
    if (!el || !isEditing) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [displayValue, isEditing])

  /*
   * Pre-fill driver — fires the parent's one-shot prefill (typewrites
   * the suggested copy into every retro textarea sequentially) the
   * first time the seller engages this prompt.  Replaces the
   * standalone "Pre-fill Retro" pill that used to anchor the retro
   * card.  Wired below to:
   *   - the empty-answer placeholder click (entering edit mode)
   *   - the pencil/dismiss toggle click
   *   - the textarea focus event (covers click-into-field directly)
   * `editor.prefillAll` itself is idempotent (parent latches a fired
   * flag), so eager invocation is safe.  Optional chaining keeps
   * this a no-op for editors that don't ship a prefill driver.
   */
  const fireOneShotPrefill = () => {
    editor.prefillAll?.()
  }

  return (
    <div className="group/retroitem block w-full rounded-md border border-teams-border-subtle bg-white px-3 py-2 text-left text-[13px] leading-[18px] text-teams-text-primary focus-within:border-teams-brand/70">
      <div className="flex items-start gap-2">
        <span className="block flex-1 font-semibold text-teams-text-primary">
          {item.prompt}
        </span>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            editor.toggleEdit(item.id)
            if (!isEditing) {
              fireOneShotPrefill()
            }
          }}
          aria-label={isEditing ? `Stop editing ${item.prompt}` : `Edit ${item.prompt}`}
          aria-pressed={isEditing}
          className={`inline-flex size-6 shrink-0 items-center justify-center rounded transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand hover:bg-black/[0.06] ${
            isEditing
              ? 'opacity-100 text-teams-brand'
              : 'opacity-0 text-teams-text-secondary group-hover/retroitem:opacity-100 focus-visible:opacity-100'
          }`}
        >
          {isEditing ? (
            <Dismiss16Regular className="size-3.5" aria-hidden />
          ) : (
            <Edit16Regular className="size-3.5" aria-hidden />
          )}
        </button>
      </div>
      {isEditing ? (
        <textarea
          ref={textareaRef}
          value={displayValue}
          onChange={(e) => editor.setPending(item.id, e.target.value)}
          onClick={(e) => e.stopPropagation()}
          onFocus={fireOneShotPrefill}
          rows={2}
          placeholder="Type your reflection"
          className="mt-1 block w-full resize-none rounded border border-teams-brand/50 bg-white px-2 py-1.5 text-[13px] leading-[18px] text-teams-text-primary outline-none placeholder:italic placeholder:text-teams-text-secondary focus:border-teams-brand"
          aria-label={`Edit answer for ${item.prompt}`}
        />
      ) : displayValue ? (
        <span className="mt-1 block font-normal text-teams-text-primary">
          {displayValue}
        </span>
      ) : (
        /*
          Empty-answer placeholder — closed-won retro lands with no
          canonical copy so the chat-side card reads as "fresh
          reflection waiting to be filled in". Clicking the muted
          placeholder copy enters edit mode AND auto-fires the
          shared pre-fill driver (`editor.prefillAll`) so the
          seller no longer needs a discrete "Pre-fill Retro" pill —
          their first interaction with any prompt typewrites the
          suggested copy across every field sequentially.
        */
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            editor.toggleEdit(item.id)
            fireOneShotPrefill()
          }}
          className="mt-1 block w-full text-left italic font-normal text-teams-text-secondary hover:text-teams-text-primary"
          aria-label={`Start reflection for ${item.prompt}`}
        >
          Type your reflection
        </button>
      )}
    </div>
  )
}

/**
 * Read-only variant of the retro prompt item used by surfaces that
 * don't mount a `RetroEditorContext` (right-rail Retro tab, custom
 * Opportunity tab). Preserves the original click-to-expand behavior.
 */
function ReadOnlyRetroPromptItem({
  item,
  defaultExpanded,
}: {
  item: OpportunityRetroItem
  defaultExpanded: boolean
}) {
  const [open, setOpen] = useState(defaultExpanded)
  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation()
        setOpen((v) => !v)
      }}
      aria-expanded={open}
      className="block w-full rounded-md border border-teams-border-subtle bg-white px-3 py-2 text-left text-[13px] leading-[18px] text-teams-text-primary transition-colors hover:bg-teams-brand-tint focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
    >
      <span className="block font-semibold text-teams-text-primary">
        {item.prompt}
      </span>
      {open ? (
        item.answer ? (
          <span className="mt-1 block font-normal text-teams-text-primary">
            {item.answer}
          </span>
        ) : (
          /*
            Read-only surfaces (right-rail Retro tab, custom Opportunity
            Retro tab) inherit the closed-won card's empty-by-default
            state. Until the seller confirms a retro answer in the chat
            card editor, these surfaces show a muted placeholder so the
            section doesn't look broken or under-populated.
          */
          <span className="mt-1 block italic font-normal text-teams-text-secondary">
            No retro note yet.
          </span>
        )
      ) : null}
    </button>
  )
}

/* -------------------------------------------------------------------------- */
/* Adaptive (current-explore) variant                                          */
/* -------------------------------------------------------------------------- */

/**
 * Stage chip for the adaptive Opportunity header. Uses the same
 * tone palette as the underlying Griffel status-pill hook so a
 * "Closed Won" still reads as green and "Closed Lost" as red.
 */
function StageHeaderPill({ stage }: { stage: SalesforceOpportunityStage }) {
  const stagePillClasses = useStagePillClasses()
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded px-1.5 py-0.5 text-[12px] font-semibold leading-4 ${stagePillClasses[stage]}`}
    >
      {stage}
    </span>
  )
}

/**
 * Shared stage-picker dropdown UI used by every editable stage
 * surface on the unfurled Opportunity card.  Renders an absolute-
 * positioned listbox of every {@link OPPORTUNITY_STAGE_OPTIONS}
 * entry under the trigger, with outside-click + Escape dismiss
 * and brand-purple highlight for the current selection.  Open
 * state + dismiss are owned by the caller (so the trigger button
 * stays in the parent's render tree) — this component just paints
 * the menu chrome.
 */
function StagePickerMenu({
  stage,
  onPick,
  onDismiss,
  className,
}: {
  stage: SalesforceOpportunityStage
  onPick: (next: SalesforceOpportunityStage) => void
  onDismiss: () => void
  /**
   * Override for the menu container's positioning classes — the
   * default anchors flush-left under the trigger (`left-0`) but
   * callers that anchor to the right edge of the chip strip pass
   * `right-0` instead so the menu hugs the dropdown trigger.
   */
  className?: string
}) {
  return (
    <ul
      role="listbox"
      aria-label="Stage"
      className={`absolute top-[calc(100%+4px)] z-40 min-w-[160px] overflow-hidden rounded-md border border-[#d6d6d6] bg-white py-1 shadow-[0_8px_24px_rgb(0_0_0/0.18)] ${
        className ?? 'left-0'
      }`}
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
              <span className="min-w-0 flex-1 truncate">{s}</span>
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
 * Outside-click + Escape dismissal helper for the
 * {@link StagePickerMenu}.  Encapsulates the listener wiring so
 * every menu trigger doesn't have to re-implement the same
 * pointerdown / keydown plumbing.  Pass the menu container's
 * ref + an `open` flag + dismiss callback.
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
 * Small chevron-only "Edit Stage" trigger surfaced at the
 * right edge of the inline stage ribbon (`StageRibbonInline`).
 * Replaces the editable header badge that used to live at the
 * top-right of the card header — the ribbon now owns the
 * editing affordance so the header chrome stays minimal and
 * the lifecycle progress + edit-stage UI live as a single
 * coherent block.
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
        aria-label={`Edit Stage (current: ${stage})`}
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
        <StagePickerMenu
          stage={stage}
          onPick={onPick}
          onDismiss={() => setOpen(false)}
          className="right-0"
        />
      ) : null}
    </span>
  )
}

/**
 * Stage ribbon rendered at the top of the inline-editable
 * adaptive Opportunity card's body (every variant except
 * `productdesign + mvp`).  Owns the full stage editing
 * vocabulary for the card:
 *
 *   - Eyebrow: small grey "Stage" label that matches the
 *     `StackedFactSet` field-label rhythm so the ribbon reads
 *     as a regular labelled field in the body grid.
 *   - Chip strip: six pill-shaped segments mirroring the
 *     right-rail `StageRibbon` cadence.  The **current** stage
 *     pill is intentionally wider — it renders its label text
 *     (e.g. "Negotiation") inline as a badge so the seller can
 *     read the current stage without parsing the chevron
 *     palette.  Every other pill (completed / pending) shrinks
 *     to a flex-1 equal-width segment that fills the remaining
 *     space.  Pending stages stay border-only with no fill.
 *   - Edit trigger: a small chevron button anchored at the
 *     right edge of the chip strip.  Clicking surfaces the
 *     shared {@link StagePickerMenu} so the seller can change
 *     the stage without hunting for the now-removed editable
 *     header badge.
 *
 * Hidden for stages off the canonical six-step path
 * (Value Proposition / Closed Lost) so the card doesn't surface
 * a misleading "no progress" rail.
 */
function StageRibbonInline({
  stage,
  onPick,
}: {
  stage: SalesforceOpportunityStage
  /**
   * Optional commit hook — when provided, the ribbon paints a
   * chevron trigger at the right edge that opens the
   * {@link StagePickerMenu}.  When omitted, the ribbon renders
   * read-only (no trigger) — used by surfaces that drive stage
   * edits from a sibling control.
   */
  onPick?: (next: SalesforceOpportunityStage) => void
}) {
  const idx = STAGES.indexOf(stage)
  if (idx < 0) return null
  return (
    <div className="flex min-w-0 flex-col gap-2" aria-label={`Sales stage: ${stage}`}>
      <p className="text-[13px] font-semibold leading-4 text-teams-text-primary">
        Stage
      </p>
      <div className="flex w-full items-center gap-1.5">
        <ol className="flex min-w-0 flex-1 items-center gap-1.5" role="list">
          {STAGES.map((s, i) => {
            const isComplete = i < idx
            const isCurrent = i === idx
            const isWon = isCurrent && stage === 'Closed Won'
            const showCheck = isComplete && !isCurrent
            const segmentClass = isWon
              ? 'bg-[#15803d] text-white'
              : isComplete
                ? 'bg-[#7c79ff] text-white'
                : isCurrent
                  ? 'bg-[#3a37a8] text-white'
                  : 'border border-[#d1d5db] bg-white text-transparent'
            /*
             * Hover affordance for non-active chips — restores the
             * brightness lift the design review removed when the
             * chips first migrated into the chat-side card.  Active
             * chips don't get a hover state because they read as
             * the current selection (no action implied), but
             * completed + pending chips invite the seller's eye so
             * the lift telegraphs that the strip is interactive
             * (even though the actual edit affordance lives on the
             * trailing chevron trigger).
             *
             *   - Completed (purple fill)  → `hover:brightness-95`
             *   - Pending   (white outline) → `hover:bg-[#f4f3fb]`
             *     (matches the brand-tint hover used elsewhere)
             */
            const hoverClass = isCurrent
              ? ''
              : isComplete
                ? 'hover:brightness-95'
                : 'hover:bg-[#f4f3fb]'
            /*
             * Current stage takes auto-width (sized to its
             * label) and drops the `min-w-0 flex-1` treatment
             * so the label text never truncates.  Every other
             * chip stays `flex-1` so the leftover horizontal
             * space splits evenly across the completed +
             * pending segments.
             */
            const sizingClass = isCurrent
              ? 'flex-none px-2.5'
              : 'min-w-0 flex-1'
            return (
              <li
                key={s}
                aria-current={isCurrent ? 'step' : undefined}
                className={`group/stage relative flex h-6 items-center justify-center rounded-full transition-[filter,background-color] ${sizingClass} ${segmentClass} ${hoverClass}`}
              >
                {isCurrent ? (
                  /*
                   * Active-stage badge — surfaces the stage
                   * name inline so the seller doesn't need to
                   * hover for the tooltip / read the
                   * `aria-label` to confirm where the deal is.
                   * Forecast palettes (Negotiation = purple,
                   * Closed Won = green) carry through from
                   * the segment fill so the badge still reads
                   * as a status pill.
                   */
                  <span className="whitespace-nowrap text-[11px] font-semibold leading-4">
                    {s}
                  </span>
                ) : showCheck ? (
                  <CheckGlyph className="size-3" />
                ) : null}
                <span className="sr-only">
                  {s} {isComplete ? '(complete)' : isCurrent ? '(current)' : '(pending)'}
                </span>
                {/*
                  CSS-only hover label — surfaces the stage name in
                  a dark floating chip above the segment when the
                  seller hovers a non-active chip.  Replaces the
                  native `title` attribute (slow, OS-styled) and
                  avoids the Fluent `Tooltip` wrapper that was
                  swallowing the chip's `w-full` sizing inside
                  narrow chrome.  `pointer-events-none` keeps the
                  label out of hit-testing so the chip itself stays
                  the hover target; suppressed on the active chip
                  (`isCurrent`) because the badge already shows the
                  name inline.
                */}
                {!isCurrent ? (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded bg-[#252423] px-2 py-1 text-[11px] font-medium leading-4 text-white opacity-0 shadow-[0_4px_12px_rgb(0_0_0/0.18)] transition-opacity duration-100 after:absolute after:left-1/2 after:top-full after:-translate-x-1/2 after:border-x-[5px] after:border-t-[5px] after:border-x-transparent after:border-t-[#252423] after:content-[''] group-hover/stage:opacity-100"
                  >
                    {s}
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

function AdaptiveOpportunityCard({
  opportunity,
  embedded,
  onOpenDetail,
  inlineExpand,
  forceExpanded,
  /*
   * Stacked label-over-value FactSet is now the canonical
   * rendering for adaptive Opportunity unfurls across every
   * variant — the Jun 22 design review settled on the stacked
   * layout for all unfurled record cards (Lead / Opportunity /
   * Account / Contact) so the field name reads as a small grey
   * eyebrow above each bold value instead of competing for a
   * fixed-width left gutter with the rest of the row.
   *
   * Default flipped from `false` (the prior compact MiniFactSet)
   * to `true` so every caller picks up the stacked rendering
   * without having to plumb the prop through.  Callers that
   * still want the compact two-column FactSet can pass
   * `stackedFields={false}` explicitly to opt out — none do
   * today, but the override hatch stays open.
   */
  stackedFields = true,
  attributionUpdatedAt,
  disableAccountLink,
  mvpChrome,
  forceHeaderMoreMenu,
  onOpenAccount,
  inlineEditable,
  onLiveEdit,
  pendingFooter,
  suppressSeeAll,
  headerStatusPill,
}: {
  opportunity: SalesforceOpportunityCard
  embedded?: boolean
  onOpenDetail?: () => void
  inlineExpand?: boolean
  forceExpanded?: boolean
  stackedFields?: boolean
  attributionUpdatedAt?: string
  disableAccountLink?: boolean
  mvpChrome?: boolean
  forceHeaderMoreMenu?: boolean
  onOpenAccount?: () => void
  inlineEditable?: boolean
  onLiveEdit?: (patch: Record<string, string>) => void
  pendingFooter?: ReactNode
  suppressSeeAll?: boolean
  headerStatusPill?: ReactNode
}) {
  const typography = useTeamsTypography()
  const [expanded, setExpanded] = useState(false)
  const isExpanded = forceExpanded || expanded
  const showInlineFooter = inlineExpand && !forceExpanded
  const showExpandedBody = (inlineExpand || forceExpanded) && isExpanded
  const padX = embedded ? 'px-4' : 'px-6'
  /*
   * Closed-won "deal retro" variant — when the Opportunity carries
   * `retroItems`, switch the subtitle + footer record-type vocabulary
   * to "Opportunity • Retro" so the card self-identifies as the
   * retro surface (paired with the inline Retro prompt list below).
   */
  const isRetro = Boolean(opportunity.retroItems && opportunity.retroItems.length > 0)
  const recordTypeLabel = isRetro ? 'Opportunity • Retro' : 'Opportunity'
  const padYHeader = embedded ? 'py-3' : 'py-4'
  const padYBody = embedded
    ? showInlineFooter ? 'pt-3 pb-3' : 'pt-3 pb-6'
    : showInlineFooter ? 'pt-4 pb-4' : 'pt-4 pb-6'
  /*
   * Inline-editable cards are NEVER clickable — the whole-card
   * click target would race the per-field editors and steal focus
   * mid-edit.  The host that opts in to inline editing should
   * also drop `onOpenDetail` for consistency (the side panel
   * isn't reachable from this surface anymore), but force the
   * gate here so a stale `onOpenDetail` doesn't sneak through.
   */
  const isClickable = inlineEditable
    ? false
    : forceExpanded
      ? false
      : inlineExpand
        ? true
        : Boolean(onOpenDetail)
  /*
   * Inline-editable mode — per-field `usePanelEdits` map mirrors
   * the side panel's editing state machine.  `onLiveEdit` is the
   * host's firehose so a sibling surface (e.g. the side panel
   * data when the user re-opens it from elsewhere) can stay in
   * sync without waiting for the panel's "Confirm changes"
   * handshake.  No-ops on read-only cards (no hook subscription
   * runs when `inlineEditable` is false because the hook still
   * runs but produces no value flow — kept un-gated so React's
   * hook order stays stable across re-renders).
   */
  const edits = usePanelEdits()
  useEffect(() => {
    if (!inlineEditable) return
    if (!onLiveEdit) return
    if (!edits.hasPendingEdits) return
    onLiveEdit(edits.pendingEdits)
  }, [inlineEditable, onLiveEdit, edits.pendingEdits, edits.hasPendingEdits])

  /*
   * "See all (N) fields" modal — surfaced as a footer button on
   * the inline-editable card.  Click opens a centered, portal-
   * mounted overlay rendering the full side-panel
   * (`SalesforceOpportunityDetailPanel`) so the seller can drill
   * into every Salesforce field, Related lists, Opportunity
   * team, Close plan, etc. — without leaving the chat / activity
   * surface.  Lives behind `inlineEditable` because the cards
   * that route to the side panel on click already give the
   * seller that drill-in (no need for a duplicate affordance).
   */
  const [seeAllModalOpen, setSeeAllModalOpen] = useState(false)
  /*
   * Project live-edit overrides onto the opportunity before
   * handing it to the modal so the side-panel reads the same
   * effective record the inline card surfaces.  When no edits
   * are pending we return the base record verbatim to avoid an
   * unnecessary patch.
   */
  const opportunityForModal = edits.hasPendingEdits
    ? applyOpportunityPatch(opportunity, edits.pendingEdits)
    : opportunity

  /*
   * Log a Task wiring — mirror the side panel: clicking the
   * `new-task` Quick Action opens the same `SalesforceLogTaskModal`
   * the panel mounts, and Saving routes through the shared
   * `addOpportunityTask` store keyed by `opportunity.id` so the
   * docked panel / See more modal / inline-editable card all
   * surface the same activity list.  Toast uses the same dark
   * "Send Quote / Saved" tone so the confirmation reads as the
   * Salesforce convention regardless of where Save fired from.
   */
  const [logTaskOpen, setLogTaskOpen] = useState(false)
  const [logTaskToast, setLogTaskToast] = useState<SaveToastState | null>(null)
  const quickActions = OPPORTUNITY_QUICK_ACTIONS.map((action) =>
    action.id === 'new-task'
      ? { ...action, onClick: () => setLogTaskOpen(true) }
      : action,
  )
  const handleLogTaskSave = (payload: LogTaskSavePayload) => {
    addOpportunityTask(opportunity.id, buildLoggedTaskItem(payload))
    setLogTaskToast({
      id: Date.now(),
      title: 'New Task Saved',
    })
  }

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

  /*
   * Account cell renders as a hyperlink to the Salesforce Account
   * record by default — except when the parent passes
   * `disableAccountLink` (MVP "Agentforce Chat • <surface>" flows),
   * in which case we render plain text so the card doesn't
   * advertise a click-through the MVP demo isn't ready to
   * resolve.  Falls through to plain text too when there's no
   * `accountUrl` set on the payload, regardless of the flag.
   *
   * When the parent supplies `onOpenAccount`, the link routes the
   * click into the right-rail `SalesforceAccountDetailPanel` for
   * the linked Account instead of navigating to Salesforce in a
   * new tab — keeps the GA Omega-channel narrative inside Teams.
   * `href` is still set so the link copies / announces correctly,
   * but the default `<a>` navigation is preventDefault'd and the
   * click is stopPropagation'd so the surrounding card's
   * click-to-open-Opportunity handler doesn't fire.
   */
  const accountNode: ReactNode =
    opportunity.account && opportunity.accountUrl && !disableAccountLink ? (
      onOpenAccount ? (
        <a
          href={opportunity.accountUrl}
          onClick={(event) => {
            event.preventDefault()
            event.stopPropagation()
            onOpenAccount()
          }}
          className="block max-w-full truncate text-teams-brand underline decoration-teams-brand underline-offset-2 hover:opacity-90"
        >
          {opportunity.account}
        </a>
      ) : (
        <a
          href={opportunity.accountUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(event) => event.stopPropagation()}
          className="block max-w-full truncate text-teams-brand underline decoration-teams-brand underline-offset-2 hover:opacity-90"
        >
          {opportunity.account}
        </a>
      )
    ) : (
      opportunity.account
    )

  /*
   * Opportunity Owner renders as:
   *
   *   - Brand-color underlined hyperlink (mvpChrome on) — same
   *     treatment the MVP `AgentforceOpportunitiesListCard` Name
   *     column uses for clickable record references, so the
   *     owner field reads as a click-through affordance
   *     consistent with the rest of the MVP Agentforce-chat
   *     cards.  Clicks are preventDefault'd (demo cards) but
   *     the `href` is still set so the link looks / copies /
   *     announces correctly.
   *   - Default — the brand-tinted initials + name chip used in
   *     the adaptive Lead card ({@link OwnerInlinePill}) so the
   *     person field reads consistently across the GA record
   *     cards.
   *
   * Plain text is preserved only when there's no owner value —
   * the cell is then dropped by `StackedFactSet`'s empty-filter.
   */
  const ownerNode: ReactNode = opportunity.owner
    ? mvpChrome
      ? (
        <a
          href={opportunity.url ?? '#'}
          onClick={(event) => {
            event.preventDefault()
            event.stopPropagation()
          }}
          className="block max-w-full truncate text-teams-brand underline decoration-teams-brand underline-offset-2 hover:opacity-90"
        >
          {opportunity.owner}
        </a>
      )
      : <OwnerInlinePill name={opportunity.owner} />
    : undefined

  return (
    <article
      className={`group/oppcard w-full overflow-hidden rounded-md border bg-white text-teams-text-primary transition-shadow ${
        embedded
          ? 'border-[#c8cadf] shadow-[0_1px_2px_rgb(0_0_0/0.06)]'
          : 'max-w-[600px] border-[#d1d1d1] shadow-[0_0_1px_rgb(0_0_0/0.12),0_8px_16px_rgb(0_0_0/0.14)]'
      } ${
        isClickable
          ? 'cursor-pointer hover:border-teams-brand/60 hover:shadow-[0_0_0_1px_rgb(91,95,199,0.35),0_4px_12px_rgb(0_0_0/0.08)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand'
          : ''
      }`}
      data-name="Adaptive card / Salesforce Opportunity unfurl (adaptive)"
      data-node-id="59368:171136"
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onClick={isClickable ? handleCardClick : undefined}
      onKeyDown={isClickable ? handleCardKeyDown : undefined}
      aria-label={isClickable ? `Open Opportunity details for ${opportunity.name}` : undefined}
    >
      <header className={`flex items-center gap-3 ${padX} ${padYHeader}`}>
        <RecordGlyphAvatar src={opportunityIconUrl} size={embedded ? 36 : 40} />
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-2">
            <h3 className={`truncate text-teams-text-primary ${typography.cardTitle}`}>
              {opportunity.name}
            </h3>
            {/*
              Stage emphasis pill — hidden on the MVP chrome
              variant per the team's reference card.  Also
              suppressed on the retro / closed-won card variant
              (`retroItems` present): the closed-won surface
              already telegraphs the lifecycle transition via
              the appended Retro prompt list, so the redundant
              "Closed Won" header pill just adds noise above
              the now-compact two-row field grid.  GA in-flight
              Opportunity cards keep the at-a-glance pill for
              the deal-progress signal.
            */}
            {/*
              Stage header pill — hidden when the card is in
              inline-editable mode because the body's
              `StageRibbonInline` now owns the editing affordance
              (active-stage label badge + ribbon chevron
              dropdown trigger), so a duplicate header chip
              would just compete with the ribbon's badge for
              the seller's eye.  Read-only / GA cards still
              render the static header pill for the at-a-glance
              stage signal in chat.
            */}
            {opportunity.stage &&
            !mvpChrome &&
            !inlineEditable &&
            !(opportunity.retroItems && opportunity.retroItems.length > 0) ? (
              <StageHeaderPill stage={opportunity.stage} />
            ) : null}
          </div>
          <p className={`truncate text-teams-text-secondary ${typography.recordType}`}>{recordTypeLabel}</p>
        </div>
        {/*
          `HeaderMoreMenu` (Copy link / Share / Clone / Open in
          Salesforce kebab) — hidden on the MVP chrome variant.
          The new footer's "Open in Salesforce ↗" link is the
          deck-approved escape hatch for the MVP cards; the kebab
          surfaces other actions the MVP demo isn't ready to
          resolve, so dropping it keeps the card chrome focused
          on the post-write affordance.  GA cards keep the kebab.
        */}
        {(!mvpChrome || forceHeaderMoreMenu) ? (
          <HeaderMoreMenu
            name={opportunity.name}
            url={opportunity.url}
            cloneSource={{
              recordTypeLabel: 'Opportunity',
              iconUrl: opportunityIconUrl,
              summary: [
                { label: 'Account', value: opportunity.account ?? '—' },
                { label: 'Stage', value: opportunity.stage ?? '—' },
                { label: 'Amount', value: opportunity.amount ?? '—' },
                { label: 'Close date', value: opportunity.closeDate ?? '—' },
                { label: 'Owner', value: opportunity.owner ?? '—' },
              ],
            }}
          />
        ) : null}
      </header>

      <RecordCardDivider embedded={embedded} inset={Boolean(mvpChrome)} />

      {opportunity.retroItems && opportunity.retroItems.length > 0 ? (
        /*
         * Retro mode — closed-won Opportunity card.  Matches the
         * standard `AdaptiveOpportunityCard` adaptive grid (same
         * 2-column layout, same field cadence) but truncated to
         * the first two visual rows so the bubble stays
         * scannable beside the appended Retro prompt list.
         *
         *   Row 1:  Opportunity Owner   |   Stage
         *   Row 2:  Account             |   Forecast Category
         *
         * Amount / Close Date / Type / Next Step are
         * intentionally dropped from the compact summary — the
         * detail panel's Retro tab still carries the long-tail
         * Salesforce fields (Probability, etc.) for the full
         * record view.
         */
        <div className={`flex flex-col gap-4 ${padX} ${padYBody}`}>
          <div className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
            {stackedFields ? (
              <>
                <StackedFactSet
                  items={[
                    { label: 'Opportunity Owner', value: ownerNode },
                    { label: 'Account', value: accountNode },
                  ]}
                />
                <StackedFactSet
                  items={[
                    { label: 'Stage', value: opportunity.stage },
                    { label: 'Forecast Category', value: opportunity.forecastCategory },
                  ]}
                />
              </>
            ) : (
              <>
                <MiniFactSet
                  labelWidth={120}
                  items={[
                    { label: 'Opportunity Owner', value: ownerNode },
                    { label: 'Account', value: accountNode },
                  ]}
                />
                <MiniFactSet
                  labelWidth={132}
                  items={[
                    { label: 'Stage', value: opportunity.stage },
                    { label: 'Forecast Category', value: opportunity.forecastCategory },
                  ]}
                />
              </>
            )}
          </div>
          <RetroPromptList items={opportunity.retroItems} />
        </div>
      ) : inlineEditable ? (
        // Inline-editable variant — every numeric / select / date
        // field on the adaptive Opportunity card is wrapped in a
        // `<FieldRow stacked edit>` so hosts that opted out of the
        // side-panel click-through (Activity / Chat / Copilot) can
        // still let the seller edit values directly on the card.
        // Owner + Account stay read-only (they're linked records
        // that route to other panels rather than carrying scalar
        // values).  Empty cells are dropped to keep the grid
        // compact, matching the legacy `StackedFactSet` empty-filter.
        //
        // Jun 22 redesign: body is wrapped in a grey
        // `bg-teams-surface` container that mirrors the right-rail
        // side panel's scroll body, and the field grid + stage
        // ribbon now live inside a *nested* white bordered article
        // (the chat-side twin of the panel's `RecordDetailsCard`)
        // so the inline-editable card reads as the same "Record
        // details" surface the side panel paints — just embedded
        // in chat instead of a docked aside.  The "See all (12)
        // fields" footer link moves inside this inner article (as
        // its `cardFooter`), again mirroring the side panel; the
        // Quick Actions footer stays outside the grey body as the
        // card's bottom band.
        <div className={`bg-teams-surface ${padX} py-4`}>
          <section className="space-y-2">
            {/*
              "Record details" eyebrow lives ABOVE the inner
              article in the grey container — same as the side
              panel — so the section title isn't trapped inside
              the white card.

              When the host passes a `headerStatusPill` (e.g. the
              Agentforce pending-Opportunity bubble's
              "Saved · {time}" indicator), it lands right-aligned
              on the same row as the eyebrow — mirrors the
              email-draft card's "Email Draft / Sent · {time}"
              header layout so the two write-confirmation
              surfaces telegraph the same beat.
            */}
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[13px] font-semibold leading-4 text-teams-text-primary">
                Record details
              </h3>
              {headerStatusPill ?? null}
            </div>
            <article
              className="overflow-hidden rounded-md border border-[#c8cadf] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.06)]"
              data-name="RecordDetailsCard / record card (adaptive, inline-editable unfurl)"
            >
              <div className="flex flex-col gap-4 px-4 pt-3 pb-4">
                {opportunity.stage ? (
                  <StageRibbonInline
                    stage={
                      (edits.get('stage', opportunity.stage) as SalesforceOpportunityStage) ||
                      opportunity.stage
                    }
                    onPick={(next) => edits.edit('stage', opportunity.stage).onCommit(next)}
                  />
                ) : null}
                <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
                  <div className="flex min-w-0 flex-col gap-4">
                    {ownerNode ? (
                      <ReadOnlyStackedField label="Opportunity Owner" value={ownerNode} />
                    ) : null}
                    {accountNode ? (
                      <ReadOnlyStackedField label="Account" value={accountNode} />
                    ) : null}
                    <FieldRow
                      label="Amount"
                      stacked
                      edit={edits.edit('amount', opportunity.amount)}
                    >
                      {edits.get('amount', opportunity.amount) || undefined}
                    </FieldRow>
                    <FieldRow
                      label="Close Date"
                      stacked
                      edit={edits.edit('closeDate', opportunity.closeDate, { kind: 'date' })}
                    >
                      {edits.get('closeDate', opportunity.closeDate) || undefined}
                    </FieldRow>
                  </div>
                  <div className="flex min-w-0 flex-col gap-4">
                    <FieldRow
                      label="Forecast Category"
                      stacked
                      edit={edits.edit('forecastCategory', opportunity.forecastCategory, {
                        kind: 'select',
                        choices: OPPORTUNITY_FORECAST_CATEGORY_OPTIONS,
                      })}
                    >
                      {edits.get('forecastCategory', opportunity.forecastCategory) || undefined}
                    </FieldRow>
                    <FieldRow
                      label="Type"
                      stacked
                      edit={edits.edit('type', opportunity.type, {
                        kind: 'select',
                        choices: OPPORTUNITY_TYPE_OPTIONS,
                      })}
                    >
                      {edits.get('type', opportunity.type) || undefined}
                    </FieldRow>
                    <FieldRow
                      label="Next Step"
                      stacked
                      edit={edits.edit('nextStep', opportunity.nextStep)}
                    >
                      {edits.get('nextStep', opportunity.nextStep) || undefined}
                    </FieldRow>
                  </div>
                </div>
              </div>
              {suppressSeeAll ? null : (
                <>
                  <div className="border-t border-teams-border-subtle" />
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation()
                      setSeeAllModalOpen(true)
                    }}
                    className="w-full px-4 py-2.5 text-center text-[13px] font-medium leading-5 text-teams-brand transition-colors hover:bg-teams-brand-tint/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-1px] focus-visible:outline-teams-brand"
                  >
                    See more
                  </button>
                </>
              )}
            </article>
          </section>
        </div>
      ) : (
        <div className={`grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 ${padX} ${padYBody}`}>
          {stackedFields ? (
            <>
              {/*
               * Inline-body field cap: only 8 fields surface here so the
               * adaptive card stays glanceable in chat. The remaining
               * Salesforce fields (Source, etc.) live in the right-rail
               * detail panel / inline expand body.
               */}
              <StackedFactSet
                items={[
                  { label: 'Opportunity Owner', value: ownerNode },
                  { label: 'Account', value: accountNode },
                  { label: 'Amount', value: opportunity.amount },
                  { label: 'Close Date', value: opportunity.closeDate },
                ]}
              />
              <StackedFactSet
                items={[
                  /*
                   * Stage replaces Probability as the leading
                   * right-column field on the adaptive
                   * Opportunity card — surfaces the stage value
                   * (e.g. "Needs Analysis") in the body grid
                   * now that the header `StageHeaderPill` is
                   * hidden on the MVP chrome variant, and keeps
                   * the adaptive card parity with the GA
                   * variant.  Probability still lives in the
                   * detail panel for the long-tail view.
                   */
                  { label: 'Stage', value: opportunity.stage },
                  { label: 'Forecast Category', value: opportunity.forecastCategory },
                  { label: 'Type', value: opportunity.type },
                  { label: 'Next Step', value: opportunity.nextStep },
                ]}
              />
            </>
          ) : (
            <>
              <MiniFactSet
                labelWidth={120}
                items={[
                  { label: 'Opportunity Owner', value: ownerNode },
                  { label: 'Account', value: accountNode },
                  { label: 'Amount', value: opportunity.amount },
                  { label: 'Close Date', value: opportunity.closeDate },
                ]}
              />
              <MiniFactSet
                labelWidth={132}
                items={[
                  { label: 'Stage', value: opportunity.stage },
                  { label: 'Forecast Category', value: opportunity.forecastCategory },
                  { label: 'Type', value: opportunity.type },
                  { label: 'Next Step', value: opportunity.nextStep },
                ]}
              />
            </>
          )}
        </div>
      )}

      {showExpandedBody ? (
        <>
          <RecordCardDivider embedded={embedded} inset={Boolean(mvpChrome)} />
          <div className="py-2 pb-4">
            <SalesforceOpportunityDetailBody opportunity={opportunity} />
          </div>
        </>
      ) : null}

      {/*
        Inline-editable Quick Actions footer (Jun 22 design call) —
        every variant except `productdesign + mvp` (the
        `inlineEditable` gate is the same scope) gets a centered
        "Quick Actions" dropdown at the bottom of the unfurled
        card.  The "See all (N) fields" toggle that used to sit
        above this footer moved inside the inner "Record details"
        article so the See-all link reads as part of the nested
        card (mirroring the side panel's `RecordDetailsCard`
        footer pattern), leaving this row dedicated solely to the
        Quick Actions affordance.
        When the host passes `pendingFooter`, render that instead —
        Quick Actions is suppressed for the duration of the
        write-confirmation beat (see the Agentforce pending-
        Opportunity bubble's Cancel / Save and Saving… strips).
      */}
      {inlineEditable ? (
        pendingFooter !== undefined ? (
          pendingFooter
        ) : (
          <div className="border-t border-teams-border-subtle bg-white px-4 py-3">
            <QuickActionsFooter actions={quickActions} />
          </div>
        )
      ) : null}

      {seeAllModalOpen && !suppressSeeAll ? (
        <SeeAllModal
          opportunity={opportunityForModal}
          onClose={() => setSeeAllModalOpen(false)}
        />
      ) : null}

      {inlineEditable ? (
        <>
          <SalesforceLogTaskModal
            opportunity={opportunity}
            open={logTaskOpen}
            onClose={() => setLogTaskOpen(false)}
            onSave={handleLogTaskSave}
          />
          <SaveToast
            toast={logTaskToast}
            onDismiss={() => setLogTaskToast(null)}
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
      ) : null}

      {showInlineFooter ? (
        <>
          <RecordCardDivider embedded={embedded} inset={Boolean(mvpChrome)} />
          <RecordCardInlineExpandFooter
            open={expanded}
            onToggle={() => setExpanded((v) => !v)}
            recordTypeLabel="Opportunity"
            embedded={embedded}
          />
        </>
      ) : null}

      {attributionUpdatedAt ? (
        <>
          {/*
            Footer divider stays full-bleed even on the MVP
            chrome variant — the footer's gray `#fafafa` panel
            reads as a discrete band, so the rule above it
            needs to run edge-to-edge to clearly delineate the
            "data band" from the body grid.  Header divider
            still respects `mvpChrome` (inset there matches
            the Acme Corp reference card gutter alignment).
          */}
          <RecordCardDivider embedded={embedded} inset={false} />
          <RecordCardSalesforceFooter
            recordTypeLabel={recordTypeLabel}
            recordName={opportunity.name}
            updatedAt={attributionUpdatedAt}
            embedded={embedded}
            variant={mvpChrome ? 'open-in-salesforce' : 'last-refresh'}
            recordUrl={opportunity.url}
          />
        </>
      ) : null}
    </article>
  )
}

/* -------------------------------------------------------------------------- */
/* Legacy stacked / factset variant                                            */
/* -------------------------------------------------------------------------- */

function LegacyOpportunityCard({
  opportunity,
  embedded,
  layout,
}: {
  opportunity: SalesforceOpportunityCard
  embedded?: boolean
  layout: 'stacked' | 'factset'
}) {
  const [open, setOpen] = useState(false)
  const padX = embedded ? 'px-3' : 'px-4 sm:px-6'
  const isWon = opportunity.stage === 'Closed Won'

  return (
    <article
      className={`w-full overflow-hidden rounded-md border bg-white text-teams-text-primary ${
        embedded
          ? 'border-[#c8cadf] shadow-[0_1px_2px_rgb(0_0_0/0.06)]'
          : 'max-w-[600px] border-[#d1d1d1] shadow-[0_0_1px_rgb(0_0_0/0.12),0_8px_16px_rgb(0_0_0/0.14)]'
      }`}
      data-name="Adaptive card / Salesforce Opportunity unfurl"
      data-node-id="59368:171136"
    >
      <header
        className={`flex items-start gap-3 ${padX} ${embedded ? 'py-3' : 'py-4'}`}
      >
        <OpportunityGlyph />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-bold leading-5 text-teams-text-primary">
            {opportunity.name}
          </h3>
          <p className="mt-0.5 truncate text-xs leading-4 text-teams-text-secondary">Opportunity</p>
        </div>
        <a
          href={opportunity.url}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden shrink-0 items-center gap-1 self-start rounded px-2 py-1 text-xs font-medium text-teams-accent hover:bg-black/[0.04] sm:inline-flex"
          aria-label={`Open ${opportunity.name} in Salesforce`}
        >
          <span>Open in Salesforce</span>
          <ExternalLinkGlyph className="size-3.5" />
        </a>
      </header>

      <RecordCardDivider embedded={embedded} inset={false} />

      {opportunity.stage ? (
        <>
          <div className={`${padX} ${embedded ? 'py-3' : 'py-4'}`}>
            <StagePath stage={opportunity.stage} />
          </div>
          <RecordCardDivider embedded={embedded} />
        </>
      ) : null}

      <div className={`${padX} ${embedded ? 'py-3' : 'py-4'}`}>
        <RecordCardFields
          layout={layout}
          fields={[
            { label: 'Amount', value: opportunity.amount },
            { label: 'Close date', value: opportunity.closeDate },
            {
              label: 'Account',
              value: opportunity.account,
              valueNode:
                opportunity.account && opportunity.accountUrl ? (
                  <RecordCardLink href={opportunity.accountUrl}>{opportunity.account}</RecordCardLink>
                ) : undefined,
            },
          ]}
        />
      </div>

      {open ? (
        <>
          <RecordCardDivider embedded={embedded} />
          <div className={`${padX} ${embedded ? 'py-3' : 'py-4'}`}>
            <RecordCardFields
              layout={layout}
              fields={[
                { label: 'Opportunity type', value: opportunity.type },
                { label: 'Probability', value: opportunity.probability },
                { label: 'Forecast category', value: opportunity.forecastCategory },
                { label: 'Lead source', value: opportunity.source },
                {
                  label: 'Owner',
                  value: opportunity.owner,
                  valueNode:
                    opportunity.owner && opportunity.ownerUrl ? (
                      <RecordCardLink href={opportunity.ownerUrl}>{opportunity.owner}</RecordCardLink>
                    ) : undefined,
                },
                { label: 'Created', value: opportunity.createdAt },
                { label: 'Next step', value: opportunity.nextStep, wide: true },
              ]}
            />
          </div>
        </>
      ) : null}

      <RecordCardDivider embedded={embedded} inset={false} />

      <footer
        className={`flex flex-wrap items-center gap-2 bg-[#f5f5f5] ${padX} ${embedded ? 'py-2.5' : 'py-3'}`}
      >
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? 'Collapse Opportunity details' : 'Expand Opportunity details'}
          className="inline-flex min-h-8 items-center gap-1.5 rounded border border-[#d1d1d1] bg-white px-3 py-1.5 text-sm font-semibold text-teams-text-primary hover:bg-teams-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
        >
          <span>{open ? 'Show less' : 'Show more'}</span>
          <ChevronGlyph open={open} />
        </button>
        <a
          href={opportunity.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-8 min-w-[4.5rem] items-center justify-center rounded bg-teams-brand px-3 py-1.5 text-sm font-semibold text-white hover:opacity-95 sm:hidden"
        >
          Open
        </a>
        <button
          type="button"
          className="inline-flex min-h-8 items-center justify-center rounded border border-[#d1d1d1] bg-white px-3 py-1.5 text-sm font-semibold text-teams-text-primary hover:bg-teams-surface"
        >
          {isWon ? 'View renewal plan' : 'Update stage'}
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
    </article>
  )
}

/* -------------------------------------------------------------------------- */
/* "See all" modal — full-record drill-in surfaced from the inline-editable    */
/* card footer.  Wraps the existing right-rail                                 */
/* `SalesforceOpportunityDetailPanel` inside the shared                        */
/* `RecordSeeAllModal` portal so every record type's "See more" chrome         */
/* stays consistent (the Account unfurl uses the same modal — see              */
/* `SalesforceAccountUnfurlCard.SeeAllModal`).                                 */
/*                                                                             */
/* The panel boots with `defaultExpandRecordDetails` so the Record-details     */
/* card opens with every long-tail field already visible — clicking "See       */
/* more" on the chat-side card and then having to click a second time to       */
/* expand fields inside the modal would feel like a regression.                */
/* -------------------------------------------------------------------------- */

function SeeAllModal({
  opportunity,
  onClose,
}: {
  opportunity: SalesforceOpportunityCard
  onClose: () => void
}) {
  return (
    <RecordSeeAllModal
      ariaLabel={`${opportunity.name} — full record view`}
      onClose={onClose}
    >
      <SalesforceOpportunityDetailPanel
        opportunity={opportunity}
        onClose={onClose}
        widthClassName="w-[560px]"
        defaultExpandRecordDetails
      />
    </RecordSeeAllModal>
  )
}

/* -------------------------------------------------------------------------- */
/* Public dispatcher                                                           */
/* -------------------------------------------------------------------------- */

export function SalesforceOpportunityUnfurlCard({
  opportunity,
  embedded,
  layout = 'stacked',
  onOpenDetail,
  inlineExpand,
  forceExpanded,
  stackedFields,
  attributionUpdatedAt,
  disableAccountLink,
  mvpChrome,
  forceHeaderMoreMenu,
  onOpenAccount,
  inlineEditable,
  onLiveEdit,
  pendingFooter,
  suppressSeeAll,
  headerStatusPill,
}: Props) {
  if (layout === 'adaptive') {
    return (
      <AdaptiveOpportunityCard
        opportunity={opportunity}
        embedded={embedded}
        onOpenDetail={onOpenDetail}
        inlineExpand={inlineExpand}
        forceExpanded={forceExpanded}
        stackedFields={stackedFields}
        attributionUpdatedAt={attributionUpdatedAt}
        disableAccountLink={disableAccountLink}
        mvpChrome={mvpChrome}
        forceHeaderMoreMenu={forceHeaderMoreMenu}
        onOpenAccount={onOpenAccount}
        inlineEditable={inlineEditable}
        onLiveEdit={onLiveEdit}
        pendingFooter={pendingFooter}
        suppressSeeAll={suppressSeeAll}
        headerStatusPill={headerStatusPill}
      />
    )
  }
  return (
    <LegacyOpportunityCard opportunity={opportunity} embedded={embedded} layout={layout} />
  )
}
