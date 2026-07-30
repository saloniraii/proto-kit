/**
 * "Search Salesforce Records" modal used by the GA + Post-GA
 * "Record Mention" scripted flow (see {@link recordMentionScene}).
 *
 * Pixel-ported from the reference `Record_Mention_2_Search` +
 * `Record_Mention_3_Search_results` attachments.  Anatomy:
 *
 *   ┌──────────────────────────────────────────────────────────┐
 *   │  ☁ Salesforce · Search for a record            ✕         │
 *   ├──────────────────────────────────────────────────────────┤
 *   │  Search Salesforce Records                               │
 *   │  <description copy>                                      │
 *   │  ┌────────────────────────────────────────────────────┐  │
 *   │  │ ⓘ  <privacy info banner>                          │  │
 *   │  └────────────────────────────────────────────────────┘  │
 *   │  ┌────────────────────────────────────────────────────┐  │
 *   │  │ [All Types ▾] <query>                    🔍       │  │
 *   │  └────────────────────────────────────────────────────┘  │
 *   │  No results found  (red — only when query has no match)  │
 *   │                                                          │
 *   │  Recent Records                                          │
 *   │   • [icon] Omega, Inc. — July26 Business    ⦿  (opp)   │
 *   │   • [icon] Assurity — New Business          ○  (opp)   │
 *   │   • [icon] Omega, Inc.                      ○  (acct)  │
 *   │   • [icon] Northwind Foods                  ○  (acct)  │
 *   │   • [icon] Jane Smith                       ○  (cont)  │
 *   │   • [icon] Darla Rio                        ○  (cont)  │
 *   │   • [icon] Victor Lead                      ○  (lead)  │
 *   │   • [icon] Megan Hawkins                    ○  (lead)  │
 *   ├──────────────────────────────────────────────────────────┤
 *   │                              [Cancel] [Mention Record]   │
 *   └──────────────────────────────────────────────────────────┘
 *
 * Only the `omega-jul26` row is wired to the parent's mention
 * handler with a real Salesforce Opportunity payload (the Omega
 * Inc — Upgrade record).  Selecting any other row still enables
 * "Mention Record", but on Save the parent falls back to a same-
 * shape stub carrying the picked row's name so the demo still
 * lands a mention bubble regardless of which record the seller
 * picks.  The canonical demo path selects the Omega opportunity
 * so the sent bubble matches the reference `Record_Mention_5_
 * Sent` attachment.
 *
 * Type filter — left-anchored chip in the search bar opens a
 * dropdown of {All Types · Accounts · Opportunities · Contacts
 * · Leads}.  Selection narrows the Recent Records list to the
 * chosen type (empty list falls back to "No records" copy).
 * The chip's icon + label reflects the current filter (building
 * glyph for All Types + each canonical record type's per-type
 * PNG when narrowed).
 *
 * Closes on backdrop click / Escape / Cancel / after a successful
 * Mention Record commit.
 */

import { useEffect, useRef, useState } from 'react'
import { Button } from '@fluentui/react-components'
import {
  ChevronDown12Regular,
  Dismiss20Regular,
  Info20Regular,
  Search16Regular,
} from '@fluentui/react-icons'
import sfConnectorAppIcon from '../assets/salesforce/sf-connector-app-icon.png'
import accountIconUrl from '../assets/salesforce/account.png'
import contactIconUrl from '../assets/salesforce/contact.png'
import leadIconUrl from '../assets/salesforce/lead.png'
import opportunityIconUrl from '../assets/salesforce/opportunity.png'
import type { SalesforceOpportunityCard } from './chatTypes'

/**
 * Canonical Omega opportunity attached to the Beth Davies chat
 * when the seller picks the `*Omega, Inc. — July26 Business` row
 * and clicks Mention Record.  Same shape + fields as the NW
 * Sales channel's `OMEGA_OPPORTUNITY` payload so the record reads
 * as a mirror of the record surfaces already shipped elsewhere
 * (Sales tab listview / channel unfurl / right-rail panel).
 * Amount / Close Date / Probability match the reference sent
 * bubble in `Record_Mention_5_Sent`.
 */
export const RECORD_MENTION_OMEGA_OPPORTUNITY: SalesforceOpportunityCard = {
  id: 'O-OMEGA-JUL26',
  name: '*Omega, Inc. — July26 Business',
  account: 'Omega, Inc.',
  accountUrl: 'https://salesforce.com/account/A-OMEGA',
  stage: 'Prospecting',
  amount: '$1,350,000.00',
  closeDate: 'Nov 12, 2026',
  type: 'Existing Business — Expansion',
  probability: '75%',
  forecastCategory: 'Commit',
  owner: 'Alex McKinney',
  ownerUrl: 'https://salesforce.com/user/alex-mckinney',
  source: 'Account Plan — Upgrade Path',
  nextStep: 'Confirm budget with finance + finalise proposal.',
  createdAt: 'Today, 9:05 AM',
  url: 'https://salesforce.com/opportunity/O-OMEGA-JUL26',
}

/**
 * Recent Records roster — the "shared prior" catalogue rendered
 * in the modal's default state and filtered by the type-filter
 * chip.  Kept intentionally broad (2 accounts / 2 opportunities /
 * 2 contacts / 2 leads) so every branch of the type-filter
 * dropdown has something to show.  Only the Omega opportunity
 * row is wired to a full `SalesforceOpportunityCard` payload —
 * every other row falls back to a same-shape stub on Mention
 * Record (see `handleMention` below).
 */
type RecordKind = 'account' | 'opportunity' | 'contact' | 'lead'
type RecentRecord = {
  id: string
  name: string
  kind: RecordKind
  subtitle?: string
}

const RECENT_RECORDS: RecentRecord[] = [
  {
    id: 'omega-jul26',
    name: '*Omega, Inc. — July26 Business',
    kind: 'opportunity',
    subtitle: 'Opportunity · Omega, Inc.',
  },
  {
    id: 'assurity-new-business',
    name: 'Assurity — New Business',
    kind: 'opportunity',
    subtitle: 'Opportunity · Assurity, Inc.',
  },
  {
    id: 'omega-account',
    name: 'Omega, Inc.',
    kind: 'account',
    subtitle: 'Account · Enterprise',
  },
  {
    id: 'northwind-account',
    name: 'Northwind Foods',
    kind: 'account',
    subtitle: 'Account · Mid-market',
  },
  {
    id: 'jane-smith',
    name: 'Jane Smith',
    kind: 'contact',
    subtitle: 'Contact · Acme, Inc.',
  },
  {
    id: 'darla-rio',
    name: 'Darla Rio',
    kind: 'contact',
    subtitle: 'Contact · Northwind Foods',
  },
  {
    id: 'victor-lead',
    name: 'Victor Chen',
    kind: 'lead',
    subtitle: 'Lead · Pinnacle Foods',
  },
  {
    id: 'megan-hawkins',
    name: 'Megan Hawkins',
    kind: 'lead',
    subtitle: 'Lead · Assurity, Inc.',
  },
]

/**
 * Type filter values surfaced in the search chip's dropdown.
 * Kept as a discriminated union of string literals so the
 * `RecordKind`s in `RECENT_RECORDS` narrow directly against the
 * chip's current value.
 */
type TypeFilter = 'all' | RecordKind

const TYPE_FILTER_LABELS: Record<TypeFilter, string> = {
  all: 'All Types',
  account: 'Accounts',
  opportunity: 'Opportunities',
  contact: 'Contacts',
  lead: 'Leads',
}

const TYPE_FILTER_OPTIONS: Array<{ id: TypeFilter; label: string }> = [
  { id: 'all', label: TYPE_FILTER_LABELS.all },
  { id: 'account', label: TYPE_FILTER_LABELS.account },
  { id: 'opportunity', label: TYPE_FILTER_LABELS.opportunity },
  { id: 'contact', label: TYPE_FILTER_LABELS.contact },
  { id: 'lead', label: TYPE_FILTER_LABELS.lead },
]

type Props = {
  onClose: () => void
  /**
   * Fires when the seller clicks the primary `Mention Record`
   * CTA with a record selected.  The parent uses the returned
   * opportunity payload to attach the record to the composer
   * (see {@link ChatMainStage}'s record-mention orchestration).
   */
  onMention: (record: SalesforceOpportunityCard) => void
}

export function RecordMentionSearchModal({ onClose, onMention }: Props) {
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all')
  const [typeFilterOpen, setTypeFilterOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const typeFilterRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        if (typeFilterOpen) {
          setTypeFilterOpen(false)
        } else {
          onClose()
        }
      }
    }
    document.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose, typeFilterOpen])

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  /*
   * Click-outside closes the type-filter dropdown without
   * dismissing the whole modal — the ref covers just the
   * chip + dropdown wrapper so clicks anywhere else in the
   * modal (search input, Recent Records list, footer) close
   * the popover before their own handler runs.
   */
  useEffect(() => {
    if (!typeFilterOpen) return
    function onPointerDown(event: MouseEvent) {
      const el = typeFilterRef.current
      if (!el) return
      if (!el.contains(event.target as Node)) {
        setTypeFilterOpen(false)
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [typeFilterOpen])

  /*
   * Two-stage narrowing on the Recent Records list:
   *   1. `typeFilter` drops every row whose `kind` doesn't
   *      match (unless the filter is `'all'` — in which case
   *      the full roster stays visible).
   *   2. Free-text `query` further filters by case-insensitive
   *      substring match against `name`.
   *
   * When the filtered list is empty AND the seller has typed
   * something into the search box, `showNoResults` fires the
   * inline red-border + "No results found" copy (matches the
   * reference `Record_Mention_3_Search_results`).  An empty
   * filter-only result (query blank, but no records of the
   * chosen type — impossible with the current fixed roster
   * but safe against future roster edits) falls back to a
   * softer "No records to show" copy inside the list body.
   */
  const filteredByType = RECENT_RECORDS.filter((record) =>
    typeFilter === 'all' ? true : record.kind === typeFilter,
  )
  const trimmedQuery = query.trim().toLowerCase()
  const filteredRecords = filteredByType.filter((record) =>
    trimmedQuery.length === 0
      ? true
      : record.name.toLowerCase().includes(trimmedQuery),
  )
  const showNoResults = trimmedQuery.length > 0 && filteredRecords.length === 0

  /*
   * If the currently-selected record falls out of scope
   * (seller flipped the type filter to a different kind, or
   * typed a query that no longer matches the selection),
   * clear the selection so the `Mention Record` CTA correctly
   * disables and the row's radio dot doesn't render on a row
   * that's no longer in view.
   */
  useEffect(() => {
    if (selectedId && !filteredRecords.some((r) => r.id === selectedId)) {
      setSelectedId(null)
    }
  }, [filteredRecords, selectedId])

  function handleMention() {
    if (!selectedId) return
    const record = RECENT_RECORDS.find((r) => r.id === selectedId)
    if (!record) return
    /*
      Canonical demo path — Omega opportunity resolves to the
      full Salesforce Opportunity payload; every other Recent
      record falls back to the same payload but with the visible
      name swapped so the sent bubble still lands intact even if
      the seller clicks a non-canonical row.  Keeps the demo
      hands-off if the reviewer wanders off script.
    */
    if (record.id === 'omega-jul26') {
      onMention(RECORD_MENTION_OMEGA_OPPORTUNITY)
    } else {
      onMention({ ...RECORD_MENTION_OMEGA_OPPORTUNITY, name: record.name })
    }
  }

  return (
    <div
      /*
        Full-viewport backdrop.  `z-50` layers above the sibling
        {@link RecordMentionAppPickerOverlay} (`z-40`) so the
        seller sees this modal as the next forward step in the
        picker → search choreography.
      */
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-6 backdrop-blur-[2px]"
      role="presentation"
      onClick={onClose}
      data-name="RecordMentionSearchModal / backdrop"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search Salesforce Records"
        className="flex max-h-[min(720px,90vh)] w-full max-w-[640px] flex-col overflow-hidden rounded-lg bg-white shadow-[0_24px_48px_rgb(0_0_0/0.32),0_0_0_1px_rgb(0_0_0/0.08)]"
        onClick={(event) => event.stopPropagation()}
        data-name="RecordMentionSearchModal / dialog"
      >
        <header className="flex shrink-0 items-start justify-between gap-3 px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <img
              src={sfConnectorAppIcon}
              alt=""
              aria-hidden
              className="size-8 shrink-0 object-contain"
            />
            <div className="min-w-0">
              <p className="text-[15px] font-semibold leading-5 text-teams-text-primary">
                Salesforce
              </p>
              <p className="text-[13px] leading-4 text-teams-text-secondary">
                Search for a record
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-7 place-items-center rounded text-teams-text-secondary hover:bg-teams-surface"
          >
            <Dismiss20Regular className="size-5" aria-hidden />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto bg-white px-5 pt-2 pb-4">
          <h2 className="text-[17px] font-bold leading-6 text-teams-text-primary">
            Search Salesforce Records
          </h2>
          <p className="mt-1 text-[13px] leading-5 text-teams-text-secondary">
            Search or pick a Salesforce record you've recently used to mention it in the conversation.
          </p>

          {/*
            Privacy info banner — always visible per the
            `Record_Mention_3_Search_results` reference.  Reads
            as a soft "here's what mentioning does" callout so
            the seller doesn't accidentally share a private
            record with the chat participant without context.
          */}
          <div className="mt-4 flex items-start gap-3 rounded-md border border-teams-border-subtle bg-teams-surface px-3 py-2">
            <Info20Regular
              className="mt-0.5 size-5 shrink-0 text-teams-text-secondary"
              aria-hidden
            />
            <p className="text-[12px] leading-4 text-teams-text-secondary">
              When you mention Salesforce records, you can reveal details that aren't otherwise
              available to people. To maintain data privacy, talk to your Salesforce admin about
              updating the Microsoft Teams record mention settings.
            </p>
          </div>

          {/*
            Search input row — left-anchored type-filter chip
            (opens a dropdown of {All Types · Accounts ·
            Opportunities · Contacts · Leads} that narrows the
            Recent Records list below) + free-text query +
            trailing search glyph.  Border flips to red when
            `showNoResults` fires so the no-match state is
            visually cohesive with the "No results found" copy
            painted below.
          */}
          <div
            className={`relative mt-4 flex h-11 items-center gap-2 rounded-md border bg-white pl-2 pr-3 focus-within:border-teams-brand ${
              showNoResults ? 'border-[#d13438]' : 'border-teams-border-subtle'
            }`}
          >
            <div ref={typeFilterRef} className="relative shrink-0">
              <button
                type="button"
                aria-label={`Filter by record type · ${TYPE_FILTER_LABELS[typeFilter]}`}
                aria-haspopup="listbox"
                aria-expanded={typeFilterOpen}
                onClick={() => setTypeFilterOpen((v) => !v)}
                className={`inline-flex h-7 items-center gap-1 rounded-md px-1.5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand ${
                  typeFilter === 'all'
                    ? 'bg-teams-brand-tint text-teams-brand'
                    : 'bg-teams-brand-tint text-teams-brand'
                }`}
              >
                <TypeFilterGlyph kind={typeFilter} />
                <ChevronDown12Regular className="size-3 text-teams-brand" aria-hidden />
              </button>
              {typeFilterOpen ? (
                <ul
                  role="listbox"
                  aria-label="Filter Recent Records by type"
                  className="absolute left-0 top-full z-10 mt-1 min-w-[172px] overflow-hidden rounded-md border border-teams-border-subtle bg-white py-1 shadow-[0_8px_20px_rgb(0_0_0/0.15),0_0_0_1px_rgb(0_0_0/0.04)]"
                >
                  {TYPE_FILTER_OPTIONS.map((option) => {
                    const active = option.id === typeFilter
                    return (
                      <li key={option.id}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={active}
                          onClick={() => {
                            setTypeFilter(option.id)
                            setTypeFilterOpen(false)
                          }}
                          className={`flex w-full items-center gap-2 px-3 py-2 text-left text-[13px] leading-5 transition-colors ${
                            active
                              ? 'bg-teams-brand-tint text-teams-brand font-semibold'
                              : 'text-teams-text-primary hover:bg-teams-surface'
                          }`}
                        >
                          <span className="grid size-5 shrink-0 place-items-center">
                            <TypeFilterGlyph kind={option.id} />
                          </span>
                          <span className="min-w-0 truncate">{option.label}</span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              ) : null}
            </div>
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              type="text"
              placeholder=""
              aria-label="Search Salesforce records"
              className="min-w-0 flex-1 border-0 bg-transparent text-[14px] leading-5 text-teams-text-primary outline-none placeholder:text-teams-text-secondary"
            />
            <Search16Regular
              className="pointer-events-none shrink-0 size-4 text-teams-text-secondary"
              aria-hidden
            />
          </div>

          {showNoResults ? (
            <p className="mt-2 text-[13px] leading-5 text-[#d13438]">No results found</p>
          ) : null}

          <p className="mt-5 text-[13px] font-bold leading-5 text-teams-text-primary">
            Recent Records
          </p>

          <ul className="mt-2 flex flex-col">
            {filteredRecords.length === 0 ? (
              <li className="px-2 py-6 text-center text-[12px] leading-4 text-teams-text-secondary">
                No records to show.
              </li>
            ) : (
              filteredRecords.map((record) => {
                const selected = selectedId === record.id
                return (
                  <li key={record.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(record.id)}
                      aria-pressed={selected}
                      className={`flex w-full items-center gap-3 rounded-md px-2 py-2 text-left transition-colors ${
                        selected ? 'bg-teams-brand-tint' : 'hover:bg-teams-surface'
                      }`}
                    >
                      <RecordAvatar kind={record.kind} />
                      <span className="min-w-0 flex-1 truncate text-[14px] leading-5 text-teams-text-primary">
                        {record.name}
                      </span>
                      <span
                        aria-hidden
                        className={`grid size-5 shrink-0 place-items-center rounded-full border-2 ${
                          selected ? 'border-teams-brand' : 'border-teams-border-subtle'
                        }`}
                      >
                        {selected ? (
                          <span className="block size-2.5 rounded-full bg-teams-brand" />
                        ) : null}
                      </span>
                    </button>
                  </li>
                )
              })
            )}
          </ul>
        </div>

        <footer className="flex shrink-0 items-center justify-end gap-2 border-t border-teams-border-subtle bg-white px-5 py-3">
          <Button appearance="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            appearance="primary"
            disabled={!selectedId}
            onClick={handleMention}
          >
            Mention Record
          </Button>
        </footer>
      </div>
    </div>
  )
}

/**
 * Per-record-type avatar — 32×32 tinted chip carrying the
 * canonical Salesforce record-type PNG glyph (opportunity crown,
 * account building, contact figure, lead figure w/ star).  Same
 * asset set the SF app record-detail cards
 * ({@link AgentforceOpportunityRecordDetailCard}) + tab-pin
 * modal ({@link AddTabModal}) use, so every record surface in
 * the prototype reads with the same Salesforce record-type
 * vocabulary at a glance.
 *
 * Prior chrome was a hand-authored teal starburst (contact +
 * lead) / orange crown (opportunity) — swapped Jul 12 late-late-
 * evening to the shipped PNG assets so the modal matches the
 * reference `Record_Mention_3_Search_results` attachment.
 */
function RecordAvatar({ kind }: { kind: RecordKind }) {
  const iconSrc = RECORD_KIND_ICON[kind]
  const alt = RECORD_KIND_LABEL_SINGULAR[kind]
  return (
    <span
      aria-hidden
      className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-md bg-white"
    >
      <img
        src={iconSrc}
        alt=""
        aria-label={alt}
        draggable={false}
        className="size-8 select-none object-contain"
      />
    </span>
  )
}

/**
 * Small inline glyph used inside the type-filter chip + the
 * dropdown option rows.  Different from {@link RecordAvatar}
 * on purpose — the search-chip glyph is a 16px monochrome
 * building-block that reads well at chip scale.  For the
 * per-type filters we route through the same PNG the
 * {@link RecordAvatar} uses so both places share the
 * canonical Salesforce record-type vocabulary.  For the
 * default "All Types" chip we render an inline building SVG
 * (kept from the prior always-Accounts chip chrome) so the
 * chip has a static baseline glyph before the seller narrows.
 */
function TypeFilterGlyph({ kind }: { kind: TypeFilter }) {
  if (kind === 'all') {
    return (
      <svg
        viewBox="0 0 20 20"
        className="size-4 text-teams-brand"
        fill="currentColor"
        aria-hidden
      >
        <path d="M4 3h9v14H4V3zm10 5h3v9h-3V8zM6 5h2v2H6V5zm3 0h2v2H9V5zM6 8h2v2H6V8zm3 0h2v2H9V8zM6 11h2v2H6v-2zm3 0h2v2H9v-2zM6 14h5v2H6v-2z" />
      </svg>
    )
  }
  return (
    <img
      src={RECORD_KIND_ICON[kind]}
      alt=""
      aria-hidden
      draggable={false}
      className="size-4 shrink-0 select-none object-contain"
    />
  )
}

const RECORD_KIND_ICON: Record<RecordKind, string> = {
  account: accountIconUrl,
  opportunity: opportunityIconUrl,
  contact: contactIconUrl,
  lead: leadIconUrl,
}

const RECORD_KIND_LABEL_SINGULAR: Record<RecordKind, string> = {
  account: 'Account',
  opportunity: 'Opportunity',
  contact: 'Contact',
  lead: 'Lead',
}
