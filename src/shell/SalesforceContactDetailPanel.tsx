import { Button } from '@fluentui/react-components'
import {
  Call16Regular,
  Mail16Regular,
  Money16Regular,
  TaskListSquareLtr16Regular,
} from '@fluentui/react-icons'
import type { SalesforceContactCard } from './chatTypes'
import contactIconUrl from '../assets/salesforce/contact.png'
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
 * Option list for the `select`-kind FieldRow editor on the Contact
 * Department field. Mirrors the Salesforce-canonical department
 * pills you'd see in chat-side adaptive Contact unfurls.
 */
const CONTACT_DEPARTMENT_OPTIONS: readonly string[] = [
  'Sales',
  'Marketing',
  'Engineering',
  'Product',
  'Operations',
  'Finance',
  'HR',
  'IT',
  'Legal',
  'Other',
]

type Props = {
  contact: SalesforceContactCard
  onClose: () => void
  /**
   * When provided, the panel surfaces a sticky bottom action bar
   * ("Cancel" + "Confirm changes") whenever the user has at least
   * one pending field edit.  Clicking Confirm calls this callback
   * with the per-field edits map (keyed by the FieldRow ids the
   * body wires up — e.g. `email`, `phone`, `department`, …).
   * The caller is expected to merge the patch into its
   * source-of-truth Contact data so subsequent renders reflect it.
   */
  onSaveChanges?: (patch: Record<string, string>) => void
}

/**
 * Contact detail body — the FieldRow sections that fill the panel's
 * record-card body. Extracted as its own component so the
 * current-explore chat can inline this same payload underneath the
 * adaptive Contact unfurl card when the user expands it.
 */
export function SalesforceContactDetailBody({
  contact,
  edits: editsProp,
}: {
  contact: SalesforceContactCard
  /**
   * Panel-owned {@link UsePanelEdits} instance, threaded down so
   * the parent panel's sticky footer reads from the same hook.
   * When omitted (legacy chat-side inline expansion), the body
   * instantiates a local hook and the standalone behavior is
   * preserved.
   */
  edits?: UsePanelEdits
}) {
  const ownerName = contact.owner ?? ''
  /*
   * Per-field edits.  Every FieldRow below threads its descriptor
   * through `edits.edit(...)` and reads its displayed value through
   * `edits.get(...)`.  Per the Apr 2026 demo brief every Contact
   * field is now editable (including Owner, Account, Created, and
   * the Salesforce-assigned Contact ID).
   */
  const localEdits = usePanelEdits()
  const edits = editsProp ?? localEdits
  const ownerEditValue = edits.get('owner', ownerName)
  const accountEditValue = edits.get('account', contact.account)
  const emailEditValue = edits.get('email', contact.email)
  const departmentEditValue = edits.get('department', contact.department)
  /*
   * When mounted inside a compact RecordDetailsCard, render only
   * Section 1 (the 4 fields above the first FieldSectionDivider) so
   * the side-panel preview hugs the "essentials" until the user
   * clicks "See all (N) fields" on the card footer.  Defaults to
   * `false` outside a RecordDetailsCard (chat-side unfurl card
   * expansions) so the full field set still renders there.
   */
  const compact = useRecordDetailsCompact()
  return (
    <>
      {/* Section 1 — Role & affiliation (4 fields) */}
      <FieldRow label="Contact Owner" edit={edits.edit('owner', ownerName)}>
        {ownerEditValue ? (
          <OwnerPill name={ownerEditValue} initials={ownerInitials(ownerEditValue)} />
        ) : undefined}
      </FieldRow>
      <FieldRow label="Account" edit={edits.edit('account', contact.account)}>
        {accountEditValue ? (
          contact.accountUrl && accountEditValue === contact.account ? (
            /*
             * Visual-only link styling — rendered as a `<span>` so
             * we don't nest an interactive `<a>` inside the
             * FieldRow's click-to-edit `<button>` (invalid HTML +
             * React warning).  All chat-side hosts call
             * `event.preventDefault()` on the original anchor
             * anyway, so the navigation affordance was already
             * cosmetic.
             */
            <span className="text-teams-accent underline decoration-teams-accent/50 underline-offset-2">
              {accountEditValue}
            </span>
          ) : (
            accountEditValue
          )
        ) : undefined}
      </FieldRow>
      <FieldRow label="Title" edit={edits.edit('title', contact.title)}>
        {edits.get('title', contact.title) || undefined}
      </FieldRow>
      <FieldRow
        label="Department"
        edit={edits.edit('department', contact.department, {
          kind: 'select',
          choices: CONTACT_DEPARTMENT_OPTIONS,
        })}
      >
        {departmentEditValue || undefined}
      </FieldRow>

      {compact ? null : (
        <>
          <FieldSectionDivider />

          {/* Section 2 — Reach (4 fields) */}
          <FieldRow label="Email" edit={edits.edit('email', contact.email)}>
            {emailEditValue ? (
              /* Visual-only mailto styling — see Account row above. */
              <span className="text-teams-accent underline decoration-teams-accent/50 underline-offset-2">
                {emailEditValue}
              </span>
            ) : undefined}
          </FieldRow>
          <FieldRow label="Phone" edit={edits.edit('phone', contact.phone)}>
            {edits.get('phone', contact.phone) || undefined}
          </FieldRow>
          <FieldRow label="Mobile" edit={edits.edit('mobile', contact.mobile)}>
            {edits.get('mobile', contact.mobile) || undefined}
          </FieldRow>
          <FieldRow
            label="Mailing Address"
            edit={edits.edit('mailingAddress', contact.mailingAddress)}
          >
            {edits.get('mailingAddress', contact.mailingAddress) || undefined}
          </FieldRow>

          <FieldSectionDivider />

          {/* Section 3 — Hierarchy / metadata (3 fields) */}
          <FieldRow label="Reports To" edit={edits.edit('reportsTo', contact.reportsTo)}>
            {edits.get('reportsTo', contact.reportsTo) || undefined}
          </FieldRow>
          <FieldRow
            label="Created"
            edit={edits.edit('createdAt', contact.createdAt, { kind: 'date' })}
          >
            {edits.get('createdAt', contact.createdAt) || undefined}
          </FieldRow>
          <FieldRow label="Contact ID" edit={edits.edit('id', contact.id)}>
            {edits.get('id', contact.id) || undefined}
          </FieldRow>
        </>
      )}
    </>
  )
}

/** Field counts surfaced on the Contact panel's "See all (N) fields" toggle. */
export const CONTACT_DETAIL_FIELD_COUNTS = { compact: 4, total: 11 }

/**
 * Right-rail Salesforce **Contact** detail panel — opens when the
 * user clicks an inline Contact unfurl card in chat. Shares the
 * panel chrome with the Lead / Account / Opportunity panels via
 * {@link SalesforceRecordDetailShell}; the body provides every
 * Contact attribute as a single continuous column of FieldRows.
 */
/*
 * Quick Actions surfaced in the Contact panel footer.  Per the
 * Jun 18 design brief — Email (external linkout), Log a Call,
 * New Task, New Opportunity.  The action set is intentionally
 * tighter than the Account panel (which sources every "New …"
 * record kind off the parent Account); Contact owns only the
 * actions that meaningfully attach to a single person.
 */
const CONTACT_QUICK_ACTIONS: QuickActionItem[] = [
  { id: 'email', label: 'Email', icon: <Mail16Regular />, external: true },
  { id: 'log-call', label: 'Log a Call', icon: <Call16Regular /> },
  { id: 'new-task', label: 'New Task', icon: <TaskListSquareLtr16Regular /> },
  { id: 'new-opportunity', label: 'New Opportunity', icon: <Money16Regular /> },
]

/*
 * Seeded Recent activity feed surfaced beneath Record details.
 * Contact-flavoured cadence — outbound email, follow-up call,
 * a follow-up task.  See the Account panel for the canonical
 * pattern.
 */
const CONTACT_RECENT_ACTIVITY: RecentActivityItem[] = [
  {
    id: 'a1',
    kind: 'email',
    title: 'Replied to pricing question',
    detail: 'Geeta Joshi · Inbound email',
    timestamp: 'Today',
  },
  {
    id: 'a2',
    kind: 'call',
    title: 'Discovery follow-up',
    detail: 'Geeta Joshi · 22 min',
    timestamp: '1d ago',
  },
  {
    id: 'a3',
    kind: 'task',
    title: 'Send revised SOW draft',
    detail: 'Assigned to Geeta Joshi',
    timestamp: '2d ago',
  },
  {
    id: 'a4',
    kind: 'note',
    title: 'Champion confirmed exec sponsor',
    detail: 'Notes from QBR prep',
    timestamp: '4d ago',
  },
]

/*
 * Full set of related lists surfaced on the Contact panel.  The
 * `RelatedListsSection` component shows the first 3 by default
 * and reveals the rest behind a "See all (8) lists" toggle that
 * flips to "See less" when expanded.  Items mirror the canonical
 * Salesforce-Contact related-record cohorts.
 */
const CONTACT_RELATED_LISTS = [
  { id: 'campaign-history', label: 'Campaign History' },
  { id: 'opportunities', label: 'Opportunities' },
  { id: 'cases', label: 'Cases' },
  { id: 'open-activities', label: 'Open Activities' },
  { id: 'activity-history', label: 'Activity History' },
  { id: 'notes-attachments', label: 'Notes & Attachments' },
  { id: 'files', label: 'Files' },
  { id: 'contact-roles', label: 'Contact Roles on Opportunities' },
]

export function SalesforceContactDetailPanel({ contact, onClose, onSaveChanges }: Props) {
  /*
   * Lift the edits hook to panel scope so the in-card "Save Changes"
   * footer reads from the same source that drives every individual
   * FieldRow.
   */
  const edits = usePanelEdits()
  const showSaveBar = Boolean(onSaveChanges) && edits.hasPendingEdits
  /*
   * Card-level footer pinned to the bottom of the Record Details
   * card.  Surfaces the Cancel + Save Changes bar the moment any
   * field has been edited (per the Jun 17 redesign — Save Changes
   * attaches to the details section instead of floating at the
   * panel base).
   */
  const cardFooter = showSaveBar ? (
    <div className="flex items-center justify-end gap-2 px-4 py-2.5">
      <Button
        appearance="secondary"
        size="small"
        onClick={() => edits.clearEdits()}
        aria-label="Discard pending Contact edits"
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
        aria-label="Save Contact changes"
      >
        Save Changes
      </Button>
    </div>
  ) : undefined

  return (
    <SalesforceRecordDetailShell
      title={contact.name}
      onClose={onClose}
      closeAriaLabel="Close Contact details"
      recordUrl={contact.url}
      attributionUpdatedAt={contact.createdAt ?? 'Today, 9:05 AM'}
      attributionRecordTypeLabel="Contact"
      attributionRecordName={contact.name}
      iconUrl={contactIconUrl}
      quickActionsFooter={<QuickActionsFooter actions={CONTACT_QUICK_ACTIONS} />}
    >
      <div className="space-y-4">
        <CollapsibleSection title="Record details">
          <RecordDetailsCard
            iconUrl={contactIconUrl}
            name={contact.name}
            recordTypeLabel="Contact"
            url={contact.url}
            compactFieldCount={CONTACT_DETAIL_FIELD_COUNTS.compact}
            totalFieldCount={CONTACT_DETAIL_FIELD_COUNTS.total}
            cardFooter={cardFooter}
            hideHeader
          >
            <SalesforceContactDetailBody contact={contact} edits={edits} />
          </RecordDetailsCard>
        </CollapsibleSection>
        <RecentActivitySection items={CONTACT_RECENT_ACTIVITY} />
        <RelatedListsSection items={CONTACT_RELATED_LISTS} />
      </div>
    </SalesforceRecordDetailShell>
  )
}
