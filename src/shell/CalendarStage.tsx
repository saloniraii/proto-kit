import { useLayoutEffect, useRef } from 'react'
import { Button, Menu, MenuList, MenuPopover, MenuTrigger } from '@fluentui/react-components'
import {
  Add20Regular,
  CalendarLtr20Filled,
  ChevronDown20Regular,
  ChevronLeft20Regular,
  ChevronRight20Regular,
  NumberSymbol20Regular,
  Video20Regular,
} from '@fluentui/react-icons'

/**
 * Calendar main-stage — renders the Teams "Work week" grid with a
 * seeded set of Salesforce-adjacent meetings for the current
 * prototype week (Jul 6-10, 2026).  Wireframe-level fidelity: not
 * wired to any real event store, no create/edit affordances beyond
 * the visual `New meeting` split button in the header.  Reads as a
 * static-but-populated snapshot of a seller's week rather than a
 * live calendar.
 *
 * Layout mirrors the reference Teams Calendar screenshot:
 *
 *   ┌──────────────────────────────────────────────────────────────┐
 *   │ ▩ Calendar               [Join with an ID][Meet now][+ New] │
 *   ├──────────────────────────────────────────────────────────────┤
 *   │ [Today] < >  July 2026 ▾               Work week ▾          │
 *   ├──────────────────────────────────────────────────────────────┤
 *   │       │ 06 Mon │ 07 Tue │ 08 Wed │ 09 Thu │ 10 Fri          │
 *   │  8 AM │        │        │        │        │                 │
 *   │  9 AM │ ▓▓▓▓▓  │        │        │        │                 │
 *   │  ...  │ (event)│ (event)│  ...   │ (...)  │ (...)           │
 *   │────── (red "now" line pinned inside Monday col)   ──────────│
 *   │  ...  │        │        │        │        │                 │
 *   └──────────────────────────────────────────────────────────────┘
 *
 * Channel references in meeting titles use the canonical `Omega`
 * naming + generic teammate 1:1s, in lock-step with the
 * OmegaChannelStage branding.
 */

/** Time-slot column runs from 6 AM to 10 PM in 1-hour increments. */
const HOURS_START = 6
const HOURS_END = 22
const HOUR_HEIGHT = 64
const HOURS = Array.from({ length: HOURS_END - HOURS_START }, (_, i) => HOURS_START + i)

/**
 * Seeded work-week — Mon Jul 6 through Fri Jul 10, 2026.  Anchored
 * to the same date the `LAST_PROTO_UPDATE` constant runs off so the
 * "today" highlight + red now-line land on Monday when the demo is
 * shown live.  `todayHour` is the fractional hour used to place the
 * red now-line (2:22 PM PST from the current proto timestamp — kept
 * static rather than tied to `Date.now()` so a viewer visiting the
 * calendar at 11 PM their time still sees the "now" line in the
 * middle of the seller's day).
 */
const DAYS: Array<{ date: string; label: string; isToday?: boolean }> = [
  { date: '06', label: 'Monday', isToday: true },
  { date: '07', label: 'Tuesday' },
  { date: '08', label: 'Wednesday' },
  { date: '09', label: 'Thursday' },
  { date: '10', label: 'Friday' },
]
const TODAY_FRACTIONAL_HOUR = 14 + 22 / 60

const OMEGA_CHANNEL_LABEL = 'Omega'
const MANAGER_ONE_ON_ONE = '1:1 with Bo Chan'

type MeetingCategory = 'purple' | 'blue' | 'green' | 'pink' | 'teal'

type Meeting = {
  /** 0-indexed day of the work week (0 = Monday). */
  day: number
  /** Fractional start hour in 24-hour time (e.g. 9.5 = 9:30 AM). */
  start: number
  /** Fractional end hour in 24-hour time. */
  end: number
  title: string
  /** Optional secondary line under the title (organizer / location). */
  subtitle?: string
  category: MeetingCategory
}

const MEETINGS: Meeting[] = [
  // Monday
  { day: 0, start: 8.5, end: 9, title: `${OMEGA_CHANNEL_LABEL} · Team standup`, subtitle: 'Microsoft Teams Meeting', category: 'purple' },
  { day: 0, start: 10, end: 11, title: 'Pinnacle Foods · Deal review', subtitle: 'With Jane Smith, Bo Chan', category: 'blue' },
  { day: 0, start: 13, end: 13.5, title: MANAGER_ONE_ON_ONE, subtitle: 'Weekly check-in', category: 'pink' },
  { day: 0, start: 15, end: 16, title: 'Pinnacle Foods · QBR prep', subtitle: 'Prep for Thursday onsite', category: 'blue' },

  // Tuesday
  { day: 1, start: 9, end: 10, title: `${OMEGA_CHANNEL_LABEL} · Weekly sync`, subtitle: 'Sales team recurring', category: 'purple' },
  { day: 1, start: 11.5, end: 12, title: 'Focus time', subtitle: 'Blocked · No meetings', category: 'teal' },
  { day: 1, start: 13, end: 14, title: 'Julie Sweet + Acme intro call', subtitle: 'Discovery — new engagement', category: 'green' },
  { day: 1, start: 15, end: 16, title: 'Northwind Foods · Opportunity review', subtitle: 'Agentforce-drafted deal', category: 'purple' },

  // Wednesday
  { day: 2, start: 9, end: 10, title: 'Pipeline review', subtitle: 'With sales leadership', category: 'purple' },
  { day: 2, start: 11, end: 12, title: 'Pinnacle Foods · Internal sync', subtitle: 'Deal team huddle', category: 'blue' },
  { day: 2, start: 14, end: 15, title: `${OMEGA_CHANNEL_LABEL} · Renewal strategy`, subtitle: 'Discuss Q3 renewal path', category: 'purple' },
  { day: 2, start: 16, end: 16.5, title: 'Focus time', subtitle: 'End-of-day wrap', category: 'teal' },

  // Thursday
  { day: 3, start: 8, end: 9, title: `${OMEGA_CHANNEL_LABEL} · Team standup`, subtitle: 'Microsoft Teams Meeting', category: 'purple' },
  { day: 3, start: 10, end: 11.5, title: 'Pinnacle Foods · Customer onsite', subtitle: 'Onsite @ Pinnacle HQ', category: 'green' },
  { day: 3, start: 13, end: 14, title: 'Assurity · New business review', subtitle: 'Close-date update follow-up', category: 'purple' },
  { day: 3, start: 15, end: 16, title: 'Julie Sweet + Acme QBR', subtitle: 'Quarterly business review', category: 'green' },

  // Friday
  { day: 4, start: 9, end: 9.5, title: `${OMEGA_CHANNEL_LABEL} · Retro`, subtitle: 'Weekly retrospective', category: 'purple' },
  { day: 4, start: 10, end: 11, title: 'Pinnacle Foods · Customer collab', subtitle: 'Shared channel sync', category: 'green' },
  { day: 4, start: 13, end: 14, title: MANAGER_ONE_ON_ONE, subtitle: 'End-of-week check-in', category: 'pink' },
  { day: 4, start: 15, end: 16, title: 'Focus time', subtitle: 'Deep work block', category: 'teal' },
]

/**
 * Per-category color tokens — mirror the Outlook/Teams "category
 * color" convention (colored left-border chip + light-tinted body
 * fill + strong colored title text).
 */
const CATEGORY_STYLES: Record<MeetingCategory, { border: string; bg: string; text: string }> = {
  purple: { border: 'border-l-[#5b5fc7]', bg: 'bg-[#f5f3ff]', text: 'text-[#3d3ea3]' },
  blue: { border: 'border-l-[#0078d4]', bg: 'bg-[#eaf3fc]', text: 'text-[#005a9e]' },
  green: { border: 'border-l-[#107c10]', bg: 'bg-[#eaf6ea]', text: 'text-[#0b5f0b]' },
  pink: { border: 'border-l-[#c239b3]', bg: 'bg-[#fbeaf8]', text: 'text-[#8b2a80]' },
  teal: { border: 'border-l-[#00b7c3]', bg: 'bg-[#e6f9fa]', text: 'text-[#00838b]' },
}

/**
 * Format a fractional hour (e.g. `9.5`) as a 12-hour clock string
 * ("9:30 AM").  Used for the inline "time range" line under each
 * event title.
 */
function formatHour(h: number): string {
  const whole = Math.floor(h)
  const minutes = Math.round((h - whole) * 60)
  const period = whole >= 12 ? 'PM' : 'AM'
  const display = whole === 0 ? 12 : whole > 12 ? whole - 12 : whole
  return `${display}:${String(minutes).padStart(2, '0')} ${period}`
}

function formatHourLabel(h: number): string {
  const period = h >= 12 ? 'PM' : 'AM'
  const display = h === 0 ? 12 : h > 12 ? h - 12 : h
  return `${display} ${period}`
}

export function CalendarStage() {
  const scrollRef = useRef<HTMLDivElement | null>(null)

  /*
   * Initial scroll — land the viewport on the seller's morning
   * (~7 AM) so the first visible meeting slots are the Monday
   * standup + morning deal reviews.  The red now-line sits ~7
   * hours below and stays reachable via a short scroll.  One-shot
   * on mount only; subsequent user scrolls are respected.
   */
  useLayoutEffect(() => {
    const root = scrollRef.current
    if (!root) return
    root.scrollTop = (7 - HOURS_START) * HOUR_HEIGHT
  }, [])

  return (
    <main
      className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white"
      data-name="MainStage-Calendar"
    >
      {/* Header — Calendar title + right-side action buttons. */}
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-[#f0f0f0] bg-white px-4">
        <span
          aria-hidden
          className="flex size-8 items-center justify-center rounded-md bg-[#5b5fc7] text-white"
        >
          <CalendarLtr20Filled className="size-5" />
        </span>
        <h1 className="text-base font-semibold text-[#242424]">Calendar</h1>
        <div className="flex-1" />
        <Button appearance="subtle" icon={<NumberSymbol20Regular />}>
          Join with an ID
        </Button>
        <Button appearance="subtle" icon={<Video20Regular />}>
          Meet now
        </Button>
        <div className="flex items-stretch overflow-hidden rounded-md">
          <button
            type="button"
            className="flex items-center gap-1.5 rounded-l-md bg-[#5b5fc7] px-3 py-1.5 text-sm font-semibold text-white hover:bg-[#464ab5] active:bg-[#3a3e9a]"
          >
            <Add20Regular className="size-5" />
            New meeting
          </button>
          <button
            type="button"
            aria-label="New meeting options"
            className="flex items-center justify-center rounded-r-md border-l border-white/30 bg-[#5b5fc7] px-1.5 py-1.5 text-white hover:bg-[#464ab5] active:bg-[#3a3e9a]"
          >
            <ChevronDown20Regular className="size-4" />
          </button>
        </div>
      </header>

      {/* Toolbar — Today / prev-next / range / view picker. */}
      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-[#f0f0f0] bg-white px-4">
        <Button
          appearance="subtle"
          icon={
            <CalendarLtr20Filled className="size-4 text-[#616161]" />
          }
        >
          Today
        </Button>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            aria-label="Previous week"
            className="flex size-7 items-center justify-center rounded-md text-[#616161] hover:bg-black/[0.04] active:bg-black/[0.06]"
          >
            <ChevronLeft20Regular className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Next week"
            className="flex size-7 items-center justify-center rounded-md text-[#616161] hover:bg-black/[0.04] active:bg-black/[0.06]"
          >
            <ChevronRight20Regular className="size-4" />
          </button>
        </div>
        <button
          type="button"
          className="flex items-center gap-1 rounded-md px-2 py-1 text-[13px] font-semibold text-[#242424] hover:bg-black/[0.04]"
        >
          July 2026
          <ChevronDown20Regular className="size-4 text-[#616161]" />
        </button>
        <div className="flex-1" />
        <Menu positioning={{ position: 'below', align: 'end' }}>
          <MenuTrigger disableButtonEnhancement>
            <button
              type="button"
              className="flex items-center gap-1 rounded-md px-2 py-1 text-[13px] font-medium text-[#242424] hover:bg-black/[0.04]"
            >
              Work week
              <ChevronDown20Regular className="size-4 text-[#616161]" />
            </button>
          </MenuTrigger>
          <MenuPopover>
            <MenuList />
          </MenuPopover>
        </Menu>
      </div>

      {/* Day headers row — column titles + today highlight. */}
      <div className="flex shrink-0 border-b border-[#f0f0f0] bg-white">
        <div className="w-16 shrink-0" aria-hidden />
        {DAYS.map((d) => (
          <div
            key={d.date}
            className="relative flex-1 border-l border-[#f0f0f0] px-3 py-2"
          >
            <div className="flex items-baseline gap-2">
              <span
                className={`text-2xl font-semibold leading-none ${
                  d.isToday ? 'text-[#5b5fc7]' : 'text-[#242424]'
                }`}
              >
                {d.date}
              </span>
              <span
                className={`text-xs ${
                  d.isToday ? 'text-[#5b5fc7]' : 'text-[#616161]'
                }`}
              >
                {d.label}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Scrollable grid. */}
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex">
          {/* Time-of-day gutter. */}
          <div className="w-16 shrink-0">
            {HOURS.map((h) => (
              <div
                key={h}
                className="relative border-t border-transparent"
                style={{ height: `${HOUR_HEIGHT}px` }}
              >
                <span className="absolute -top-2 right-2 text-[11px] text-[#616161]">
                  {formatHourLabel(h)}
                </span>
              </div>
            ))}
          </div>
          {/* Day columns with meetings + optional now-line for today. */}
          {DAYS.map((d, dayIdx) => (
            <div
              key={d.date}
              className="relative flex-1 border-l border-[#f0f0f0]"
            >
              {HOURS.map((h) => (
                <div
                  key={h}
                  className="border-t border-[#f5f5f5]"
                  style={{ height: `${HOUR_HEIGHT}px` }}
                />
              ))}
              {MEETINGS.filter((m) => m.day === dayIdx).map((m) => {
                const top = (m.start - HOURS_START) * HOUR_HEIGHT
                const height = (m.end - m.start) * HOUR_HEIGHT
                const style = CATEGORY_STYLES[m.category]
                return (
                  <div
                    key={`${dayIdx}-${m.start}-${m.title}`}
                    className={`absolute left-1 right-1 overflow-hidden rounded-md border-l-4 ${style.border} ${style.bg} px-2 py-1.5 shadow-sm`}
                    style={{ top: `${top}px`, height: `${height}px` }}
                    role="button"
                    tabIndex={0}
                  >
                    <div
                      className={`truncate text-[12px] font-semibold ${style.text}`}
                    >
                      {m.title}
                    </div>
                    <div className="mt-0.5 truncate text-[11px] text-[#616161]">
                      {formatHour(m.start)} – {formatHour(m.end)}
                    </div>
                    {m.subtitle && height >= HOUR_HEIGHT * 0.75 ? (
                      <div className="mt-0.5 truncate text-[11px] text-[#616161]">
                        {m.subtitle}
                      </div>
                    ) : null}
                  </div>
                )
              })}
              {d.isToday ? (
                <div
                  className="pointer-events-none absolute inset-x-0 z-10 flex items-center"
                  style={{
                    top: `${(TODAY_FRACTIONAL_HOUR - HOURS_START) * HOUR_HEIGHT}px`,
                  }}
                >
                  <span
                    aria-hidden
                    className="ml-[-6px] size-3 shrink-0 rounded-full bg-[#c4314b]"
                  />
                  <span
                    aria-hidden
                    className="h-px flex-1 border-t border-dashed border-[#c4314b]"
                  />
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
