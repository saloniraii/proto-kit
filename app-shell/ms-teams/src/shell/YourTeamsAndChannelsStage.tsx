/**
 * "Your teams and channels" main-stage view.
 *
 * Routed when the user clicks "See all your Teams" at the bottom of
 * the Channels section in the Chat primary rail. Mirrors the
 * Microsoft Teams "Your teams and channels" admin page:
 *
 *   ┌─────────────────────────────────────────────────────────────┐
 *   │ Your teams and channels   Teams · Pending · Analytics      │
 *   │                                            + Create team ▾  │
 *   │ ( All ) Teams you own  3 more ▾  Sort: A-Z ▾  [search]      │
 *   │ ─────────────────────────────────────────────────────────── │
 *   │ ▒ Omega - Deal room     Private · 12 people · 1 ch  Owner   │
 *   │ ▒ sfdcmsft              Public  ·  0 people · 2 ch  Member  │
 *   └─────────────────────────────────────────────────────────────┘
 *
 * All data is hardcoded for the prototype demo.
 */

import { useState } from 'react'
import {
  ChevronDown16Regular,
  PeopleTeam20Regular,
  Search20Regular,
} from '@fluentui/react-icons'

type TeamRow = {
  id: string
  name: string
  visibility: 'Private' | 'Public'
  peopleCount: number
  channelCount: number
  description: string
  role: 'Owner' | 'Member'
}

const TEAM_ROWS: TeamRow[] = [
  {
    id: 'omega',
    name: 'Omega - Deal room',
    visibility: 'Private',
    peopleCount: 12,
    channelCount: 1,
    description: 'Omega - Deal room',
    role: 'Owner',
  },
  {
    id: 'sfdcmsft',
    name: 'sfdcmsft',
    visibility: 'Public',
    peopleCount: 0,
    channelCount: 2,
    description: 'sfdcmsft',
    role: 'Member',
  },
]

type Tab = 'teams' | 'pending' | 'analytics'

export function YourTeamsAndChannelsStage() {
  const [tab, setTab] = useState<Tab>('teams')
  const [filter, setFilter] = useState<'all' | 'owned'>('all')

  return (
    <main
      className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white"
      data-name="YourTeamsAndChannelsStage"
      aria-label="Your teams and channels"
    >
      <header className="flex shrink-0 items-center justify-between gap-4 border-b border-teams-border-subtle px-6 pt-5 pb-0">
        <div className="flex items-end gap-6">
          <h1 className="text-[20px] font-bold leading-7 text-[#242424]">Your teams and channels</h1>
          <nav role="tablist" aria-label="Sections" className="flex items-end gap-4">
            <TabBtn id="teams" label="Teams" active={tab === 'teams'} onClick={() => setTab('teams')} />
            <TabBtn id="pending" label="Pending invites" active={tab === 'pending'} onClick={() => setTab('pending')} />
            <TabBtn id="analytics" label="Analytics" active={tab === 'analytics'} onClick={() => setTab('analytics')} />
          </nav>
        </div>
        <CreateTeamSplitButton />
      </header>

      {tab === 'teams' ? (
        <TeamsPanel filter={filter} onFilterChange={setFilter} />
      ) : tab === 'pending' ? (
        <EmptyPanel title="Pending invites" body="You don't have any pending invites." />
      ) : (
        <EmptyPanel title="Analytics" body="Team analytics aren't wired in this prototype." />
      )}
    </main>
  )
}

/* -------------------------------------------------------------------------- */
/* Tab button                                                                 */
/* -------------------------------------------------------------------------- */

function TabBtn({
  id,
  label,
  active,
  onClick,
}: {
  id: string
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      role="tab"
      id={`tabbtn-${id}`}
      aria-selected={active}
      onClick={onClick}
      className={`relative pb-3 text-[14px] leading-5 outline-none transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand ${
        active
          ? 'font-semibold text-teams-brand'
          : 'font-normal text-teams-text-secondary hover:text-teams-text-primary'
      }`}
    >
      {label}
      {active ? (
        <span
          className="absolute right-0 -bottom-px left-0 h-[2px] rounded-full bg-teams-brand"
          aria-hidden
        />
      ) : null}
    </button>
  )
}

/* -------------------------------------------------------------------------- */
/* Create team split button                                                   */
/* -------------------------------------------------------------------------- */

function CreateTeamSplitButton() {
  return (
    <button
      type="button"
      className="mb-2 inline-flex h-8 items-center gap-1.5 rounded-md border border-[#e0e0e0] bg-white px-3 text-[13px] font-semibold leading-4 text-teams-text-primary shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-[#fafafa] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
    >
      <PeopleTeam20Regular className="size-4 text-teams-icon" aria-hidden />
      <span>Create team</span>
      <ChevronDown16Regular className="size-3 text-teams-text-secondary" aria-hidden />
    </button>
  )
}

/* -------------------------------------------------------------------------- */
/* Teams panel                                                                */
/* -------------------------------------------------------------------------- */

function TeamsPanel({
  filter,
  onFilterChange,
}: {
  filter: 'all' | 'owned'
  onFilterChange: (f: 'all' | 'owned') => void
}) {
  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-teams-border-subtle px-6 py-3">
        <FilterPill label="All" active={filter === 'all'} onClick={() => onFilterChange('all')} />
        <FilterPill
          label="Teams you own"
          active={filter === 'owned'}
          onClick={() => onFilterChange('owned')}
        />
        <button
          type="button"
          className="inline-flex h-7 items-center gap-1 rounded-full border border-[#e0e0e0] bg-white px-3 text-[12px] font-medium leading-4 text-teams-text-primary hover:bg-[#f5f5f5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
        >
          <span>3 more</span>
          <ChevronDown16Regular className="size-3 text-teams-text-secondary" aria-hidden />
        </button>
        <button
          type="button"
          className="inline-flex h-7 items-center gap-1 rounded-full px-2 text-[12px] font-medium leading-4 text-teams-text-primary hover:bg-[#f5f5f5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
        >
          <span>Sort: A-Z</span>
          <ChevronDown16Regular className="size-3 text-teams-text-secondary" aria-hidden />
        </button>
        <div className="ml-auto">
          <label htmlFor="teams-search" className="sr-only">
            Search teams
          </label>
          <div className="relative">
            <Search20Regular
              className="pointer-events-none absolute top-1/2 left-2 size-4 -translate-y-1/2 text-teams-text-secondary"
              aria-hidden
            />
            <input
              id="teams-search"
              type="search"
              placeholder="Search teams"
              className="h-7 w-[220px] rounded border border-[#e0e0e0] bg-white pr-2.5 pl-7 text-[12px] leading-4 text-teams-text-primary placeholder:text-teams-text-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
            />
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <ul role="list" className="divide-y divide-teams-border-subtle">
          {TEAM_ROWS.filter((r) => filter === 'all' || r.role === 'Owner').map((row) => (
            <li key={row.id} role="listitem">
              <TeamRowItem row={row} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function FilterPill({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex h-7 items-center rounded-full border px-3 text-[12px] font-medium leading-4 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand ${
        active
          ? 'border-teams-brand bg-[#eef0ff] text-teams-brand'
          : 'border-[#e0e0e0] bg-white text-teams-text-primary hover:bg-[#f5f5f5]'
      }`}
    >
      {label}
    </button>
  )
}

function TeamRowItem({ row }: { row: TeamRow }) {
  return (
    <button
      type="button"
      className="group flex w-full items-center gap-3 px-6 py-3 text-left transition-colors hover:bg-[#f5f5f5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teams-brand"
    >
      <span
        aria-hidden
        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#d1d1d1] text-teams-text-primary"
      >
        <PeopleTeam20Regular className="size-4" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[13px] font-semibold leading-4 text-teams-text-primary">
          {row.name}
        </span>
        <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] leading-4 text-teams-text-secondary">
          <span>{row.visibility}</span>
          <DotSeparator />
          <span>{row.peopleCount} people</span>
          <DotSeparator />
          <span>{row.channelCount} channels</span>
          <DotSeparator />
          <span className="truncate">{row.description}</span>
        </span>
      </span>
      <span className="shrink-0 text-[12px] font-medium leading-4 text-teams-text-secondary">
        {row.role}
      </span>
    </button>
  )
}

function DotSeparator() {
  return (
    <span className="inline-block size-1 rounded-full bg-[#c1c1c1]" aria-hidden />
  )
}

/* -------------------------------------------------------------------------- */
/* Empty panels                                                               */
/* -------------------------------------------------------------------------- */

function EmptyPanel({ title, body }: { title: string; body: string }) {
  return (
    <section className="flex flex-1 items-center justify-center px-6 py-12 text-center text-sm text-teams-text-secondary">
      <div>
        <p className="mb-1 font-semibold text-teams-text-primary">{title}</p>
        <p>{body}</p>
      </div>
    </section>
  )
}
