/**
 * Agentforce "pending update" confirmation card — rendered inside
 * an Agentforce chat bubble after the user issues a write prompt
 * (e.g. "@agentforce update the close date for Assurity …").
 *
 * Shows a partial record card — just the fields the assistant is
 * about to mutate — so the user can review the diff before
 * Agentforce commits the write.  Layout:
 *
 *   ┌─────────────────────────────────────────────────────────────┐
 *   │ ⎈  Assurity - New Business                                   │
 *   │    Opportunity                                               │
 *   │ ─────────────────────────────────────────────────────────── │
 *   │  Close Date                                                  │
 *   │  Oct 5, 2026                                                 │
 *   │ ─────────────────────────────────────────────────────────── │
 *   │                              [ Cancel ] [ Confirm Update ]   │
 *   └─────────────────────────────────────────────────────────────┘
 *
 * The header icon renders as a full-color PNG (the canonical
 * Salesforce object glyph — `opportunity.png`,
 * `account.png`, …) at 36px square, no chip / circle wrapper —
 * matches the {@link AgentforceOpportunitiesListCard} header icon
 * treatment so the two adaptive-card surfaces read as part of
 * the same design system.
 *
 * The card itself is purely presentational — the parent owns the
 * `Cancel` / `Confirm Update` handlers so it can decide whether to
 * (a) replace the pending bubble with a typing indicator → success
 * message (Confirm) or (b) replace it with a "no changes made"
 * acknowledgement (Cancel).
 *
 * Used by all three MVP "Agentforce Chat • <surface>" flows
 * (Salesforce App, NW Sales Team channel, Microsoft Copilot) so
 * the write-confirmation chrome stays consistent across surfaces.
 */

export type PendingUpdateField = {
  label: string
  value: string
}

type Props = {
  /** Display name of the record being mutated (e.g. "Assurity - New Business"). */
  recordName: string
  /** Sub-label below the record name (e.g. "Opportunity", "Account"). */
  recordType: string
  /**
   * Salesforce object icon PNG (e.g. `opportunity.png`).
   * Rendered full-color at 36px square — same treatment the
   * {@link AgentforceOpportunitiesListCard} header uses for its
   * Opportunity glyph, so the icon stays recognizable as the
   * canonical Salesforce object affordance.
   */
  iconUrl: string
  /**
   * Fields the assistant is about to mutate.  Single-field updates
   * render as one column; two-or-more-field updates render in a
   * 2-column grid (per the reference screenshot).
   */
  fields: PendingUpdateField[]
  /** Fired when the user clicks `Confirm Update`. */
  onConfirm: () => void
  /** Fired when the user clicks `Cancel`. */
  onCancel: () => void
  /** Optional override for the confirm CTA label.  Defaults to `Confirm Update`. */
  confirmLabel?: string
  /** Optional override for the cancel CTA label.  Defaults to `Cancel`. */
  cancelLabel?: string
}

export function SalesforcePendingUpdateCard({
  recordName,
  recordType,
  iconUrl,
  fields,
  onConfirm,
  onCancel,
  confirmLabel = 'Confirm Update',
  cancelLabel = 'Cancel',
}: Props) {
  /*
   * Multi-field updates fan out into a 2-column grid so the diff
   * reads at a glance (matches the reference screenshot's
   * "Account Owner | Phone" two-up).  Single-field updates stay
   * as a single column so the value isn't stranded next to dead
   * space.
   */
  const fieldGridClass =
    fields.length > 1
      ? 'grid grid-cols-2 gap-x-8 gap-y-4 px-5 py-4'
      : 'flex flex-col gap-1 px-5 py-4'

  return (
    <article
      className="relative w-full max-w-[560px] overflow-hidden rounded-[8px] border border-[#d1d1d1] bg-white text-teams-text-primary shadow-[0_2px_4px_rgba(0,0,0,0.04),0_0_2px_rgba(0,0,0,0.06)]"
      aria-label={`Pending update to ${recordName}`}
    >
      {/* ── Header — icon + record name + record type ── */}
      <header className="flex items-center gap-3 px-5 pt-5 pb-4">
        {/*
          Full-color Salesforce object glyph (e.g.
          `opportunity.png`) — matches the
          `AgentforceOpportunitiesListCard` header treatment so
          the two adaptive-card surfaces read as part of the
          same design system.  No chip / circle wrapper — the
          PNG already carries its own brand color + framing.
        */}
        <img
          src={iconUrl}
          alt=""
          aria-hidden
          draggable={false}
          className="size-9 shrink-0 select-none"
        />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[16px] font-semibold leading-[22px] text-[#242424]">
            {recordName}
          </h3>
          <p className="truncate text-[12px] leading-4 text-[#616161]">{recordType}</p>
        </div>
      </header>

      {/* ── Divider between header + field grid ── */}
      <div aria-hidden className="mx-5 border-t border-[#e0e0e0]" />

      {/* ── Field grid — single column when 1 field, 2-up otherwise ── */}
      <div className={fieldGridClass}>
        {fields.map((field) => (
          <div key={field.label} className="flex min-w-0 flex-col gap-1">
            <span className="text-[13px] font-semibold leading-5 text-teams-text-primary">
              {field.label}
            </span>
            <span className="truncate text-[13px] leading-5 text-teams-text-primary">
              {field.value}
            </span>
          </div>
        ))}
      </div>

      {/*
        Footer — left-aligned Confirm Update + Cancel pair.  Order
        (primary first, secondary second) and no-`justify-*`
        anchoring intentionally mirror the sibling
        {@link AgentforceOpportunityRecordDetailCard}'s edit-mode
        footer so both cards read as one family: brand-purple
        primary at the left edge, hollow secondary immediately to
        its right.  Bumped Jul 8 3:27 PM PST from the earlier
        `justify-end Cancel → Confirm` order per the June MVP
        pending-update reference.
      */}
      <div className="flex items-center gap-2 border-t border-[#e0e0e0] bg-[#fafafa] px-4 py-3">
        <button
          type="button"
          onClick={onConfirm}
          className="h-8 rounded-md bg-teams-brand px-4 text-[13px] font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
        >
          {confirmLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="h-8 rounded-md border border-[#d1d1d1] bg-white px-4 text-[13px] font-medium text-teams-text-primary transition-colors hover:bg-black/[0.04] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
        >
          {cancelLabel}
        </button>
      </div>
    </article>
  )
}
