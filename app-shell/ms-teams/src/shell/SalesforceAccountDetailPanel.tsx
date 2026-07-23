import { Button } from '@fluentui/react-components'
import {
  Briefcase16Regular,
  CalendarAdd16Regular,
  Call16Regular,
  Mail16Regular,
  Money16Regular,
  PeopleAdd16Regular,
  TaskListSquareLtr16Regular,
} from '@fluentui/react-icons'
import type { SalesforceAccountCard, SalesforceAccountPlanCard } from './chatTypes'
import accountIconUrl from '../assets/salesforce/account.png'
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
import { usePanelEdits, type UsePanelEdits } from './usePanelEdits'

/*
 * Option lists driving the `select`-kind FieldRow editors. The
 * Account `type` set surfaces the full SalesforceAccountCard.type
 * union (richer than the Sales listview's `Customer | Prospect |
 * Partner`) so the dropdown matches what the inline adaptive
 * Account unfurl renders.
 */
const ACCOUNT_TYPE_OPTIONS: readonly string[] = [
  'Customer - Direct',
  'Customer - Channel',
  'Prospect',
  'Partner',
  'Reseller',
  'Other',
]
const ACCOUNT_INDUSTRY_OPTIONS: readonly string[] = [
  'Healthcare',
  'Pharma',
  'Logistics',
  'Biotech',
  'Tech',
  'Finance',
  'Manufacturing',
  'Retail',
  'Energy',
  'Telecommunications',
  'Other',
]

export type AccountDetailTabId = 'details' | 'plan'

type Props = {
  account: SalesforceAccountCard
  /**
   * Optional explicit Account Plan record. When supplied (e.g. by the
   * chat-side Plan unfurl click), the panel uses this payload as-is
   * for the Account Plan tab. When omitted, the panel synthesizes a
   * minimal plan from the Account's own `annualRevenue` / `employees`
   * / `industry` so the tab is always available regardless of how
   * the panel is opened.
   */
  accountPlan?: SalesforceAccountPlanCard
  /**
   * Tab to surface initially (e.g. `'plan'` when the panel is opened
   * from a chat-side Account Plan unfurl). Defaults to `'details'`.
   */
  defaultTabId?: AccountDetailTabId
  /**
   * When set, renders the shared `RecordCardSalesforceFooter`
   * ("Data provided by Salesforce — Last refresh …") under both the
   * Details record-card body and the Account Plan canvas. Threaded
   * from the originating chat message's `postedAt` so the panel
   * echoes the attribution stamped on the inline adaptive card.
   */
  attributionUpdatedAt?: string
  /**
   * Optional label that re-brands the panel's "Account Plan" tab
   * and the plan card's subtitle / aria-label / attribution footer.
   * Used by the Omega channel to surface the close-plan flow as
   * "Close Plan" instead of the default "Account Plan".
   */
  planLabel?: string
  /**
   * Optional override for the plan card's header glyph. Threaded to
   * the inner `SalesforceAccountPlanUnfurlCard`. Default falls back
   * to the Salesforce Account icon.
   */
  planIconUrl?: string
  onClose: () => void
  /**
   * When provided, the panel surfaces a sticky bottom action bar
   * ("Cancel" + "Confirm changes") whenever the user has at least
   * one pending field edit.  Clicking Confirm calls this callback
   * with the per-field edits map (keyed by the FieldRow ids the
   * body wires up — e.g. `type`, `industry`, `annualRevenue`, …).
   * The caller is expected to merge the patch into its
   * source-of-truth Account data so subsequent renders reflect it.
   */
  onSaveChanges?: (patch: Record<string, string>) => void
  /**
   * Optional override for the panel's outer `<aside>` width —
   * passed straight through to {@link SalesforceRecordDetailShell}.
   * The shared {@link RecordSeeAllModal} centered modal mounts
   * this panel with `w-[560px]` so the centered "See more" view
   * feels roomier than the docked 420px side panel.  Defaults to
   * the shell's standard side-panel width when omitted.
   */
  widthClassName?: string
  /**
   * When `true`, the Record details card opens with every long-
   * tail field already visible (the inner card's compact↔expanded
   * toggle starts in the expanded state).  Threaded through to
   * the inner {@link RecordDetailsCard}'s `defaultExpanded` prop.
   * The {@link RecordSeeAllModal} flow flips this on so clicking
   * "See more" on the chat-side card doesn't require a second
   * click inside the modal to reveal the full field set.
   */
  defaultExpandRecordDetails?: boolean
}

/**
 * Right-rail Salesforce **Account** detail panel — opens when the
 * user clicks an inline Account unfurl card in chat or selects an
 * Account row in the Sales tab. Shares the panel chrome with the
 * Lead / Contact / Opportunity panels via
 * {@link SalesforceRecordDetailShell}, and surfaces two tabs:
 * **Details** and **Account Plan**. The Account
 * Plan tab is always available — when the caller doesn't supply an
 * explicit plan, the panel synthesizes one from the Account's own
 * data so the body still has the highlight strip + Account Vision
 * to show.
 */
/**
 * Account detail body — the FieldRow sections that fill the panel's
 * record-card body on the Details tab. Extracted as its own
 * component so the current-explore chat can inline this same payload
 * underneath the adaptive Account unfurl card when the user expands
 * it.
 */
export function SalesforceAccountDetailBody({
  account,
  edits: editsProp,
}: {
  account: SalesforceAccountCard
  /**
   * Panel-owned {@link UsePanelEdits} instance, threaded down so
   * the parent panel's sticky footer reads from the same hook.
   * When omitted (legacy chat-side inline expansion), the body
   * instantiates a local hook and the standalone behavior is
   * preserved.
   */
  edits?: UsePanelEdits
}) {
  const ownerName = account.owner ?? ''
  /*
   * Per-field edit state.  Every FieldRow below threads its
   * descriptor through `edits.edit(...)` and reads its displayed
   * value through `edits.get(...)`.  Per the Apr 2026 demo brief
   * every Account field is now editable (including Owner, Created,
   * and the Salesforce-assigned Account ID).
   */
  const localEdits = usePanelEdits()
  const edits = editsProp ?? localEdits
  const ownerEditValue = edits.get('owner', ownerName)
  const typeEditValue = edits.get('type', account.type)
  const industryEditValue = edits.get('industry', account.industry)
  const websiteEditValue = edits.get('website', account.website)
  /* See SalesforceContactDetailBody for the compact-mode rationale. */
  const compact = useRecordDetailsCompact()
  return (
    <>
      {/* Section 1 — Profile (5 fields) */}
      <FieldRow label="Account Owner" edit={edits.edit('owner', ownerName)}>
        {ownerEditValue ? (
          <OwnerPill name={ownerEditValue} initials={ownerInitials(ownerEditValue)} />
        ) : undefined}
      </FieldRow>
      <FieldRow
        label="Account Type"
        edit={edits.edit('type', account.type, {
          kind: 'select',
          choices: ACCOUNT_TYPE_OPTIONS,
        })}
      >
        {typeEditValue || undefined}
      </FieldRow>
      <FieldRow
        label="Industry"
        edit={edits.edit('industry', account.industry, {
          kind: 'select',
          choices: ACCOUNT_INDUSTRY_OPTIONS,
        })}
      >
        {industryEditValue || undefined}
      </FieldRow>
      <FieldRow
        label="Annual Revenue"
        edit={edits.edit('annualRevenue', account.annualRevenue)}
      >
        {edits.get('annualRevenue', account.annualRevenue) || undefined}
      </FieldRow>
      <FieldRow label="Employees" edit={edits.edit('employees', account.employees)}>
        {edits.get('employees', account.employees) || undefined}
      </FieldRow>

      {compact ? null : (
        <>
          <FieldSectionDivider />

          {/* Section 2 — Contact / metadata (6 fields) */}
          <FieldRow label="Phone" edit={edits.edit('phone', account.phone)}>
            {edits.get('phone', account.phone) || undefined}
          </FieldRow>
          <FieldRow label="Website" edit={edits.edit('website', account.website)}>
            {websiteEditValue ? (
              /*
               * Visual-only link styling — rendered as a `<span>` so we
               * don't nest an interactive `<a>` inside the FieldRow's
               * click-to-edit `<button>`.  Original anchor already
               * `event.preventDefault()`ed (the prototype never
               * navigates externally) so the affordance was cosmetic.
               */
              <span className="text-teams-accent underline decoration-teams-accent/50 underline-offset-2">
                {websiteEditValue.replace(/^https?:\/\//i, '')}
              </span>
            ) : undefined}
          </FieldRow>
          <FieldRow
            label="Billing Address"
            edit={edits.edit('billingAddress', account.billingAddress)}
          >
            {edits.get('billingAddress', account.billingAddress) || undefined}
          </FieldRow>
          <FieldRow
            label="Parent Account"
            edit={edits.edit('parentAccount', account.parentAccount)}
          >
            {edits.get('parentAccount', account.parentAccount) || undefined}
          </FieldRow>
          <FieldRow
            label="Created"
            edit={edits.edit('createdAt', account.createdAt, { kind: 'date' })}
          >
            {edits.get('createdAt', account.createdAt) || undefined}
          </FieldRow>
          <FieldRow label="Account ID" edit={edits.edit('id', account.id)}>
            {edits.get('id', account.id) || undefined}
          </FieldRow>
        </>
      )}
    </>
  )
}

/** Field counts surfaced on the Account panel's "See all (N) fields" toggle. */
export const ACCOUNT_DETAIL_FIELD_COUNTS = { compact: 5, total: 11 }

/*
 * Quick Actions surfaced in the panel footer.  Per the Jun 18
 * design brief the Account record carries the broadest action set
 * of any side panel — Email (external linkout), Log a Call, then
 * the four "New …" record-creation actions (Case, Contact, Event,
 * Opportunity, Task).  Click handlers are stubbed today; the
 * eventual wiring routes Email through the user's mail client
 * and "New …" rows into the matching Salesforce quick-create
 * modal.  Icons mirror the Lightning Quick Actions glyph set so
 * the rows scan as Salesforce-canonical actions.
 */
const ACCOUNT_QUICK_ACTIONS: QuickActionItem[] = [
  { id: 'email', label: 'Email', icon: <Mail16Regular />, external: true },
  { id: 'log-call', label: 'Log a Call', icon: <Call16Regular /> },
  { id: 'new-case', label: 'New Case', icon: <Briefcase16Regular /> },
  { id: 'new-contact', label: 'New Contact', icon: <PeopleAdd16Regular /> },
  { id: 'new-event', label: 'New Event', icon: <CalendarAdd16Regular /> },
  { id: 'new-opportunity', label: 'New Opportunity', icon: <Money16Regular /> },
  { id: 'new-task', label: 'New Task', icon: <TaskListSquareLtr16Regular /> },
]

/*
 * Seeded Recent activity feed surfaced beneath Record details.
 * Mirrors what a recently-touched Account in Salesforce would
 * surface in its Activity Timeline — a mix of outbound calls,
 * emails, and scheduled events from the deal team.  Compact view
 * shows the most recent 3; the rest reveal behind the
 * `See all (N) activities` toggle owned by `RecentActivitySection`.
 */
const ACCOUNT_RECENT_ACTIVITY: RecentActivityItem[] = [
  {
    id: 'a1',
    kind: 'email',
    title: 'Sent renewal proposal',
    detail: 'Geeta Joshi · Outbound email',
    timestamp: 'Today',
  },
  {
    id: 'a2',
    kind: 'call',
    title: 'QBR prep call with CFO',
    detail: 'Geeta Joshi · 28 min',
    timestamp: '1d ago',
  },
  {
    id: 'a3',
    kind: 'event',
    title: 'Account review · Tue 11:00 AM',
    detail: 'Geeta Joshi + 3 attendees',
    timestamp: '2d ago',
  },
  {
    id: 'a4',
    kind: 'task',
    title: 'Pull NPS trend for QBR deck',
    detail: 'Assigned to Geeta Joshi',
    timestamp: '3d ago',
  },
  {
    id: 'a5',
    kind: 'note',
    title: 'Stakeholder map updated',
    detail: 'Added new VP Marketing contact',
    timestamp: '5d ago',
  },
]

/*
 * Full set of related lists surfaced on the Account panel.  See
 * SalesforceContactDetailPanel for the toggle behaviour.
 */
const ACCOUNT_RELATED_LISTS = [
  { id: 'opportunities', label: 'Opportunities' },
  { id: 'contacts', label: 'Contacts' },
  { id: 'cases', label: 'Cases' },
  { id: 'open-activities', label: 'Open Activities' },
  { id: 'activity-history', label: 'Activity History' },
  { id: 'notes-attachments', label: 'Notes & Attachments' },
  { id: 'files', label: 'Files' },
  { id: 'partners', label: 'Partners' },
]

export function SalesforceAccountDetailPanel({
  account,
  /* eslint-disable @typescript-eslint/no-unused-vars */
  accountPlan: _accountPlan,
  defaultTabId: _defaultTabId,
  planLabel: _planLabel,
  planIconUrl: _planIconUrl,
  /* eslint-enable @typescript-eslint/no-unused-vars */
  attributionUpdatedAt,
  onClose,
  onSaveChanges,
  widthClassName,
  defaultExpandRecordDetails,
}: Props) {
  /*
   * Tabs were removed in the Jun 17 redesign — every panel now
   * shows a single Details view.  The Account Plan tab is no
   * longer surfaced (and its accountPlan / planLabel / planIconUrl
   * props are accepted but ignored on the new chrome).
   */
  const closeAriaLabel = 'Close Account details'
  const edits = usePanelEdits()
  const showSaveBar = Boolean(onSaveChanges) && edits.hasPendingEdits
  const cardFooter = showSaveBar ? (
    <div className="flex items-center justify-end gap-2 px-4 py-2.5">
      <Button
        appearance="secondary"
        size="small"
        onClick={() => edits.clearEdits()}
        aria-label="Discard pending Account edits"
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
        aria-label="Save Account changes"
      >
        Save Changes
      </Button>
    </div>
  ) : undefined

  return (
    <SalesforceRecordDetailShell
      title={account.name}
      onClose={onClose}
      closeAriaLabel={closeAriaLabel}
      recordUrl={account.url}
      attributionUpdatedAt={attributionUpdatedAt}
      attributionRecordTypeLabel="Account"
      attributionRecordName={account.name}
      iconUrl={accountIconUrl}
      quickActionsFooter={<QuickActionsFooter actions={ACCOUNT_QUICK_ACTIONS} />}
      widthClassName={widthClassName}
    >
      <div className="space-y-4">
        <CollapsibleSection title="Record details">
          <RecordDetailsCard
            iconUrl={accountIconUrl}
            name={account.name}
            recordTypeLabel="Account"
            url={account.url}
            compactFieldCount={ACCOUNT_DETAIL_FIELD_COUNTS.compact}
            totalFieldCount={ACCOUNT_DETAIL_FIELD_COUNTS.total}
            cardFooter={cardFooter}
            hideHeader
            defaultExpanded={defaultExpandRecordDetails}
          >
            <SalesforceAccountDetailBody account={account} edits={edits} />
          </RecordDetailsCard>
        </CollapsibleSection>
        <RecentActivitySection items={ACCOUNT_RECENT_ACTIVITY} />
        <RelatedListsSection items={ACCOUNT_RELATED_LISTS} />
      </div>
    </SalesforceRecordDetailShell>
  )
}
