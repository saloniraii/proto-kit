import { Button } from '@fluentui/react-components'
import {
  CalendarAdd16Regular,
  Call16Regular,
  Checkmark12Regular,
  LockClosed12Regular,
  Mail16Regular,
  Sparkle16Regular,
  TaskListSquareLtr16Regular,
} from '@fluentui/react-icons'
import type { SalesforceLeadCard, SalesforceLeadStatus } from './chatTypes'
import leadIconUrl from '../assets/salesforce/lead.png'
import {
  CollapsibleSection,
  FieldRow,
  FieldSectionDivider,
  OwnerPill,
  QuickActionsFooter,
  type QuickActionItem,
  RecentActivitySection,
  type RecentActivityItem,
  RecordDetailsCard,
  RelatedListsSection,
  SalesforceRecordDetailShell,
  useRecordDetailsCompact,
} from './SalesforceRecordDetailShell'
import { ownerInitials } from './salesforcePanelHelpers'
import { useStatusPillClassesNoRing, type StatusTone } from './teamsStatusPill'
import { useTeamsTypography } from './teamsTypography'
import { usePanelEdits, type UsePanelEdits } from './usePanelEdits'

/*
 * Option lists driving the `select`-kind FieldRow editors. Mirror
 * the Salesforce-canonical pill values rendered in read-only mode so
 * the dropdowns stay in sync with the chat-side adaptive Lead unfurl.
 * (Lead Status lives in the panel header pill — not editable from
 * the body — so we don't include a STATUS_OPTIONS list here.)
 */
const LEAD_SOURCE_OPTIONS: readonly string[] = [
  'Web',
  'Phone Inquiry',
  'Partner Referral',
  'Conference',
  'Purchased List',
  'Other',
]
const LEAD_INDUSTRY_OPTIONS: readonly string[] = [
  'Finance',
  'Healthcare',
  'Software',
  'Manufacturing',
  'Consulting',
  'Retail',
  'Energy',
  'Telecommunications',
  'Other',
]
const LEAD_DECISION_TIMEFRAME_OPTIONS: readonly string[] = [
  '0-1 Months',
  '1-3 Months',
  '3-6 Months',
  '6-12 Months',
  '12+ Months',
]
/*
 * Yes/No choice list driving the boolean-style FieldRow editors
 * (Decision Maker, Has Budget?).  The FieldRow editor only knows
 * text / select / date — we render `select` here with two values
 * and translate them to the IconCheckbox display in the body.
 */
const YES_NO_OPTIONS: readonly string[] = ['Yes', 'No']

/**
 * Convert a `Yes` / `No` / `''` edit value back to a boolean for
 * display via {@link IconCheckbox}.  Returns `undefined` when the
 * field has never been touched (no current value AND no pending
 * edit) so the panel renders a `—` placeholder instead of a
 * misleading unchecked box.
 */
function yesNoToBoolean(raw: string | undefined): boolean | undefined {
  if (raw === 'Yes') return true
  if (raw === 'No') return false
  return undefined
}

/** Convert a stored boolean back to the canonical `Yes` / `No` edit string. */
function booleanToYesNo(value: boolean | undefined): string | undefined {
  if (value === undefined) return undefined
  return value ? 'Yes' : 'No'
}

type Props = {
  lead: SalesforceLeadCard
  onClose: () => void
  /**
   * When provided, the panel surfaces a sticky bottom action bar
   * ("Cancel" + "Confirm changes") whenever the user has at least
   * one pending field edit.  Clicking Confirm calls this callback
   * with the per-field edits map (keyed by the `FieldRow` ids the
   * body wires up — e.g. `phone`, `email`, `industry`, …). The
   * caller is expected to merge the patch into its source-of-truth
   * Lead data so subsequent renders of the panel / listview
   * reflect the saved values.
   */
  onSaveChanges?: (patch: Record<string, string>) => void
}

/* -------------------------------------------------------------------------- */
/* Lead-specific helpers                                                      */
/* -------------------------------------------------------------------------- */

function IconCheckbox({ checked }: { checked: boolean }) {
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
      <Checkmark12Regular className="size-3" />
    </span>
  )
}

const IconLock = LockClosed12Regular

/**
 * Maps a Lead status onto the Fluent 2 semantic tone set (see
 * {@link useStatusPillClassesNoRing}). `New` keeps the Teams brand
 * tint so the panel still reads as a Teams artifact; Working /
 * Qualified / Unqualified ride the canonical warning / success /
 * danger tones.
 */
function leadStatusTone(status: SalesforceLeadStatus): StatusTone {
  switch (status) {
    case 'New':
      return 'brand'
    case 'Working':
      return 'warning'
    case 'Qualified':
      return 'success'
    case 'Unqualified':
      return 'danger'
  }
}

function StatusPill({ status }: { status: SalesforceLeadStatus }) {
  const typography = useTeamsTypography()
  const pillClasses = useStatusPillClassesNoRing()
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 ${typography.statusPill} ${pillClasses[leadStatusTone(status)]}`}
    >
      {status}
    </span>
  )
}

function inferNames(lead: SalesforceLeadCard): { firstName: string; lastName: string } {
  if (lead.firstName || lead.lastName) {
    return { firstName: lead.firstName ?? '', lastName: lead.lastName ?? '' }
  }
  const parts = (lead.name ?? '').trim().split(/\s+/)
  if (parts.length === 0) return { firstName: '', lastName: '' }
  if (parts.length === 1) return { firstName: parts[0], lastName: '' }
  return {
    firstName: parts.slice(0, -1).join(' '),
    lastName: parts[parts.length - 1],
  }
}

function formatNumber(n?: number): string | undefined {
  if (n === undefined || n === null) return undefined
  return n.toLocaleString()
}

/* -------------------------------------------------------------------------- */
/* Body — reusable FieldRow column                                             */
/* -------------------------------------------------------------------------- */

/**
 * Lead detail body — the FieldRow sections that fill the panel's
 * record-card body. Extracted as its own component so the
 * current-explore chat can inline this same payload underneath the
 * adaptive Lead unfurl card when the user expands it (the inline
 * "Show more" experience mirrors the right-rail Lead panel without
 * actually opening it).
 *
 * The `edits` prop is **owned by the parent panel** so the sticky
 * footer can read `hasPendingEdits` / `pendingEdits` from the same
 * source — otherwise the body's local hook would isolate edits
 * from the Confirm bar.  Hosts that inline this body outside the
 * panel chrome (the chat-side "Show more" unfurl expansion) can
 * pass a local `usePanelEdits()` instance to keep its existing
 * standalone behavior.
 */
export function SalesforceLeadDetailBody({
  lead,
  edits: editsProp,
}: {
  lead: SalesforceLeadCard
  edits?: UsePanelEdits
}) {
  const { firstName, lastName } = inferNames(lead)
  const ownerName = lead.owner ?? ''
  /*
   * Per-field edit state — every text / select FieldRow below threads
   * its descriptor through `edits.edit(...)` and reads its displayed
   * value through `edits.get(...)`. Computed scores / grades stay
   * read-only (no `edit` descriptor) so users don't get an affordance
   * for fields Salesforce calculates server-side.
   *
   * `editsProp` (when provided) is the panel-owned hook; otherwise
   * we instantiate a local one for legacy callers (e.g. the inline
   * chat-side body expansion that doesn't surface a sticky footer).
   */
  const localEdits = usePanelEdits()
  const edits = editsProp ?? localEdits
  const phoneEditValue = edits.get('phone', lead.phone)
  const emailEditValue = edits.get('email', lead.email)
  const websiteEditValue = edits.get('website', lead.website)
  const sourceEditValue = edits.get('source', lead.source)
  const industryEditValue = edits.get('industry', lead.industry)
  const decisionTimeframeEditValue = edits.get(
    'decisionTimeframe',
    lead.decisionTimeframe,
  )
  const ownerEditValue = edits.get('owner', ownerName)
  /* See SalesforceContactDetailBody for the compact-mode rationale. */
  const compact = useRecordDetailsCompact()
  return (
    <>
      {/* Section 1 — Contact summary (5 fields) */}
      <FieldRow label="Lead Owner" edit={edits.edit('owner', ownerName)}>
        {ownerEditValue ? (
          <OwnerPill
            name={ownerEditValue}
            initials={ownerInitials(ownerEditValue)}
            /*
             * Once the owner string differs from the original it's
             * no longer "you" — flip the badge off so the pill
             * doesn't claim the freshly-typed owner is the current
             * signed-in user.
             */
            isCurrentUser={
              lead.ownerIsCurrentUser && ownerEditValue === ownerName
            }
          />
        ) : undefined}
      </FieldRow>
      <FieldRow
        label="Lead Source"
        edit={edits.edit('source', lead.source, {
          kind: 'select',
          choices: LEAD_SOURCE_OPTIONS,
        })}
      >
        {sourceEditValue || undefined}
      </FieldRow>
      <FieldRow label="Phone" edit={edits.edit('phone', lead.phone)}>
        {phoneEditValue || undefined}
      </FieldRow>
      <FieldRow label="Email" edit={edits.edit('email', lead.email)}>
        {emailEditValue ? (
          /*
           * Visual-only mailto styling — rendered as a `<span>` so
           * we don't nest an interactive `<a>` inside the
           * FieldRow's click-to-edit `<button>` (invalid HTML +
           * React warning).  Original anchor was prevent-defaulted
           * anyway — the prototype never opens external mailto.
           */
          <span className="text-teams-accent underline decoration-teams-accent/50 underline-offset-2">
            {emailEditValue}
          </span>
        ) : undefined}
      </FieldRow>
      <FieldRow
        label="Decision Maker"
        edit={edits.edit(
          'decisionMaker',
          booleanToYesNo(lead.decisionMaker),
          { kind: 'select', choices: YES_NO_OPTIONS },
        )}
      >
        {(() => {
          const value = yesNoToBoolean(
            edits.get('decisionMaker', booleanToYesNo(lead.decisionMaker)),
          )
          return value !== undefined ? <IconCheckbox checked={value} /> : undefined
        })()}
      </FieldRow>

      {compact ? null : (
        <>
      <FieldSectionDivider />

      {/* Section 2 — Company / role (5 fields) */}
      <FieldRow label="Title" edit={edits.edit('title', lead.title)}>
        {edits.get('title', lead.title) || undefined}
      </FieldRow>
      <FieldRow label="Company" edit={edits.edit('company', lead.company)}>
        {edits.get('company', lead.company) || undefined}
      </FieldRow>
      <FieldRow label="Company Website" edit={edits.edit('website', lead.website)}>
        {websiteEditValue ? (
          /* Visual-only website styling — see Email row above. */
          <span className="text-teams-accent underline decoration-teams-accent/50 underline-offset-2">
            {websiteEditValue.replace(/^https?:\/\//i, '')}
          </span>
        ) : undefined}
      </FieldRow>
      <FieldRow
        label="Industry"
        edit={edits.edit('industry', lead.industry, {
          kind: 'select',
          choices: LEAD_INDUSTRY_OPTIONS,
        })}
      >
        {industryEditValue || undefined}
      </FieldRow>
      <FieldRow
        label="Decision Timeframe"
        edit={edits.edit('decisionTimeframe', lead.decisionTimeframe, {
          kind: 'select',
          choices: LEAD_DECISION_TIMEFRAME_OPTIONS,
        })}
      >
        {decisionTimeframeEditValue || undefined}
      </FieldRow>

      <FieldSectionDivider />

      {/* Section 3 — Identity & qualification (8 fields) */}
      <FieldRow
        label="Salutation"
        empty={!edits.get('salutation', lead.salutation)}
        edit={edits.edit('salutation', lead.salutation)}
      >
        {edits.get('salutation', lead.salutation) || undefined}
      </FieldRow>
      <FieldRow label="First Name" edit={edits.edit('firstName', firstName)}>
        {edits.get('firstName', firstName) || undefined}
      </FieldRow>
      <FieldRow label="Last Name" edit={edits.edit('lastName', lastName)}>
        {edits.get('lastName', lastName) || undefined}
      </FieldRow>
      <FieldRow label="Decision Maker Score">
        {lead.decisionMakerScore !== undefined
          ? String(lead.decisionMakerScore)
          : undefined}
      </FieldRow>
      <FieldRow label="Decision Timeframe Score">
        {lead.decisionTimeframeScore !== undefined
          ? String(lead.decisionTimeframeScore)
          : undefined}
      </FieldRow>
      <FieldRow
        label="Has Budget?"
        edit={edits.edit(
          'hasBudget',
          booleanToYesNo(lead.hasBudget),
          { kind: 'select', choices: YES_NO_OPTIONS },
        )}
      >
        {(() => {
          const value = yesNoToBoolean(
            edits.get('hasBudget', booleanToYesNo(lead.hasBudget)),
          )
          return value !== undefined ? <IconCheckbox checked={value} /> : undefined
        })()}
      </FieldRow>
      <FieldRow label="Has Budget? Score">
        {lead.hasBudgetScore !== undefined ? String(lead.hasBudgetScore) : undefined}
      </FieldRow>
      <FieldRow
        label="Employees"
        edit={edits.edit('employees', formatNumber(lead.employees) ?? '')}
      >
        {edits.get('employees', formatNumber(lead.employees) ?? '') || undefined}
      </FieldRow>

      <FieldSectionDivider />

      {/* Section 4 — Address (5 fields) */}
      <FieldRow label="Street" edit={edits.edit('street', lead.street)}>
        {edits.get('street', lead.street) || undefined}
      </FieldRow>
      <FieldRow label="City" edit={edits.edit('city', lead.city)}>
        {edits.get('city', lead.city) || undefined}
      </FieldRow>
      <FieldRow label="State/Province" edit={edits.edit('stateProvince', lead.stateProvince)}>
        {edits.get('stateProvince', lead.stateProvince) || undefined}
      </FieldRow>
      <FieldRow
        label="Zip/Postal Code"
        edit={edits.edit('zipPostalCode', lead.zipPostalCode)}
      >
        {edits.get('zipPostalCode', lead.zipPostalCode) || undefined}
      </FieldRow>
      <FieldRow label="Country" edit={edits.edit('country', lead.country)}>
        {edits.get('country', lead.country) || undefined}
      </FieldRow>

      <FieldSectionDivider />

      {/* Section 5 — Lead scoring (4 fields, all read-only / computed) */}
      <FieldRow label="Account Engagement Score">
        {lead.accountEngagementScore !== undefined
          ? String(lead.accountEngagementScore)
          : undefined}
      </FieldRow>
      <FieldRow label="Account Engagement Grade">{lead.accountEngagementGrade}</FieldRow>
      <FieldRow label="Total Lead Score">
        {lead.totalLeadScore !== undefined ? (
          <span className="inline-flex items-center gap-1.5">
            <span>{lead.totalLeadScore}</span>
            <IconLock className="size-3 text-teams-text-secondary" />
          </span>
        ) : undefined}
      </FieldRow>
      <FieldRow label="Lead Score">
        <a
          href={lead.url}
          onClick={(event) => event.preventDefault()}
          className="text-teams-accent underline decoration-teams-accent/50 underline-offset-2 hover:opacity-90"
        >
          [View image in Salesforce]
        </a>
      </FieldRow>
        </>
      )}
    </>
  )
}

/** Field counts surfaced on the Lead panel's "See all (N) fields" toggle. */
export const LEAD_DETAIL_FIELD_COUNTS = { compact: 5, total: 27 }

/* -------------------------------------------------------------------------- */
/* Panel                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Right-rail Salesforce **Lead** detail panel — opens when the user
 * clicks an inline Lead unfurl card in chat. Composes the shared
 * {@link SalesforceRecordDetailShell} for chrome + record-card
 * header, then provides the Lead-specific FieldRow body.
 *
 * When the caller supplies `onSaveChanges`, the panel surfaces a
 * sticky "Cancel" / "Confirm changes" footer the moment any field
 * is edited — same pattern as the Opportunity panel.  Confirm
 * pushes the per-field patch up to the parent; Cancel discards it.
 */
/*
 * Quick Actions surfaced in the Lead panel footer.  Per the
 * Jun 18 design brief — Email (external linkout), Lead Summary
 * (Agentforce-generated summary, external linkout to the
 * full surface), Log a Call, New Task, New Event.  Click
 * handlers are stubbed today; the Email row eventually pivots
 * into the user's mail client, Lead Summary opens the
 * Agentforce-side summary view, and the three "Log / New …"
 * rows route into the matching Salesforce quick-create modal.
 */
const LEAD_QUICK_ACTIONS: QuickActionItem[] = [
  { id: 'email', label: 'Email', icon: <Mail16Regular />, external: true },
  { id: 'lead-summary', label: 'Lead Summary', icon: <Sparkle16Regular />, external: true },
  { id: 'log-call', label: 'Log a Call', icon: <Call16Regular /> },
  { id: 'new-task', label: 'New Task', icon: <TaskListSquareLtr16Regular /> },
  { id: 'new-event', label: 'New Event', icon: <CalendarAdd16Regular /> },
]

/*
 * Seeded Recent activity feed surfaced beneath Record details.
 * Lead-flavoured cadence — initial outreach email, follow-up
 * call attempts, and the scheduled qualification meeting.  See
 * the Account panel for the canonical pattern.
 */
const LEAD_RECENT_ACTIVITY: RecentActivityItem[] = [
  {
    id: 'a1',
    kind: 'email',
    title: 'Sent intro email + collateral',
    detail: 'Geeta Joshi · Outbound email',
    timestamp: 'Today',
  },
  {
    id: 'a2',
    kind: 'call',
    title: 'Left voicemail · qualification',
    detail: 'Geeta Joshi · 0:42',
    timestamp: '1d ago',
  },
  {
    id: 'a3',
    kind: 'event',
    title: 'Discovery call · Thu 10:30 AM',
    detail: 'Geeta Joshi + Lead',
    timestamp: '2d ago',
  },
  {
    id: 'a4',
    kind: 'task',
    title: 'Confirm budget + timing',
    detail: 'Due Friday',
    timestamp: '3d ago',
  },
]

/*
 * Full set of related lists surfaced on the Lead panel.  See
 * SalesforceContactDetailPanel for the toggle behaviour.
 */
const LEAD_RELATED_LISTS = [
  { id: 'campaign-history', label: 'Campaign History' },
  { id: 'open-activities', label: 'Open Activities' },
  { id: 'activity-history', label: 'Activity History' },
  { id: 'notes-attachments', label: 'Notes & Attachments' },
  { id: 'files', label: 'Files' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'events', label: 'Events' },
  { id: 'emails', label: 'Emails' },
]

export function SalesforceLeadDetailPanel({ lead, onClose, onSaveChanges }: Props) {
  const { firstName, lastName } = inferNames(lead)
  const fullName = `${firstName} ${lastName}`.trim() || lead.name
  /*
   * Lift the edits hook to panel scope so the card-level footer
   * reads from the same source that drives every individual
   * FieldRow.
   */
  const edits = usePanelEdits()
  const showSaveBar = Boolean(onSaveChanges) && edits.hasPendingEdits
  const cardFooter = showSaveBar ? (
    <div className="flex items-center justify-end gap-2 px-4 py-2.5">
      <Button
        appearance="secondary"
        size="small"
        onClick={() => edits.clearEdits()}
        aria-label="Discard pending Lead edits"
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
        aria-label="Save Lead changes"
      >
        Save Changes
      </Button>
    </div>
  ) : undefined

  return (
    <SalesforceRecordDetailShell
      title={fullName}
      onClose={onClose}
      closeAriaLabel="Close Lead details"
      recordUrl={lead.url}
      attributionUpdatedAt={lead.createdAt ?? 'Today, 9:05 AM'}
      attributionRecordTypeLabel="Lead"
      attributionRecordName={fullName}
      iconUrl={leadIconUrl}
      headerPill={lead.status ? <StatusPill status={lead.status} /> : undefined}
      quickActionsFooter={<QuickActionsFooter actions={LEAD_QUICK_ACTIONS} />}
    >
      <div className="space-y-4">
        <CollapsibleSection title="Record details">
          <RecordDetailsCard
            iconUrl={leadIconUrl}
            name={fullName}
            recordTypeLabel="Lead"
            headerPill={lead.status ? <StatusPill status={lead.status} /> : undefined}
            url={lead.url}
            compactFieldCount={LEAD_DETAIL_FIELD_COUNTS.compact}
            totalFieldCount={LEAD_DETAIL_FIELD_COUNTS.total}
            cardFooter={cardFooter}
            hideHeader
          >
            <SalesforceLeadDetailBody lead={lead} edits={edits} />
          </RecordDetailsCard>
        </CollapsibleSection>
        <RecentActivitySection items={LEAD_RECENT_ACTIVITY} />
        <RelatedListsSection items={LEAD_RELATED_LISTS} />
      </div>
    </SalesforceRecordDetailShell>
  )
}
