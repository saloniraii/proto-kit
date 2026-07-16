/**
 * OneDrive landing stage — replaces the legacy "Files" placeholder
 * when the rebadged OneDrive row is selected in the app rail.
 *
 * Layout mirrors the Microsoft 365 OneDrive web "Home" experience:
 *
 *   ┌────────────────┬──────────────────────────────────────────┐
 *   │ OneDrive       │ For you                                  │
 *   │  + Create      │  ┌──────────┐  ┌──────────┐              │
 *   │  Home (active) │  │ Loop p1  │  │ Loop p   │              │
 *   │  My files      │  │ recently │  │ frequent │              │
 *   │  Shared        │  │  Open    │  │  Open    │              │
 *   │  Favorites     │  └──────────┘  └──────────┘              │
 *   │  Recycle bin   │  Recent  ( All ) Word Excel PowerPoint…  │
 *   │  Browse files  │  ────────────────────────────────────    │
 *   │   People       │  Name        Opened     Owner   Activity │
 *   │   Meetings     │  Loop p 1    Yesterday  Zig …            │
 *   │   Media        │  Loop p      May 4      Zig …            │
 *   │  Quick access  │  Zig @ Work  Feb 3 ’24  Zig …            │
 *   │   sfdcmsft     │                                          │
 *   │   Omega Deal…  │                                          │
 *   │  More places…  │                                          │
 *   └────────────────┴──────────────────────────────────────────┘
 *
 * All data is hardcoded for the prototype demo — no backend wired.
 */

import { useState } from 'react'

type RecentRow = {
  id: string
  name: string
  source: string
  opened: string
  owner: string
  iconBg: string
  glyph: 'loop' | 'word'
}

const RECENT_ROWS: RecentRow[] = [
  {
    id: 'r1',
    name: 'Loop paragraph 1',
    source: 'Omega - Deal room',
    opened: 'Yesterday at 6:09 PM',
    owner: 'Zig Zebra',
    iconBg: 'bg-[#f3eafc]',
    glyph: 'loop',
  },
  {
    id: 'r2',
    name: 'Loop paragraph',
    source: 'sfdcmsft',
    opened: 'May 4',
    owner: 'Zig Zebra',
    iconBg: 'bg-[#f3eafc]',
    glyph: 'loop',
  },
  {
    id: 'r3',
    name: 'Zig @ Work',
    source: 'My Files',
    opened: 'Feb 3, 2024',
    owner: 'Zig Zebra',
    iconBg: 'bg-[#dbeaff]',
    glyph: 'word',
  },
]

const RECENT_FILTERS = ['All', 'Word', 'Excel', 'PowerPoint', 'PDF', 'More'] as const
type RecentFilter = (typeof RECENT_FILTERS)[number]

export function OneDriveStage() {
  const [activeFilter, setActiveFilter] = useState<RecentFilter>('All')
  const [activeNav, setActiveNav] = useState('home')

  return (
    <main
      className="flex min-h-0 min-w-0 flex-1 overflow-hidden bg-white"
      data-name="OneDriveStage"
      aria-label="OneDrive"
    >
      <SubRail activeId={activeNav} onSelect={setActiveNav} />
      <section className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto">
        <div className="mx-auto w-full max-w-[1080px] px-8 pt-8 pb-12">
          <ForYouSection />
          <RecentSection activeFilter={activeFilter} onFilterChange={setActiveFilter} />
        </div>
      </section>
    </main>
  )
}

/* -------------------------------------------------------------------------- */
/* Left sub-rail                                                              */
/* -------------------------------------------------------------------------- */

function SubRail({ activeId, onSelect }: { activeId: string; onSelect: (id: string) => void }) {
  return (
    <aside
      className="flex w-[224px] shrink-0 flex-col gap-1 border-r border-teams-border-subtle bg-white px-3 py-3"
      aria-label="OneDrive navigation"
    >
      <h2 className="px-2 pt-1 pb-2 text-[15px] font-semibold leading-5 text-teams-text-primary">
        OneDrive
      </h2>

      <button
        type="button"
        className="mb-2 flex h-8 items-center justify-center gap-1.5 rounded-md bg-teams-brand px-3 text-[13px] font-semibold leading-4 text-white shadow-[0_1px_2px_rgb(0_0_0/0.06)] hover:bg-[#4f53b3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
      >
        <PlusGlyph />
        <span>Create or upload</span>
      </button>

      <SubRailItem id="home" label="Home" icon={<HomeGlyph />} activeId={activeId} onSelect={onSelect} />
      <SubRailItem id="my" label="My files" icon={<FolderGlyph />} activeId={activeId} onSelect={onSelect} />
      <SubRailItem id="shared" label="Shared" icon={<PeopleGlyph />} activeId={activeId} onSelect={onSelect} />
      <SubRailItem id="fav" label="Favorites" icon={<StarGlyph />} activeId={activeId} onSelect={onSelect} />
      <SubRailItem id="recycle" label="Recycle bin" icon={<TrashGlyph />} activeId={activeId} onSelect={onSelect} />

      <SubRailGroupHeader label="Browse files by" expandable />
      <SubRailItem
        id="people"
        label="People"
        icon={<PeopleSimpleGlyph />}
        activeId={activeId}
        onSelect={onSelect}
        indent
      />
      <SubRailItem
        id="meetings"
        label="Meetings"
        icon={<CalendarSmallGlyph />}
        activeId={activeId}
        onSelect={onSelect}
        indent
      />
      <SubRailItem id="media" label="Media" icon={<ImageGlyph />} activeId={activeId} onSelect={onSelect} indent />

      <SubRailGroupHeader label="Quick access" />
      <QuickAccessItem
        id="sfdcmsft"
        label="sfdcmsft"
        chipBg="bg-[#0f8a72]"
        chipChar="s"
        activeId={activeId}
        onSelect={onSelect}
      />
      <QuickAccessItem
        id="omega"
        label="Omega - Deal room"
        chipBg="bg-[#742774]"
        chipChar="O"
        activeId={activeId}
        onSelect={onSelect}
      />

      <button
        type="button"
        className="mt-2 self-start rounded px-2 py-1 text-[12px] font-medium leading-4 text-teams-brand hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
      >
        More places…
      </button>
    </aside>
  )
}

function SubRailItem({
  id,
  label,
  icon,
  activeId,
  onSelect,
  indent,
}: {
  id: string
  label: string
  icon: React.ReactNode
  activeId: string
  onSelect: (id: string) => void
  indent?: boolean
}) {
  const isActive = activeId === id
  return (
    <button
      type="button"
      onClick={() => onSelect(id)}
      aria-current={isActive ? 'page' : undefined}
      className={`relative flex h-8 items-center gap-2 rounded-md text-left text-[13px] leading-4 outline-none transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teams-brand ${
        indent ? 'pl-7 pr-2' : 'px-2'
      } ${
        isActive
          ? 'bg-[#f3f2ff] font-semibold text-teams-text-primary'
          : 'font-normal text-teams-text-primary hover:bg-[#f5f5f5]'
      }`}
    >
      {isActive ? (
        <span
          className="pointer-events-none absolute top-1.5 bottom-1.5 left-0 w-[3px] rounded-r-full bg-teams-brand"
          aria-hidden
        />
      ) : null}
      <span aria-hidden className="flex size-4 shrink-0 items-center justify-center text-teams-icon">
        {icon}
      </span>
      <span className="min-w-0 truncate">{label}</span>
    </button>
  )
}

function SubRailGroupHeader({ label, expandable }: { label: string; expandable?: boolean }) {
  return (
    <div className="mt-3 flex h-7 items-center justify-between px-2">
      <span className="text-[12px] font-medium leading-4 text-teams-text-secondary">{label}</span>
      {expandable ? (
        <svg viewBox="0 0 12 12" className="size-3 text-teams-icon" fill="none" aria-hidden>
          <path
            d="m3 4.5 3 3 3-3"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : null}
    </div>
  )
}

function QuickAccessItem({
  id,
  label,
  chipBg,
  chipChar,
  activeId,
  onSelect,
}: {
  id: string
  label: string
  chipBg: string
  chipChar: string
  activeId: string
  onSelect: (id: string) => void
}) {
  const isActive = activeId === id
  return (
    <button
      type="button"
      onClick={() => onSelect(id)}
      aria-current={isActive ? 'page' : undefined}
      className={`flex h-8 items-center gap-2 rounded-md px-2 text-left text-[13px] leading-4 outline-none transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teams-brand ${
        isActive ? 'bg-[#f3f2ff] font-semibold text-teams-text-primary' : 'text-teams-text-primary hover:bg-[#f5f5f5]'
      }`}
    >
      <span
        className={`flex size-5 shrink-0 items-center justify-center rounded-sm text-[11px] font-semibold leading-none text-white ${chipBg}`}
        aria-hidden
      >
        {chipChar}
      </span>
      <span className="min-w-0 truncate">{label}</span>
    </button>
  )
}

/* -------------------------------------------------------------------------- */
/* For You section                                                            */
/* -------------------------------------------------------------------------- */

function ForYouSection() {
  return (
    <section aria-labelledby="onedrive-foryou" className="mb-6">
      <h2 id="onedrive-foryou" className="mb-3 text-[16px] font-semibold leading-5 text-teams-text-primary">
        For you
      </h2>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <ForYouCard title="Loop paragraph 1" badge="You frequently open" subBadge="Yesterday" />
        <ForYouCard title="Loop paragraph" badge="You recently opened" subBadge="May 4" />
      </div>
    </section>
  )
}

function ForYouCard({
  title,
  badge,
  subBadge,
}: {
  title: string
  badge: string
  subBadge: string
}) {
  return (
    <article className="flex min-h-[164px] gap-3 rounded-md border border-teams-border-subtle bg-white px-4 py-3 shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="mb-2 flex items-center gap-2">
          <LoopGlyph size={20} />
          <span className="truncate text-[13px] font-semibold leading-4 text-teams-text-primary">{title}</span>
        </div>

        <div className="mb-1 flex items-center gap-1.5 text-[12px] leading-4 text-teams-text-secondary">
          <ClockGlyph />
          <span className="truncate">{badge}</span>
        </div>
        <p className="mb-3 text-[12px] leading-4 text-teams-text-secondary">{subBadge}</p>

        <div className="mt-auto">
          <button
            type="button"
            className="inline-flex h-7 items-center rounded border border-[#d1d1d1] bg-white px-3 text-[12px] font-semibold leading-4 text-teams-text-primary hover:bg-[#fafafa] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
          >
            Open
          </button>
        </div>
      </div>

      <div className="flex w-[120px] shrink-0 items-center justify-center rounded bg-[#f8f8fb]">
        <LoopGlyph size={32} />
      </div>
    </article>
  )
}

/* -------------------------------------------------------------------------- */
/* Recent section                                                             */
/* -------------------------------------------------------------------------- */

function RecentSection({
  activeFilter,
  onFilterChange,
}: {
  activeFilter: RecentFilter
  onFilterChange: (f: RecentFilter) => void
}) {
  return (
    <section aria-labelledby="onedrive-recent">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h2 id="onedrive-recent" className="mr-2 text-[16px] font-semibold leading-5 text-teams-text-primary">
          Recent
        </h2>
        <div role="tablist" aria-label="Filter recent files" className="flex flex-wrap items-center gap-1.5">
          {RECENT_FILTERS.map((f) => {
            const isActive = f === activeFilter
            return (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onFilterChange(f)}
                className={`flex h-7 items-center gap-1.5 rounded-full border px-3 text-[12px] font-medium leading-4 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand ${
                  isActive
                    ? 'border-teams-brand bg-[#eef0ff] text-teams-brand'
                    : 'border-[#e0e0e0] bg-white text-teams-text-primary hover:bg-[#f5f5f5]'
                }`}
              >
                <FilterGlyph kind={f} />
                <span>{f}</span>
              </button>
            )
          })}
        </div>
        <div className="ml-auto">
          <label className="sr-only" htmlFor="onedrive-recent-filter">
            Filter by name or person
          </label>
          <input
            id="onedrive-recent-filter"
            type="search"
            placeholder="Filter by name or person"
            className="h-7 w-[220px] rounded border border-[#e0e0e0] bg-white px-2.5 text-[12px] leading-4 text-teams-text-primary placeholder:text-teams-text-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
          />
        </div>
      </div>

      <RecentTable />
    </section>
  )
}

function RecentTable() {
  return (
    <div role="table" className="text-[12px] leading-5 text-teams-text-primary">
      <div
        role="row"
        className="flex items-center gap-3 border-b border-teams-border-subtle px-3 py-2 text-[12px] font-semibold leading-4 text-teams-text-secondary"
      >
        <div role="columnheader" className="flex-[2.2]">
          Name
        </div>
        <div role="columnheader" className="w-[180px] flex-none">
          Opened
        </div>
        <div role="columnheader" className="w-[140px] flex-none">
          Owner
        </div>
        <div role="columnheader" className="w-[120px] flex-none">
          Activity
        </div>
      </div>

      {RECENT_ROWS.map((row, idx) => (
        <button
          key={row.id}
          type="button"
          role="row"
          aria-rowindex={idx + 2}
          className={`group flex w-full items-center gap-3 px-3 py-2 text-left transition-colors hover:bg-[#f5f5f5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teams-brand ${
            idx > 0 ? 'border-t border-teams-border-subtle' : ''
          }`}
          aria-label={`Open ${row.name}`}
        >
          <div role="cell" className="flex flex-[2.2] items-center gap-2 min-w-0">
            <span
              className={`flex size-7 shrink-0 items-center justify-center rounded ${row.iconBg}`}
              aria-hidden
            >
              {row.glyph === 'loop' ? <LoopGlyph size={16} /> : <WordGlyph size={16} />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-semibold leading-4 text-teams-text-primary">
                {row.name}
              </span>
              <span className="block truncate text-[11px] leading-4 text-teams-text-secondary">
                {row.source}
              </span>
            </span>
          </div>
          <div role="cell" className="w-[180px] flex-none truncate text-[12px] leading-4 text-teams-text-primary">
            {row.opened}
          </div>
          <div role="cell" className="w-[140px] flex-none truncate text-[12px] leading-4 text-teams-text-primary">
            {row.owner}
          </div>
          <div role="cell" className="w-[120px] flex-none text-[12px] leading-4 text-teams-text-secondary" />
        </button>
      ))}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Glyphs                                                                     */
/* -------------------------------------------------------------------------- */

function PlusGlyph() {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5 text-white" fill="none" aria-hidden>
      <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function HomeGlyph() {
  return (
    <svg viewBox="0 0 16 16" className="size-4 text-current" fill="none" aria-hidden>
      <path
        d="M3 7.5 8 3.5l5 4V13a.5.5 0 0 1-.5.5h-2.75v-3.25a.75.75 0 0 0-.75-.75h-2a.75.75 0 0 0-.75.75V13.5H3.5A.5.5 0 0 1 3 13V7.5Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function FolderGlyph() {
  return (
    <svg viewBox="0 0 16 16" className="size-4 text-current" fill="none" aria-hidden>
      <path
        d="M2.5 5a1 1 0 0 1 1-1h2.6l1.4 1.5h5a1 1 0 0 1 1 1V12a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1V5Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function PeopleGlyph() {
  return (
    <svg viewBox="0 0 16 16" className="size-4 text-current" fill="none" aria-hidden>
      <circle cx="6" cy="6" r="2" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="11" cy="7" r="1.5" stroke="currentColor" strokeWidth="1.2" />
      <path
        d="M2.5 13c.4-1.7 1.8-2.8 3.5-2.8s3.1 1.1 3.5 2.8M10 11.2c1.4 0 2.6.8 3 2"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  )
}

function PeopleSimpleGlyph() {
  return (
    <svg viewBox="0 0 16 16" className="size-4 text-current" fill="none" aria-hidden>
      <circle cx="8" cy="6" r="2.25" stroke="currentColor" strokeWidth="1.2" />
      <path
        d="M3 13c.5-2.2 2.5-3.5 5-3.5s4.5 1.3 5 3.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  )
}

function StarGlyph() {
  return (
    <svg viewBox="0 0 16 16" className="size-4 text-current" fill="none" aria-hidden>
      <path
        d="M8 2.5 9.6 6 13 6.4l-2.5 2.4.7 3.6L8 10.7l-3.2 1.7.7-3.6L3 6.4 6.4 6 8 2.5Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function TrashGlyph() {
  return (
    <svg viewBox="0 0 16 16" className="size-4 text-current" fill="none" aria-hidden>
      <path
        d="M3.5 5h9M6.5 5V3.75A.75.75 0 0 1 7.25 3h1.5a.75.75 0 0 1 .75.75V5M5 5l.7 7.4a1 1 0 0 0 1 .9h2.6a1 1 0 0 0 1-.9L11 5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function CalendarSmallGlyph() {
  return (
    <svg viewBox="0 0 16 16" className="size-4 text-current" fill="none" aria-hidden>
      <rect x="3" y="4.5" width="10" height="8" rx="1" stroke="currentColor" strokeWidth="1.2" />
      <path d="M5.5 3v3M10.5 3v3M3 7.5h10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  )
}

function ImageGlyph() {
  return (
    <svg viewBox="0 0 16 16" className="size-4 text-current" fill="none" aria-hidden>
      <rect x="2.5" y="3.5" width="11" height="9" rx="1" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="6" cy="6.5" r="1" stroke="currentColor" strokeWidth="1.2" />
      <path d="m3 11 3-3 3 3 2-2 2 3" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  )
}

function ClockGlyph() {
  return (
    <svg viewBox="0 0 12 12" className="size-3 text-current" fill="none" aria-hidden>
      <circle cx="6" cy="6" r="4.25" stroke="currentColor" strokeWidth="1.1" />
      <path d="M6 4v2.25l1.5 1" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  )
}

function LoopGlyph({ size = 20 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      style={{ width: size, height: size }}
      className="shrink-0"
      aria-hidden
    >
      <defs>
        <linearGradient id="loopGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7B83EB" />
          <stop offset="100%" stopColor="#5B5FC7" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="10" fill="url(#loopGrad)" />
      <path
        d="M9.2 8.5a3.5 3.5 0 1 0 0 7h5.6a3.5 3.5 0 1 0 0-7"
        stroke="#ffffff"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  )
}

function WordGlyph({ size = 16 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      style={{ width: size, height: size }}
      className="shrink-0"
      aria-hidden
    >
      <rect x="3" y="3" width="18" height="18" rx="2" fill="#185abd" />
      <text
        x="12"
        y="16.5"
        textAnchor="middle"
        fontSize="10"
        fontWeight="700"
        fontFamily="Segoe UI, Arial, sans-serif"
        fill="#ffffff"
      >
        W
      </text>
    </svg>
  )
}

function FilterGlyph({ kind }: { kind: RecentFilter }) {
  if (kind === 'All') return null
  if (kind === 'More') {
    return (
      <svg viewBox="0 0 12 12" className="size-3 text-current" fill="none" aria-hidden>
        <path
          d="M2.5 4.5h7M3.5 6.5h5M4.5 8.5h3"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    )
  }
  const palette: Record<Exclude<RecentFilter, 'All' | 'More'>, string> = {
    Word: '#185abd',
    Excel: '#107c41',
    PowerPoint: '#c43e1c',
    PDF: '#b30b00',
  }
  const fill = palette[kind as Exclude<RecentFilter, 'All' | 'More'>]
  return (
    <svg viewBox="0 0 14 14" className="size-3 shrink-0" aria-hidden>
      <rect x="1.5" y="1.5" width="11" height="11" rx="1.5" fill={fill} />
      <text
        x="7"
        y="10"
        textAnchor="middle"
        fontSize="7"
        fontWeight="700"
        fontFamily="Segoe UI, Arial, sans-serif"
        fill="#ffffff"
      >
        {kind === 'Word' ? 'W' : kind === 'Excel' ? 'X' : kind === 'PowerPoint' ? 'P' : 'P'}
      </text>
    </svg>
  )
}
