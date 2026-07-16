import { useMemo, useState } from 'react'
import opportunityIconUrl from '../assets/salesforce/opportunity.png'
import type {
  SalesforceOpportunityCard,
  SalesforceOpportunityStage,
} from './chatTypes'
import { CellTooltip } from './listviewCellTooltip'
import type { PendingUpdateField } from './SalesforcePendingUpdateCard'

/**
 * "June MVP" opportunity record-detail card — mirrors the reference
 * at `git.soma.salesforce.com/pages/a-tibrewala/sales-cloud/`
 * (Demo Links → MS Teams → June '26 → "Show me the accounts that
 * need attention this week" → click on a row) with the fields
 * adapted for Opportunity records.  Rendered inline inside an
 * Agentforce reply bubble when the seller clicks a row on the
 * {@link AgentforceOpportunitiesListCard} on the mvpdesign or
 * pilot deployment.
 *
 * Modes:
 *   - `read` (default): the field grid renders as `<dl>` label/value
 *     pairs with a single `[Edit]` button in the footer.  Matches
 *     the `June_MVP_Record` reference attachment.
 *   - `edit`: the field grid renders each editable value as an
 *     `<input>` / `<select>` with the exact chrome from the
 *     `June_MVP_Record_Edit_State_1_Clean` +
 *     `June_MVP_Record_Edit_State_2_Dirty` reference attachments.
 *     The footer shows a `[Save] [Cancel]` pair.  `Save` is
 *     disabled (light-lavender bg, non-interactive) while the
 *     edit values match the read-state values (clean); it
 *     activates (solid brand purple) the moment any field diverges
 *     from its original value (dirty).  On click, `onSaveEdit`
 *     fires with the delta (as `PendingUpdateField[]`) and the
 *     fully-updated opportunity payload; the card immediately
 *     returns to `read` mode with the ORIGINAL values still
 *     rendered so the parent's message-stream driven confirmation
 *     UX can take over ("Please confirm →" then "Done! Here's the
 *     updated record" — the actual mutation to the canonical
 *     record only happens after the user confirms in the pending
 *     update bubble, so the original card in the transcript
 *     stays truthful about the pre-write state).
 *
 * Layout (matches the `June_MVP_Record` attachment):
 *
 *   ┌────────────────────────────────────────────────┐
 *   │  [ICON] Opportunity Name                  [↗]  │
 *   │         Opportunity                            │
 *   │───────────────────────────────────────────────│
 *   │  Type                    Owner                 │
 *   │  <value / input>         <value / input>       │
 *   │                                                │
 *   │  Close Date              Stage                 │
 *   │  <value / disabled>      <value / select>      │
 *   │                                                │
 *   │  Account                 Amount                │
 *   │  <value / input>         <value / input>       │
 *   │                                                │
 *   │  Next Step                                     │
 *   │  <value / input>                               │
 *   │                                                │
 *   │  [ Edit ]           OR    [ Save ] [ Cancel ]  │
 *   └────────────────────────────────────────────────┘
 *
 * All chrome (icon chip, header divider, 2-column field grid,
 * "Edit" / "Save" / "Cancel" pill buttons, external-link icon
 * top-right) is authored inline so no other card component gets
 * pulled into the June MVP dependency graph.  Chrome tokens
 * intentionally mirror the new
 * {@link AgentforceOpportunitiesListCard} `juneChrome` treatment
 * so the two adjacent cards read as one family (identical border
 * weight, corner radius, shadow, icon chip, body text color /
 * size).
 *
 * This component always renders in the June MVP style.  It was
 * historically mounted by the chat surfaces (OmegaChannelStage /
 * CopilotStage / SalesforceAppAgentforceChatPanel) under their
 * MVP/Pilot-only record-detail branches; those branches were
 * removed in the single-variant collapse, so the component is
 * currently unreferenced (the surfaces render the canonical
 * `SalesforceOpportunityUnfurlCard` instead).  Retained for reuse
 * if the June MVP record-detail chrome is ever re-wired.
 */

/**
 * Canonical Salesforce Opportunity Type options rendered inside
 * the `Type` `<select>` in edit mode.  Kept as a module-level
 * constant so the dropdown options never drift out of sync with
 * the {@link SalesforceOpportunityCard.type} field's canonical
 * enum.  Card renderers treat authoring-time extensions
 * (e.g. `"Existing Business — Expansion"`) as opaque text — the
 * `<select>` handles those by pre-pending the current value as
 * an extra option so we never lose the original label.
 */
const OPPORTUNITY_TYPE_OPTIONS: ReadonlyArray<string> = [
  'New Business',
  'Existing Business',
  'Renewal',
]

/**
 * Canonical {@link SalesforceOpportunityStage} enum, mirrored
 * here as a plain string array so the `<select>` in edit mode
 * can iterate it without importing the type as a value.  Order
 * matches the Salesforce sales pipeline (Prospecting → Closed).
 */
const OPPORTUNITY_STAGE_OPTIONS: ReadonlyArray<SalesforceOpportunityStage> = [
  'Prospecting',
  'Qualification',
  'Needs Analysis',
  'Value Proposition',
  'Proposal',
  'Negotiation',
  'Closed Won',
  'Closed Lost',
]

/**
 * Keys used to identify each editable field.  Kept as a string
 * literal union so the {@link editValues} state map is
 * statically-checked and the delta computation in `Save` can't
 * accidentally reference a nonexistent field.
 */
type EditableFieldKey =
  | 'type'
  | 'owner'
  | 'closeDate'
  | 'stage'
  | 'account'
  | 'amount'
  | 'nextStep'

/** Display label + input type descriptor for each editable field. */
type EditFieldSpec = {
  key: EditableFieldKey
  label: string
  /**
   * How the value is rendered in edit mode:
   *   - `'text'`      → free-form text input.
   *   - `'select'`    → dropdown; `options` must be provided.
   *   - `'disabled'`  → text input with the disabled + gray-bg
   *                     treatment (matches the reference's
   *                     Contract Expiration field).  Used for
   *                     values the demo shouldn't allow edits on
   *                     (Close Date sits behind a Salesforce
   *                     workflow rule in production).
   */
  kind: 'text' | 'select' | 'disabled'
  options?: ReadonlyArray<string>
}

const EDIT_FIELD_SPECS: ReadonlyArray<[EditFieldSpec, EditFieldSpec | null]> = [
  [
    { key: 'type', label: 'Type', kind: 'select', options: OPPORTUNITY_TYPE_OPTIONS },
    { key: 'owner', label: 'Owner', kind: 'text' },
  ],
  [
    { key: 'closeDate', label: 'Close Date', kind: 'disabled' },
    {
      key: 'stage',
      label: 'Stage',
      kind: 'select',
      options: OPPORTUNITY_STAGE_OPTIONS as unknown as ReadonlyArray<string>,
    },
  ],
  [
    { key: 'account', label: 'Account', kind: 'text' },
    { key: 'amount', label: 'Amount', kind: 'text' },
  ],
  [
    { key: 'nextStep', label: 'Next Step', kind: 'text' },
    null,
  ],
]

/**
 * Extract the original string value of an editable field from the
 * source opportunity payload — used to seed the edit state and to
 * detect deltas when the user clicks Save.  Missing / null values
 * seed as the empty string so text inputs render with a placeholder
 * caret rather than the literal string `"null"`.
 */
function readFieldValue(
  opportunity: SalesforceOpportunityCard,
  key: EditableFieldKey,
): string {
  switch (key) {
    case 'type':
      return opportunity.type ?? ''
    case 'owner':
      return opportunity.owner ?? ''
    case 'closeDate':
      return opportunity.closeDate ?? ''
    case 'stage':
      return (opportunity.stage as string | undefined) ?? ''
    case 'account':
      return opportunity.account ?? ''
    case 'amount':
      return opportunity.amount ?? ''
    case 'nextStep':
      return opportunity.nextStep ?? ''
  }
}

/**
 * Apply the current `editValues` map back onto the source
 * opportunity, producing a fully-materialized
 * {@link SalesforceOpportunityCard} the parent can drop straight
 * into a post-confirm `opportunityRecordCard` payload.  Only
 * fields whose values actually changed are overwritten — untouched
 * fields keep their exact original value / null-ness so we don't
 * accidentally coerce `undefined` into `''`.
 */
function buildUpdatedOpportunity(
  original: SalesforceOpportunityCard,
  editValues: Record<EditableFieldKey, string>,
): SalesforceOpportunityCard {
  const next: SalesforceOpportunityCard = { ...original }
  ;(Object.keys(editValues) as EditableFieldKey[]).forEach((key) => {
    const editedValue = editValues[key]
    if (editedValue === readFieldValue(original, key)) return
    switch (key) {
      case 'type':
        next.type = editedValue || undefined
        break
      case 'owner':
        next.owner = editedValue || undefined
        break
      case 'closeDate':
        next.closeDate = editedValue || undefined
        break
      case 'stage':
        next.stage = (editedValue || undefined) as
          | SalesforceOpportunityStage
          | undefined
        break
      case 'account':
        next.account = editedValue || undefined
        break
      case 'amount':
        next.amount = editedValue || undefined
        break
      case 'nextStep':
        next.nextStep = editedValue || undefined
        break
    }
  })
  return next
}

type Props = {
  opportunity: SalesforceOpportunityCard
  /**
   * Optional Edit-button handler.  When set, the button click is
   * still routed through here BEFORE the card enters edit mode
   * so callsites can (e.g.) advance a demo step or log analytics
   * — but the card doesn't rely on the callback resolving; the
   * mode transition is unconditional.  When omitted, the button
   * simply toggles edit mode.
   */
  onEdit?: (opportunity: SalesforceOpportunityCard) => void
  /**
   * Optional "Open in Salesforce" handler for the external-link
   * icon in the header top-right.  When omitted, click is a
   * no-op.
   */
  onOpenInSalesforce?: (opportunity: SalesforceOpportunityCard) => void
  /**
   * Optional edit-save handler — fired when the user clicks the
   * `Save` button in edit mode with a non-empty delta.  The
   * callsite (each of the three MVP surfaces:
   * `SalesforceAppAgentforceChatPanel`, `OmegaChannelStage`,
   * `CopilotStage`) is responsible for appending the pending
   * update confirmation bubble to the transcript.  Receives:
   *
   *   - `delta` — one {@link PendingUpdateField} per changed
   *     field, ready to hand straight to the
   *     {@link SalesforcePendingUpdateCard} `fields` prop.
   *   - `updatedOpportunity` — the fully-materialized
   *     {@link SalesforceOpportunityCard} after the delta has
   *     been applied, ready to hand straight to a post-confirm
   *     `opportunityRecordCard` payload.
   *
   * When omitted, Save is a no-op (matches the older visual-only
   * chrome pass — some MVP surfaces may not wire the confirmation
   * flow, and the card should still render the edit UI without
   * blowing up).
   */
  onSaveEdit?: (
    delta: PendingUpdateField[],
    updatedOpportunity: SalesforceOpportunityCard,
  ) => void
}

export function AgentforceOpportunityRecordDetailCard({
  opportunity,
  onEdit,
  onOpenInSalesforce,
  onSaveEdit,
}: Props) {
  const [mode, setMode] = useState<'read' | 'edit'>('read')

  /*
   * Seed the edit-values map from the opportunity every time the
   * card enters edit mode (via a controlled reset in the click
   * handlers) — do NOT seed from `useEffect(opportunity)` because
   * a parent re-render with a fresh opportunity object identity
   * shouldn't clobber the seller's in-flight edits.  Idle-state
   * seeding via `useMemo` is safe because we only read this map
   * as a fallback when `mode === 'read'`.
   */
  const initialEditValues = useMemo(() => {
    const values = {} as Record<EditableFieldKey, string>
    EDIT_FIELD_SPECS.forEach(([left, right]) => {
      values[left.key] = readFieldValue(opportunity, left.key)
      if (right) {
        values[right.key] = readFieldValue(opportunity, right.key)
      }
    })
    return values
  }, [opportunity])

  const [editValues, setEditValues] = useState<Record<EditableFieldKey, string>>(
    initialEditValues,
  )

  /*
   * `isDirty` drives Save's enabled state: as soon as ANY edit
   * value diverges from its original the button lights up (solid
   * brand purple → matches the `June_MVP_Record_Edit_State_2_Dirty`
   * reference).  All-clean → button renders lighter with
   * `disabled` set (matches
   * `June_MVP_Record_Edit_State_1_Clean`).
   */
  const isDirty = useMemo(() => {
    return (Object.keys(editValues) as EditableFieldKey[]).some(
      (key) => editValues[key] !== readFieldValue(opportunity, key),
    )
  }, [editValues, opportunity])

  function enterEditMode() {
    setEditValues(initialEditValues)
    setMode('edit')
    onEdit?.(opportunity)
  }

  function exitEditMode() {
    setMode('read')
    setEditValues(initialEditValues)
  }

  function handleSaveClick() {
    if (!isDirty) return
    const delta: PendingUpdateField[] = []
    ;(Object.keys(editValues) as EditableFieldKey[]).forEach((key) => {
      const editedValue = editValues[key]
      if (editedValue === readFieldValue(opportunity, key)) return
      const spec = EDIT_FIELD_SPECS.flatMap(([left, right]) =>
        right ? [left, right] : [left],
      ).find((s) => s.key === key)
      if (!spec) return
      delta.push({
        label: spec.label,
        /*
          Empty edited values render as an em-dash in the pending
          update bubble so the diff is honest about "field
          cleared" transitions (rather than showing an ambiguous
          empty string).  The em-dash mirrors the read-mode
          missing-value glyph so the two surfaces speak the same
          "no value" vocabulary.
        */
        value: editedValue.length > 0 ? editedValue : '—',
      })
    })
    /*
     * Return to read mode BEFORE firing onSaveEdit so the
     * original card in the transcript stays truthful about the
     * pre-write state.  The parent's newly-appended
     * confirmation bubble (with the pending write) is where the
     * proposed change lives — the original card should not
     * mutate until the user confirms in that bubble.
     */
    setMode('read')
    setEditValues(initialEditValues)
    if (onSaveEdit) {
      const updatedOpportunity = buildUpdatedOpportunity(opportunity, editValues)
      onSaveEdit(delta, updatedOpportunity)
    }
  }

  return (
    <article
      className="relative w-full max-w-[640px] overflow-hidden rounded-[8px] border border-[#d1d1d1] bg-white text-teams-text-primary shadow-[0_2px_4px_rgba(0,0,0,0.04),0_0_2px_rgba(0,0,0,0.06)]"
      aria-label={`${opportunity.name} Opportunity record card`}
    >
      {/* ── Header ── */}
      <header className="flex items-start gap-3 px-5 pt-5 pb-4">
        {/*
          Icon parity with the sibling list card
          ({@link AgentforceOpportunitiesListCard}) — full-color
          Salesforce Opportunity PNG so the two adjacent MVP
          surfaces read as the same record type at a glance.
          Restored Jul 8 11:58 AM PST from the earlier
          brand-tint chip + white stacked-list glyph (which had
          lost the Opportunity affordance).
        */}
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
        {/*
          Always-show tooltip matches the sibling list card's
          row-level "Open in Salesforce" chip so both external-
          link affordances announce themselves the same way.
          Portal-rendered by {@link CellTooltip} so the tooltip
          isn't clipped by the article's `overflow-hidden` chrome.
        */}
        <CellTooltip text="Open in Salesforce" className="inline-flex" alwaysShow>
          <button
            type="button"
            onClick={() => onOpenInSalesforce?.(opportunity)}
            aria-label={`Open ${opportunity.name} in Salesforce`}
            className="grid size-7 shrink-0 place-items-center rounded text-teams-text-secondary transition-colors hover:bg-black/[0.05] hover:text-teams-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
          >
            <OpenInSalesforceIcon />
          </button>
        </CellTooltip>
      </header>

      {/* ── Field grid ── */}
      <div className="border-t border-[#e0e0e0] px-5 py-5">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-5 text-[13px] leading-[18px]">
          {EDIT_FIELD_SPECS.map(([left, right], rowIdx) =>
            [left, right].map((spec, colIdx) =>
              spec ? (
                <FieldCell
                  key={`${rowIdx}-${colIdx}`}
                  spec={spec}
                  mode={mode}
                  originalValue={readFieldValue(opportunity, spec.key)}
                  editedValue={editValues[spec.key]}
                  onChange={(next) =>
                    setEditValues((prev) => ({ ...prev, [spec.key]: next }))
                  }
                />
              ) : (
                <div key={`${rowIdx}-${colIdx}`} className="min-w-0" />
              ),
            ),
          )}
        </dl>
      </div>

      {/* ── Footer buttons ── */}
      <div className="flex items-center gap-2 border-t border-[#e0e0e0] px-5 py-4">
        {mode === 'read' ? (
          <button
            type="button"
            onClick={enterEditMode}
            className="inline-flex h-8 items-center justify-center rounded-md bg-teams-brand px-5 text-[13px] font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
          >
            Edit
          </button>
        ) : (
          <>
            {/*
              Save button — solid brand purple when dirty,
              light-lavender + `disabled` when clean.  Matches
              the reference's two-state treatment exactly:
                - `June_MVP_Record_Edit_State_1_Clean` — Save is
                  a semi-transparent purple button that reads as
                  "not yet actionable".
                - `June_MVP_Record_Edit_State_2_Dirty` — Save
                  goes to full-opacity brand purple the moment
                  a field diverges from its original.
              We express the two states via `disabled`:false/true
              plus a class-level `opacity-50` for the disabled
              state (rather than a separate bg color) so the
              button reads as the same shape / color in both
              states, just dimmed while clean.
            */}
            <button
              type="button"
              onClick={handleSaveClick}
              disabled={!isDirty}
              className={`inline-flex h-8 items-center justify-center rounded-md bg-teams-brand px-5 text-[13px] font-semibold text-white transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand ${
                isDirty ? 'hover:opacity-90' : 'cursor-not-allowed opacity-50'
              }`}
            >
              Save
            </button>
            <button
              type="button"
              onClick={exitEditMode}
              className="inline-flex h-8 items-center justify-center rounded-md border border-[#d1d1d1] bg-white px-5 text-[13px] font-medium text-teams-text-primary transition-colors hover:bg-black/[0.04] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
            >
              Cancel
            </button>
          </>
        )}
      </div>
    </article>
  )
}

/* -------------------------------------------------------------------------- */
/* Field cell — renders one label/value pair                                  */
/* -------------------------------------------------------------------------- */

/**
 * Renders a single `dt`+`dd` pair for one field row.  Switches
 * between the read-mode text and the edit-mode input based on
 * `mode`.  Kept as a stateless leaf so the grid can iterate
 * `EDIT_FIELD_SPECS` uniformly without inlining a per-kind
 * `switch` statement in the parent JSX.
 */
function FieldCell({
  spec,
  mode,
  originalValue,
  editedValue,
  onChange,
}: {
  spec: EditFieldSpec
  mode: 'read' | 'edit'
  originalValue: string
  editedValue: string
  onChange: (nextValue: string) => void
}) {
  if (mode === 'read') {
    return (
      <div className="min-w-0">
        <dt className="text-[12px] font-semibold leading-[16px] text-[#616161]">
          {spec.label}
        </dt>
        <dd className="mt-1 truncate text-[13px] leading-[18px] text-[#242424]">
          {originalValue.length > 0 ? originalValue : '—'}
        </dd>
      </div>
    )
  }

  /*
   * Edit-mode chrome — matches the reference input styling:
   *   - 32px tall
   *   - 1px `#d1d1d1` border, 4px rounded corners
   *   - `#242424` body text at 13px / 20px leading
   *   - Focus ring: 2px brand-purple outline via
   *     `focus:border-teams-brand` + inline `outline-none` on the
   *     input so the browser's default ring doesn't compete.
   *   - Disabled variant uses `bg-[#fafafa]` + `text-[#a19f9d]`
   *     (mirrors the reference's Contract Expiration field).
   */
  const inputBaseClass =
    'h-8 w-full rounded-[4px] border border-[#d1d1d1] bg-white px-3 text-[13px] leading-5 text-[#242424] focus:border-teams-brand focus:outline-none focus:ring-1 focus:ring-teams-brand'
  const disabledInputClass =
    'h-8 w-full rounded-[4px] border border-[#d1d1d1] bg-[#fafafa] px-3 text-[13px] leading-5 text-[#a19f9d]'

  const isDirty = editedValue !== originalValue

  return (
    <div className="min-w-0">
      <dt className="text-[12px] font-semibold leading-[16px] text-[#616161]">
        {spec.label}
      </dt>
      <dd className="mt-1 min-w-0">
        {spec.kind === 'disabled' ? (
          <input
            type="text"
            value={originalValue}
            disabled
            aria-label={`${spec.label} (not editable)`}
            className={disabledInputClass}
          />
        ) : spec.kind === 'select' ? (
          <select
            value={editedValue}
            onChange={(e) => onChange(e.target.value)}
            aria-label={spec.label}
            /*
              Extra `focus:border-teams-brand` on selects too,
              matches the reference where the open / focused
              Status dropdown carries the same 1px brand-purple
              ring the text inputs get.  `bg-white` explicit so
              WebKit's default light-gray select bg doesn't leak
              into our dark-text-on-white treatment.
            */
            className={`${inputBaseClass} pr-8 ${
              isDirty ? 'border-teams-brand ring-1 ring-teams-brand' : ''
            }`}
          >
            {/*
              Pre-pend the current value as an extra <option> so
              authoring-time extensions of the canonical enum
              (e.g. `"Existing Business — Expansion"` on Type,
              or a legacy stage label we haven't listed) still
              render selected without dropping off the dropdown.
              De-duped when the current value already matches one
              of the canonical options.
            */}
            {(spec.options ?? []).includes(editedValue) ? null : editedValue.length > 0 ? (
              <option value={editedValue}>{editedValue}</option>
            ) : (
              <option value="">Select {spec.label.toLowerCase()}…</option>
            )}
            {(spec.options ?? []).map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        ) : (
          <input
            type="text"
            value={editedValue}
            onChange={(e) => onChange(e.target.value)}
            aria-label={spec.label}
            className={inputBaseClass}
          />
        )}
      </dd>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Inline SVG icons                                                            */
/* -------------------------------------------------------------------------- */

/**
 * Small square-with-arrow "Open in Salesforce" glyph — mirrors
 * the row-level side button on
 * {@link AgentforceOpportunitiesListCard}'s June MVP chrome so
 * the two adjacent cards' external-link affordance reads
 * identical.
 */
function OpenInSalesforceIcon() {
  return (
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
  )
}
