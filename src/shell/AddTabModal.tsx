/**
 * "Add a tab" modal — opened from the `+` affordance to the right of
 * the Omega channel header tab strip (matches Microsoft Teams native
 * behavior). Two steps:
 *
 * 1. **Apps grid** — top row of canonical app launchers (Salesforce,
 *    Word, Planner, OneNote, Whiteboard, Teams Store, PDF, See all),
 *    followed by a "Built for your org" 2-column card grid (six
 *    org-installed Salesforce subdomain variants) and an "Agents we
 *    love" card row. Only **Salesforce** is interactive — the rest
 *    are static placeholders matching the reference screenshot.
 *
 * 2. **Search Salesforce Records** — opened when the user picks
 *    Salesforce from step 1. Surfaces a search input, a "Recent
 *    Records" list with the Omega close-plan record at the top, a
 *    "Post to the channel about this tab" checkbox (checked by
 *    default), and Back / Save buttons. Save is disabled until the
 *    user picks a record. On Save, the modal closes and the caller's
 *    `onAddTab` callback is fired with the selected record so the
 *    channel can append a new header tab.
 *
 * The modal owns the step + selection state internally; the parent
 * only learns about Save (final commit) or Close (cancel). Backdrop
 * click / Escape key both close.
 */

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Button } from '@fluentui/react-components'
import {
  CheckboxChecked20Filled,
  CheckboxUnchecked20Regular,
  Dismiss20Regular,
  GridDots20Regular,
  Search16Regular,
} from '@fluentui/react-icons'
import sfConnectorAppIcon from '../assets/salesforce/sf-connector-app-icon.png'

/**
 * Payload handed back to the parent when the user clicks **Save**.
 * `label` becomes the new tab's visible text (e.g. "Omega · Account
 * Plan"); `recordId` is forwarded so the channel knows which record
 * surface to render when the tab is activated.
 */
export type AddedTabPayload = {
  recordId: string
  label: string
}

/**
 * Static "Recent Records" list rendered in step 2. The Omega close-
 * plan record is intentionally first so it's the obvious selection
 * for the prototype demo path. Each row carries an icon URL (re-uses
 * the Salesforce cloud avatar — the prototype doesn't ship per-record
 * type icons in this surface yet) and a Salesforce-style subtitle.
 */
const RECENT_RECORDS: Array<{
  id: string
  label: string
  subtitle: string
}> = [
  {
    id: 'omega-account-plan',
    label: 'Omega · Close Plan',
    subtitle: 'Close Plan · Omega Inc',
  },
  {
    id: 'omega-opportunity',
    label: 'Omega · Upgrade Opportunity',
    subtitle: 'Opportunity · Omega Inc',
  },
  {
    id: 'omega-account',
    label: 'Omega Inc',
    subtitle: 'Account',
  },
]

type AddTabModalProps = {
  onClose: () => void
  onAddTab: (tab: AddedTabPayload) => void
}

export function AddTabModal({ onClose, onAddTab }: AddTabModalProps) {
  const [step, setStep] = useState<'apps' | 'salesforce'>('apps')

  /*
   * Lock document scroll while the modal is open and trap Escape to
   * close — mirrors the Salesforce record task-module modal so the
   * UX is consistent across all dialog surfaces in the prototype.
   */
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 px-4 py-6 backdrop-blur-[2px]"
      role="presentation"
      onClick={onClose}
      data-name="AddTabModal / backdrop"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={step === 'apps' ? 'Add a tab' : 'Search Salesforce Records'}
        className={`flex max-h-[min(720px,90vh)] w-full ${
          step === 'apps' ? 'max-w-[920px]' : 'max-w-[600px]'
        } flex-col overflow-hidden rounded-lg bg-white shadow-[0_24px_48px_rgb(0_0_0/0.32),0_0_0_1px_rgb(0_0_0/0.08)]`}
        onClick={(event) => event.stopPropagation()}
        data-name="AddTabModal / dialog"
      >
        {step === 'apps' ? (
          <AppsGridStep
            onSelectSalesforce={() => setStep('salesforce')}
            onClose={onClose}
            onAddOmegaOpportunity={() => {
              onAddTab({
                recordId: 'omega-opportunity',
                label: 'Omega, Inc — Upgrade',
              })
              onClose()
            }}
          />
        ) : (
          <SalesforceRecordsStep
            onBack={() => setStep('apps')}
            onClose={onClose}
            onSave={(payload) => {
              onAddTab(payload)
              onClose()
            }}
          />
        )}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Step 1 — Apps grid                                                          */
/* -------------------------------------------------------------------------- */

/**
 * Decorative "Built for your org" placeholder names — mirror the
 * Salesforce subdomain pattern a real tenant would publish so the
 * org-app grid reads as a believable set of installed connectors.
 * 7 entries (paired with the leading Omega Opportunity hero card)
 * fill out a 2-column × 4-row grid.  None are wired: each is a
 * non-interactive `OrgAppCard` placeholder.
 */
const ORG_APPS = [
  'FCanary',
  'UPG',
  'Internal',
  'FSTMFB',
  'FScrt01',
  'FPerf',
  'FProd',
]

function AppsGridStep({
  onSelectSalesforce,
  onClose,
  onAddOmegaOpportunity,
}: {
  onSelectSalesforce: () => void
  onClose: () => void
  /**
   * Click handler fired when the user picks the "Omega, Inc —
   * Upgrade" Opportunity card in the "Built for your org" section.
   * Hands the same `AddedTabPayload` shape the Salesforce-records
   * step would have produced (recordId + label) up to the parent
   * `AddTabModal`, which closes the dialog and commits a new
   * `'custom-opportunity'` channel tab — the user no longer has
   * to walk through the search step to pin the Omega Upgrade
   * record.
   */
  onAddOmegaOpportunity: () => void
}) {
  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto bg-white px-6 pt-6 pb-4">
        <SearchInputRow />

        <div className="mt-6 grid grid-cols-8 gap-3">
          <AppTile
            label="Salesforce"
            icon={
              <img
                src={sfConnectorAppIcon}
                alt=""
                aria-hidden
                className="size-9 object-contain"
              />
            }
            onClick={onSelectSalesforce}
          />
          <AppTile label="Word" icon={<BrandLetter letter="W" color="#2b579a" />} />
          <AppTile
            label="Planner"
            icon={<BrandPlannerGlyph />}
          />
          <AppTile label="OneNote" icon={<BrandLetter letter="N" color="#7719aa" />} />
          <AppTile label="Whiteboard" icon={<BrandWhiteboardGlyph />} />
          <AppTile label="Teams Store" icon={<BrandTeamsStoreGlyph />} />
          <AppTile label="PDF" icon={<BrandPdfGlyph />} />
          <AppTile
            label="See all"
            icon={
              <GridDots20Regular className="size-7 text-teams-text-primary" />
            }
          />
        </div>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-teams-border-subtle" />
          <p className="text-[13px] font-semibold leading-5 text-teams-text-primary">
            Add a new app
          </p>
          <div className="h-px flex-1 bg-teams-border-subtle" />
        </div>

        <SectionHeader title="Built for your org" />
        <div className="mt-2 grid grid-cols-2 gap-3">
          {/*
            Hero card pre-bound to the channel's pinned record
            (Omega Inc — Upgrade Opportunity).  Clicking commits
            the tab via `onAddOmegaOpportunity` (which fires the
            parent's `onAddTab` with the canonical Opportunity
            payload and closes the modal), so the demo can pin
            the Opportunity-view custom tab in one click — no
            need to walk through the search-records step.
          */}
          <OmegaOpportunityCard onClick={onAddOmegaOpportunity} />
          {/*
            Decorative org-app placeholders — restore the
            Microsoft-Teams "Built for your org" feel by filling
            the grid out alongside the hero Opportunity card.
            None of these are wired: clicking is a no-op since
            the prototype only pins the Omega Opportunity record.
            Names mirror the Salesforce subdomain pattern the
            seller's tenant publishes so the cards read as real
            connector installs.
          */}
          {ORG_APPS.map((name) => (
            <OrgAppCard
              key={name}
              name={`${name} - Salesforce`}
              description="Mention Salesforce records in Microsoft Teams chats and channels."
            />
          ))}
        </div>

        <div className="mt-6">
          <SectionHeader title="Agents we love" />
          <div className="mt-2 grid grid-cols-2 gap-3">
            <AgentCard
              name="Asana"
              description="Turn conversations into action items in Asana to keep work moving."
              swatchColor="#f06a6a"
              initial="A"
            />
            <AgentCard
              name="Dropbox"
              description="Share files and upload content to Dropbox without leaving Teams."
              swatchColor="#0061ff"
              initial="D"
            />
          </div>
        </div>
      </div>

      <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-teams-border-subtle bg-white px-6 py-3">
        <button
          type="button"
          className="inline-flex items-center gap-2 text-[13px] leading-5 text-teams-text-primary hover:underline"
        >
          <span aria-hidden className="grid size-5 place-items-center text-teams-text-secondary">
            <ManageAppsGlyph />
          </span>
          Manage your apps
        </button>
        <div className="flex items-center gap-2">
          <Button appearance="secondary" onClick={onClose}>
            Close
          </Button>
          <Button appearance="primary">Get more apps</Button>
        </div>
      </footer>
    </>
  )
}

function SearchInputRow() {
  return (
    <div className="relative">
      <input
        type="text"
        placeholder="Search for apps"
        aria-label="Search for apps"
        className="h-10 w-full rounded-md border border-teams-border-subtle bg-teams-surface px-3 pr-10 text-[14px] leading-5 text-teams-text-primary outline-none placeholder:text-teams-text-secondary focus:border-teams-brand"
      />
      <Search16Regular
        className="pointer-events-none absolute right-3 top-1/2 size-5 -translate-y-1/2 text-teams-text-secondary"
        aria-hidden
      />
    </div>
  )
}

function AppTile({
  label,
  icon,
  onClick,
}: {
  label: string
  icon: ReactNode
  onClick?: () => void
}) {
  const Wrapper = onClick ? 'button' : 'div'
  const wrapperProps = onClick
    ? { type: 'button' as const, onClick, 'aria-label': `Add ${label} tab` }
    : { 'aria-hidden': true }
  return (
    <Wrapper
      {...wrapperProps}
      className={`flex flex-col items-center gap-2 rounded-md px-2 py-2 text-center ${
        onClick
          ? 'cursor-pointer hover:bg-teams-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand'
          : 'cursor-default'
      }`}
    >
      <div className="grid size-14 place-items-center rounded-md border border-teams-border-subtle bg-white">
        {icon}
      </div>
      <span className="truncate text-[12px] leading-4 text-teams-text-primary">
        {label}
      </span>
    </Wrapper>
  )
}

function BrandLetter({ letter, color }: { letter: string; color: string }) {
  return (
    <span
      className="grid size-9 place-items-center rounded-sm text-[20px] font-bold leading-none text-white"
      style={{ backgroundColor: color }}
      aria-hidden
    >
      {letter}
    </span>
  )
}

function BrandPlannerGlyph() {
  return (
    <span
      aria-hidden
      className="grid size-9 place-items-center rounded-sm"
      style={{
        background:
          'linear-gradient(135deg, #7b83eb 0%, #5b5fc7 45%, #b4009e 100%)',
      }}
    >
      <span className="text-[20px] font-bold leading-none text-white">P</span>
    </span>
  )
}

function BrandWhiteboardGlyph() {
  return (
    <span
      aria-hidden
      className="grid size-9 place-items-center rounded-sm bg-[#1e6ad4] text-white"
    >
      <svg viewBox="0 0 20 20" className="size-5" fill="none">
        <path
          d="M3 5h14v8H3z M6 9l2 2 4-4"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}

function BrandTeamsStoreGlyph() {
  return (
    <span
      aria-hidden
      className="grid size-9 place-items-center rounded-sm bg-[#5b5fc7] text-white"
    >
      <svg viewBox="0 0 20 20" className="size-5" fill="none">
        <rect x="3" y="3" width="6" height="6" rx="1" fill="currentColor" />
        <rect x="11" y="3" width="6" height="6" rx="1" fill="currentColor" />
        <rect x="3" y="11" width="6" height="6" rx="1" fill="currentColor" />
        <path
          d="M11 14l2 2 4-4"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}

function BrandPdfGlyph() {
  return (
    <span
      aria-hidden
      className="grid size-9 place-items-center rounded-sm bg-[#e44a3c]"
    >
      <span className="text-[11px] font-bold leading-none text-white">PDF</span>
    </span>
  )
}

function ManageAppsGlyph() {
  return (
    <svg viewBox="0 0 20 20" className="size-4" fill="none" aria-hidden>
      <rect
        x="3"
        y="4"
        width="14"
        height="12"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M3 8h14"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

function SectionHeader({ title }: { title: string }) {
  return (
    <div className="flex items-center justify-between">
      <h3 className="text-[14px] font-semibold leading-5 text-teams-text-primary">
        {title}
      </h3>
      <button
        type="button"
        className="text-[12px] font-semibold leading-4 text-teams-brand hover:underline"
      >
        See all
      </button>
    </div>
  )
}

/**
 * Decorative org-app placeholder — mirrors the visual chrome of
 * `OmegaOpportunityCard` (Salesforce connector icon + bolded
 * subdomain name + descriptive subtitle) but renders as a static
 * non-interactive card.  Used to fill out the "Built for your
 * org" grid alongside the hero Omega Opportunity card so the
 * surface reads like a typical Teams "Built for your org"
 * listing rather than a single isolated card.
 */
function OrgAppCard({
  name,
  description,
}: {
  name: string
  description: string
}) {
  return (
    <div
      className="flex items-start gap-3 rounded-md border border-teams-border-subtle bg-white px-3 py-3"
      aria-hidden
    >
      <img
        src={sfConnectorAppIcon}
        alt=""
        aria-hidden
        draggable={false}
        className="size-8 shrink-0 select-none object-contain"
      />
      <div className="min-w-0">
        <p className="truncate text-[13px] font-semibold leading-5 text-teams-text-primary">
          {name}
        </p>
        <p className="truncate text-[12px] leading-4 text-teams-text-secondary">
          {description}
        </p>
      </div>
    </div>
  )
}

/**
 * Hero "Built for your org" card pinned to the Omega upgrade
 * Opportunity. Clicking commits the tab via the parent-supplied
 * handler and closes the modal — no record-search step required.
 * Visual chrome mirrors the prior `OrgAppCard` (icon + bolded
 * title + subtitle, full-card hover tint) so the grid keeps the
 * Teams "Built for your org" affordance look while swapping the
 * payload from a static connector listing to a real record pin.
 */
function OmegaOpportunityCard({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Pin Omega, Inc — Upgrade Opportunity as a tab"
      className="flex items-start gap-3 rounded-md border border-teams-border-subtle bg-white px-3 py-3 text-left transition-colors hover:bg-teams-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
    >
      {/*
        Icon switched from the Salesforce Opportunity glyph
        (`opportunity.png`) to the Salesforce connector app
        glyph (`sfConnectorAppIcon`) at `size-8`, matching the
        sibling `OrgAppCard` placeholders in the "Built for
        your org" grid.  The grid reads as a Teams app-tile
        listing, so every tile should carry the connector
        identity rather than the record-type glyph — the
        record type still surfaces in the descriptor line below.
      */}
      <img
        src={sfConnectorAppIcon}
        alt=""
        aria-hidden
        draggable={false}
        className="size-8 shrink-0 select-none object-contain"
      />
      <div className="min-w-0">
        <p className="truncate text-[13px] font-semibold leading-5 text-teams-text-primary">
          Omega, Inc — Upgrade
        </p>
        <p className="truncate text-[12px] leading-4 text-teams-text-secondary">
          Opportunity · Omega, Inc.
        </p>
      </div>
    </button>
  )
}

function AgentCard({
  name,
  description,
  swatchColor,
  initial,
}: {
  name: string
  description: string
  swatchColor: string
  initial: string
}) {
  return (
    <div className="flex items-start gap-3 rounded-md border border-teams-border-subtle bg-white px-3 py-3 hover:bg-teams-surface">
      <span
        aria-hidden
        className="grid size-8 shrink-0 place-items-center rounded-md text-[14px] font-bold leading-none text-white"
        style={{ backgroundColor: swatchColor }}
      >
        {initial}
      </span>
      <div className="min-w-0">
        <p className="flex items-center gap-1 truncate text-[13px] font-semibold leading-5 text-teams-text-primary">
          {name}
          <span
            aria-label="AI-powered"
            className="inline-block size-3 rounded-full bg-gradient-to-br from-[#7b83eb] to-[#b4009e]"
          />
        </p>
        <p className="truncate text-[12px] leading-4 text-teams-text-secondary">
          {description}
        </p>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Step 2 — Search Salesforce Records                                          */
/* -------------------------------------------------------------------------- */

function SalesforceRecordsStep({
  onBack,
  onClose,
  onSave,
}: {
  onBack: () => void
  onClose: () => void
  onSave: (payload: AddedTabPayload) => void
}) {
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [postToChannel, setPostToChannel] = useState(true)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const filtered = RECENT_RECORDS.filter((r) =>
    r.label.toLowerCase().includes(query.toLowerCase()),
  )

  function handleSave() {
    if (!selectedId) return
    const record = RECENT_RECORDS.find((r) => r.id === selectedId)
    if (!record) return
    onSave({ recordId: record.id, label: record.label })
  }

  return (
    <>
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-teams-border-subtle bg-white px-5 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <img
            src={sfConnectorAppIcon}
            alt=""
            aria-hidden
            className="size-6 object-contain"
          />
          <p className="text-[14px] font-semibold leading-5 text-teams-text-primary">
            Salesforce
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="text-[13px] font-semibold leading-5 text-teams-brand hover:underline"
          >
            About
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-7 place-items-center rounded border border-teams-border-subtle text-teams-text-secondary hover:bg-teams-surface"
          >
            <Dismiss20Regular className="size-4" aria-hidden />
          </button>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto bg-white px-5 pt-4 pb-2">
        <h2 className="text-[16px] font-bold leading-6 text-teams-text-primary">
          Search Salesforce Records
        </h2>
        <p className="mt-1 text-[13px] leading-5 text-teams-text-secondary">
          Search or pick a Salesforce record you've recently used to pin it as a
          custom tab.
        </p>

        <div className="relative mt-3">
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            type="text"
            placeholder=""
            aria-label="Search Salesforce records"
            className="h-12 w-full rounded-md border border-teams-border-subtle bg-white px-3 pr-10 text-[14px] leading-5 text-teams-text-primary outline-none focus:border-teams-brand"
          />
          <Search16Regular
            className="pointer-events-none absolute right-3 top-1/2 size-5 -translate-y-1/2 text-teams-text-secondary"
            aria-hidden
          />
        </div>

        <p className="mt-4 text-[13px] font-bold leading-5 text-teams-text-primary">
          Recent Records
        </p>
        <ul className="mt-2 flex flex-col">
          {filtered.length === 0 ? (
            <li className="px-2 py-6 text-center text-[12px] leading-4 text-teams-text-secondary">
              No matches.
            </li>
          ) : (
            filtered.map((record) => {
              const selected = selectedId === record.id
              return (
                <li key={record.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(record.id)}
                    aria-pressed={selected}
                    className={`flex w-full items-center gap-3 rounded-md px-2 py-2 text-left transition-colors ${
                      selected
                        ? 'bg-teams-brand-tint ring-1 ring-inset ring-teams-brand/40'
                        : 'hover:bg-teams-surface'
                    }`}
                  >
                    <img
                      src={sfConnectorAppIcon}
                      alt=""
                      aria-hidden
                      className="size-7 shrink-0 object-contain"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-semibold leading-5 text-teams-text-primary">
                        {record.label}
                      </p>
                      <p className="truncate text-[12px] leading-4 text-teams-text-secondary">
                        {record.subtitle}
                      </p>
                    </div>
                  </button>
                </li>
              )
            })
          )}
        </ul>
      </div>

      <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-teams-border-subtle bg-white px-5 py-3">
        <button
          type="button"
          onClick={() => setPostToChannel((v) => !v)}
          aria-pressed={postToChannel}
          className="inline-flex items-center gap-2 text-[13px] leading-5 text-teams-text-primary hover:opacity-90"
        >
          {postToChannel ? (
            <CheckboxChecked20Filled
              className="size-5 text-teams-brand"
              aria-hidden
            />
          ) : (
            <CheckboxUnchecked20Regular
              className="size-5 text-teams-text-secondary"
              aria-hidden
            />
          )}
          Post to the channel about this tab
        </button>
        <div className="flex items-center gap-2">
          <Button appearance="secondary" onClick={onBack}>
            Back
          </Button>
          <Button
            appearance="primary"
            disabled={!selectedId}
            onClick={handleSave}
          >
            Save
          </Button>
        </div>
      </footer>
    </>
  )
}

/* -------------------------------------------------------------------------- */
/* Trigger affordance — `+` button rendered after the static tab strip        */
/* -------------------------------------------------------------------------- */

/**
 * Inline `+` button used by the Omega channel header to open the
 * `AddTabModal`. Mirrors the Teams-native "Add a tab" affordance:
 * a square button with a thin border that lifts on hover and shows
 * a tooltip identifying the action.
 */
export function AddTabButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Add a tab"
      title="Add a tab"
      /*
        Visual treatment unified with the other two "add tab"
        affordances on the canvas — `IconAddTab` in
        ChatConversationHeader and the Salesforce app strip's "+"
        trigger.  All three now render the same outlined-square-
        with-plus inline SVG in `currentColor`, wrapped in a
        `size-8` flex cell using the shared `text-teams-icon`
        token.  Bordered-square chrome (border / white bg / px /
        py) is dropped so the icon reads as an icon rather than a
        button-shaped pill.  `self-center` keeps the icon
        vertically centred in the 52px channel header strip.
      */
      className="group inline-flex size-8 shrink-0 items-center justify-center self-center text-teams-icon transition-colors hover:text-teams-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
    >
      <svg className="size-[18px]" viewBox="0 0 20 20" fill="none" aria-hidden>
        <rect x="3.5" y="3.5" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="1.35" />
        <path d="M10 7v6M7 10h6" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
      </svg>
    </button>
  )
}
