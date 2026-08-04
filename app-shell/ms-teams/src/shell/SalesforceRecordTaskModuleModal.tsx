import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Button, Tab, TabList, type SelectTabEvent, type SelectTabData } from '@fluentui/react-components'
import { useTeamsTypography } from './teamsTypography'
import type {
  SalesforceAccountCard,
  SalesforceAccountPlanCard,
  SalesforceContactCard,
  SalesforceLeadCard,
  SalesforceOpportunityCard,
} from './chatTypes'
import { SalesforceAccountPlanUnfurlCard } from './SalesforceAccountPlanUnfurlCard'
import { SalesforceAccountUnfurlCard } from './SalesforceAccountUnfurlCard'
import { SalesforceContactUnfurlCard } from './SalesforceContactUnfurlCard'
import { SalesforceLeadUnfurlCard } from './SalesforceLeadUnfurlCard'
import { SalesforceOpportunityUnfurlCard } from './SalesforceOpportunityUnfurlCard'
import { IconClose } from './SalesforceRecordDetailShell'

/**
 * Tabs surfaced inside the task-module modal when an Account record
 * is in view. Mirrors the right-rail Account panel: a Details tab
 * (Account record card) and an Account Plan tab (full plan canvas).
 * Other record kinds (Lead, Contact, Opportunity) have no tabs.
 */
export type AccountModalTabId = 'details' | 'plan'

/**
 * Discriminated union describing every record the task-module modal
 * can host. One of these payloads is set on the MainStage `cardModal`
 * state when the Cassidy (modal) chat user clicks a Salesforce
 * unfurl; passing `null` clears the modal.
 *
 * Note: clicks on an Account record unfurl AND clicks on an Account
 * Plan unfurl both route to the `account` kind here — the difference
 * is just the `defaultTabId` (Account → 'details', Plan → 'plan').
 * The modal then renders a tab strip so the user can swap between
 * the two views without dismissing the dialog.
 */
export type RecordTaskModuleContent =
  | { kind: 'lead'; lead: SalesforceLeadCard }
  | {
      kind: 'account'
      account: SalesforceAccountCard
      plan: SalesforceAccountPlanCard
      defaultTabId?: AccountModalTabId
    }
  | { kind: 'contact'; contact: SalesforceContactCard }
  | { kind: 'opportunity'; opportunity: SalesforceOpportunityCard }

type Props = {
  content: RecordTaskModuleContent
  onClose: () => void
}

/**
 * Stable identity string used as the React `key` for the dialog so
 * tab state resets when the user opens the modal on a different
 * record (e.g. clicks Account A then closes and opens Account B).
 */
function contentKey(content: RecordTaskModuleContent): string {
  switch (content.kind) {
    case 'lead':
      return `lead:${content.lead.id}`
    case 'account':
      return `account:${content.account.id}:${content.defaultTabId ?? 'details'}`
    case 'contact':
      return `contact:${content.contact.id}`
    case 'opportunity':
      return `opportunity:${content.opportunity.id}`
  }
}

/**
 * Pretty title used in the modal header — derived from the active
 * record (and active tab for Account content) so the dialog reads
 * like a Salesforce app's title bar in a Microsoft Teams task-module
 * ("Lead · Jordan Reeves", "Account · Northwind Foods",
 * "Account Plan · Northwind Foods Account Plan", etc.).
 */
function modalTitleFor(
  content: RecordTaskModuleContent,
  activeTabId: AccountModalTabId,
): string {
  switch (content.kind) {
    case 'lead':
      return `Lead · ${content.lead.name}`
    case 'account':
      return activeTabId === 'plan'
        ? `Account Plan · ${content.plan.name}`
        : `Account · ${content.account.name}`
    case 'contact':
      return `Contact · ${content.contact.name}`
    case 'opportunity':
      return `Opportunity · ${content.opportunity.name}`
  }
}

function modalAriaLabel(
  content: RecordTaskModuleContent,
  activeTabId: AccountModalTabId,
): string {
  switch (content.kind) {
    case 'lead':
      return `Lead details for ${content.lead.name}`
    case 'account':
      return activeTabId === 'plan'
        ? `Account Plan details for ${content.plan.name}`
        : `Account details for ${content.account.name}`
    case 'contact':
      return `Contact details for ${content.contact.name}`
    case 'opportunity':
      return `Opportunity details for ${content.opportunity.name}`
  }
}

/**
 * Render the fully-expanded adaptive record card inside the modal
 * body. Reuses the same chat-side unfurl components by setting
 * `forceExpanded` so the card chrome (avatar header + status pill +
 * kebab) is rendered along with the panel field set inlined
 * underneath. This keeps the modal contents visually consistent
 * with the unfurl card the user clicked to open it.
 *
 * For Account content, the body is gated by the active tab — the
 * Details tab renders the Account card; the Account Plan tab
 * renders the plan card. Both share the same modal chrome so the
 * tab swap is instant and in-place.
 */
function ModalRecordBody({
  content,
  activeTabId,
}: {
  content: RecordTaskModuleContent
  activeTabId: AccountModalTabId
}) {
  switch (content.kind) {
    case 'lead':
      return <SalesforceLeadUnfurlCard lead={content.lead} layout="adaptive" forceExpanded />
    case 'account':
      return activeTabId === 'plan' ? (
        <SalesforceAccountPlanUnfurlCard plan={content.plan} layout="adaptive" forceExpanded />
      ) : (
        <SalesforceAccountUnfurlCard
          account={content.account}
          layout="adaptive"
          forceExpanded
        />
      )
    case 'contact':
      return (
        <SalesforceContactUnfurlCard
          contact={content.contact}
          layout="adaptive"
          forceExpanded
        />
      )
    case 'opportunity':
      return (
        <SalesforceOpportunityUnfurlCard
          opportunity={content.opportunity}
          layout="adaptive"
          forceExpanded
        />
      )
  }
}

/**
 * Microsoft Teams **task-module** style modal — surfaces the fully-
 * expanded Salesforce record card the user clicked in the Cassidy
 * (modal) chat. Mimics the Teams task-module chrome: dimmed
 * backdrop, centered dialog with a header bar (title + Close), a
 * scrollable body, and a footer with a primary Close action.
 *
 * Behavior:
 * - Closes on Escape and on backdrop click (clicks inside the
 *   dialog do not bubble through).
 * - Locks the underlying page from scrolling while open.
 * - Focuses the Close button on first paint for keyboard users.
 * - For Account content, surfaces a Details / Account Plan tab
 *   strip in the header so the user can swap between the Account
 *   record view and the full Plan canvas without dismissing the
 *   dialog.
 */
export function SalesforceRecordTaskModuleModal({ content, onClose }: Props) {
  // Remount the dialog on content identity change so internal state
  // (active tab, focus) resets between records.
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 px-4 py-6 backdrop-blur-[2px]"
      role="presentation"
      onClick={onClose}
      data-name="SalesforceRecordTaskModuleModal / backdrop"
    >
      <SalesforceRecordTaskModuleDialog
        key={contentKey(content)}
        content={content}
        onClose={onClose}
      />
    </div>
  )
}

function SalesforceRecordTaskModuleDialog({
  content,
  onClose,
}: {
  content: RecordTaskModuleContent
  onClose: () => void
}) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const initialTabId: AccountModalTabId =
    content.kind === 'account' ? content.defaultTabId ?? 'details' : 'details'
  const [activeTabId, setActiveTabId] = useState<AccountModalTabId>(initialTabId)
  const title = modalTitleFor(content, activeTabId)
  const ariaLabel = modalAriaLabel(content, activeTabId)

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [])

  return (
    <ModalDialog
      title={title}
      ariaLabel={ariaLabel}
      onClose={onClose}
      closeRef={closeRef}
      tabs={
        content.kind === 'account' ? (
          <ModalTabStrip
            activeTabId={activeTabId}
            onTabChange={setActiveTabId}
            accountName={content.account.name}
          />
        ) : null
      }
    >
      <ModalRecordBody content={content} activeTabId={activeTabId} />
    </ModalDialog>
  )
}

function ModalDialog({
  title,
  ariaLabel,
  onClose,
  closeRef,
  tabs,
  children,
}: {
  title: string
  ariaLabel: string
  onClose: () => void
  closeRef: React.RefObject<HTMLButtonElement | null>
  tabs?: ReactNode
  children: ReactNode
}) {
  const typography = useTeamsTypography()
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      className="flex max-h-[min(720px,90vh)] w-full max-w-[640px] flex-col overflow-hidden rounded-lg bg-white shadow-[0_24px_48px_rgb(0_0_0/0.32),0_0_0_1px_rgb(0_0_0/0.08)]"
      onClick={(event) => event.stopPropagation()}
      data-name="SalesforceRecordTaskModuleModal / dialog"
    >
      <header className="flex flex-col gap-0 border-b border-teams-border-subtle bg-white px-5 pt-3 pb-0">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <TaskModuleIndicator />
            <p className={`truncate text-teams-text-primary ${typography.cardTitle}`}>{title}</p>
          </div>
          <Button
            ref={closeRef}
            appearance="subtle"
            icon={<IconClose />}
            onClick={onClose}
            aria-label="Close"
          />
        </div>
        {tabs ? <div className="-mb-px mt-2">{tabs}</div> : <div className="pb-3" />}
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto bg-teams-surface px-5 py-5">
        {children}
      </div>

      <footer className="flex items-center justify-end gap-2 border-t border-teams-border-subtle bg-white px-5 py-3">
        <Button appearance="primary" onClick={onClose}>
          Close
        </Button>
      </footer>
    </div>
  )
}

/**
 * Details / Account Plan tab strip rendered in the modal header for
 * Account content. Uses Fluent UI v9 `TabList` so the indicator,
 * focus rings, and hover/active states stay in lockstep with the
 * rest of the Teams chrome.
 */
function ModalTabStrip({
  activeTabId,
  onTabChange,
  accountName,
}: {
  activeTabId: AccountModalTabId
  onTabChange: (id: AccountModalTabId) => void
  accountName: string
}) {
  const handleSelect = (_event: SelectTabEvent, data: SelectTabData) => {
    const value = data.value as AccountModalTabId
    if (value === 'details' || value === 'plan') {
      onTabChange(value)
    }
  }
  return (
    <TabList
      selectedValue={activeTabId}
      onTabSelect={handleSelect}
      aria-label={`${accountName} sections`}
      size="small"
    >
      <Tab value="details">Details</Tab>
      <Tab value="plan">Account Plan</Tab>
    </TabList>
  )
}

/**
 * Tiny "task module" badge rendered next to the title to reinforce
 * that this dialog is a Microsoft Teams task-module surface (and
 * not a generic web modal). Visual is a 4-dot square arrangement
 * inspired by the Teams Apps icon.
 */
function TaskModuleIndicator() {
  return (
    <span
      aria-hidden
      className="inline-flex size-5 shrink-0 items-center justify-center rounded bg-teams-brand-tint text-teams-brand"
    >
      <svg viewBox="0 0 16 16" fill="currentColor" className="size-3.5">
        <rect x="2" y="2" width="5" height="5" rx="1" />
        <rect x="9" y="2" width="5" height="5" rx="1" />
        <rect x="2" y="9" width="5" height="5" rx="1" />
        <rect x="9" y="9" width="5" height="5" rx="1" />
      </svg>
    </span>
  )
}
