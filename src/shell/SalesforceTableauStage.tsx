import { Add16Regular, Settings16Regular } from '@fluentui/react-icons'

/**
 * Salesforce app → Tableau tab body.  Static "Tableau Pulse" home
 * mock — landing surface for the Tableau tab (rendered whenever
 * the Salesforce app strip includes `tableauNext`).  Mirrors the
 * reference build at
 * https://git.soma.salesforce.com/pages/nmenahem/teams-MsftTeams-prototype/full/
 * so a viewer landing on the Tableau tab sees a plausible
 * pre-populated Tableau Pulse home instead of the generic
 * "Placeholder in the prototype" copy.
 *
 * ─────────────────────────────────────────────────────────────
 *  KEEP THIS STAGE STATIC — DO NOT BREAK
 * ─────────────────────────────────────────────────────────────
 * This stage stays layout-agnostic in its RENDER TREE — same
 * layout, colors, charts, static content, and no-op interactions
 * on the `Show More` / `Add follower` / tile `Open` / `Add brief`
 * / `Briefs settings` buttons regardless of who mounts it.
 *
 * Any content that genuinely needs to vary should be accepted as
 * a PROP (like `userName` below), never inlined into this file.
 * ─────────────────────────────────────────────────────────────
 *
 * Layout — 3-band structure:
 *   1. Greeting header — "Good afternoon, {userName}!" + date.
 *      `userName` is prop-driven and defaults to `Geeta` (the
 *      seller persona wired via `TeamsChrome`'s `currentUser`
 *      state); the `SalesforceAppStage` callsite passes it in.
 *   2. Two-column body:
 *      - LEFT (~2/3) — three stacked insight cards (priority /
 *        review / on-track) with inline SVG charts.
 *      - RIGHT (~1/3) — `Following` metrics grid (2×2) over a
 *        `My Briefs` list.
 *
 * All content is intentionally static — no interactivity beyond
 * chevron hover states.  Charts are hand-authored inline SVG
 * (kept lightweight — no chart lib) sized to the parent card.
 * Every button in the stage is intentionally onClick-less
 * (no-op parity across variants) — if any button ever grows a
 * real handler, wire it once inside this file with no variant
 * branching so the parity contract above is preserved.
 */
type SalesforceTableauStageProps = {
  /**
   * First name interpolated into the greeting header (`Good
   * afternoon, {userName}!`).  Defaults to `Geeta` (the seller
   * persona); the `SalesforceAppStage` callsite passes it in.
   */
  userName?: string
}

export function SalesforceTableauStage({
  userName = 'Geeta',
}: SalesforceTableauStageProps = {}) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-[#f4f4f6]">
      <div className="mx-auto max-w-[1280px] px-6 pt-6 pb-10">
        <TableauGreeting userName={userName} />
        <div className="mt-4 flex flex-col gap-6 lg:flex-row">
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            <Q2CommitCard />
            <Stage4DealsCard />
            <WinRateCard />
          </div>
          <div className="flex w-full shrink-0 flex-col gap-6 lg:w-[340px]">
            <FollowingSection />
            <MyBriefsSection />
          </div>
        </div>
      </div>
    </div>
  )
}

/** Greeting header — matches Tableau Pulse's landing block. */
function TableauGreeting({ userName }: { userName: string }) {
  return (
    <div>
      <h1 className="text-[22px] font-semibold leading-tight text-[#161616]">
        Good afternoon, {userName}!
      </h1>
      <p className="mt-1 text-[13px] text-[#616161]">Monday, July 6, 2026</p>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Card shell                                                                 */
/* -------------------------------------------------------------------------- */

type InsightPriority = 'high' | 'review' | 'ontrack'

const PRIORITY_META: Record<InsightPriority, { label: string; color: string }> = {
  high: { label: 'HIGH PRIORITY', color: '#d13438' },
  review: { label: 'NEEDS REVIEW', color: '#eaa300' },
  ontrack: { label: 'ON TRACK', color: '#22a06b' },
}

/**
 * Card shell shared by the three insight cards.  Renders the
 * priority chip (colored dot + all-caps label), timestamp,
 * headline, subtitle, chart body, and "Show More" footer link.
 * Chart body is a slot the caller fills in — keeps the shell
 * layout in one place.
 */
function InsightCard({
  priority,
  timestamp,
  headline,
  subtitle,
  children,
}: {
  priority: InsightPriority
  timestamp: string
  headline: string
  subtitle: string
  children: React.ReactNode
}) {
  const meta = PRIORITY_META[priority]
  return (
    <section className="rounded-lg border border-[#e5e5e5] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      <div className="flex items-start justify-between px-5 pt-4">
        <div className="flex items-center gap-2">
          <span
            aria-hidden
            className="size-1.5 shrink-0 rounded-full"
            style={{ backgroundColor: meta.color }}
          />
          <span
            className="text-[10px] font-semibold uppercase tracking-wider"
            style={{ color: meta.color }}
          >
            {meta.label}
          </span>
        </div>
        <span className="text-[11px] text-[#616161]">{timestamp}</span>
      </div>
      <div className="px-5 pt-1">
        <h3 className="text-[15px] font-semibold text-[#161616]">{headline}</h3>
        <p className="mt-0.5 text-[12px] text-[#616161]">{subtitle}</p>
      </div>
      <div className="px-5 pt-3 pb-2">{children}</div>
      <div className="border-t border-[#f0f0f0] px-5 py-2.5">
        <button
          type="button"
          className="flex items-center gap-1 text-[12px] font-semibold text-[#5b5fc7] hover:text-[#3a3e9a]"
        >
          Show More
          <svg
            aria-hidden
            className="size-3"
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="3,4.5 6,7.5 9,4.5" />
          </svg>
        </button>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* Card 1 — Q2 commit stacked bar                                             */
/* -------------------------------------------------------------------------- */

/**
 * Q2-commit insight card.  Horizontal stacked bar showing the
 * top 4 named deals + a grey "long tail" segment, with a "50%
 * threshold" marker centered underneath.
 */
function Q2CommitCard() {
  const segments = [
    { label: 'Quantum', value: 22, color: '#d13438' },
    { label: 'Stellar', value: 17, color: '#e34e51' },
    { label: 'Initech', value: 12, color: '#ee6668' },
    { label: '', value: 11, color: '#f7c1c1' },
    { label: 'Long tail - 38%', value: 38, color: '#e0e0e0' },
  ]
  return (
    <InsightCard
      priority="high"
      timestamp="As of 2:43 PM"
      headline="Q2 commit depends on 5 deals for 62% of revenue"
      subtitle="Quantum alone represents 22% of commit"
    >
      <div className="flex h-8 w-full overflow-hidden rounded-md">
        {segments.map((seg, i) => (
          <div
            key={i}
            className="flex items-center justify-center px-2 text-[11px] font-semibold text-white"
            style={{ width: `${seg.value}%`, backgroundColor: seg.color }}
          >
            {seg.label && seg.value >= 12
              ? `${seg.label} ${seg.value}%`
              : seg.label && seg.value >= 30
                ? seg.label
                : null}
          </div>
        ))}
      </div>
      <div className="mt-2 text-center text-[12px] font-semibold text-[#242424]">
        50% threshold
      </div>
    </InsightCard>
  )
}

/* -------------------------------------------------------------------------- */
/* Card 2 — Stage 4 deals bar chart                                           */
/* -------------------------------------------------------------------------- */

/**
 * Stage-4 deals insight card.  Vertical bar chart across 12
 * weekly buckets (W1–W11 + Now).  Bars grade from muted grey
 * (early weeks — baseline) to warm yellow/orange (recent weeks
 * — spike).  A "65d" callout floats above the final "Now" bar
 * and a dashed baseline line at 25d spans the chart.
 */
function Stage4DealsCard() {
  const bars = [
    { label: 'W1', height: 26 },
    { label: 'W2', height: 25 },
    { label: 'W3', height: 24 },
    { label: 'W4', height: 27 },
    { label: 'W5', height: 26 },
    { label: 'W6', height: 25 },
    { label: 'W7', height: 27 },
    { label: 'W8', height: 45 },
    { label: 'W9', height: 48 },
    { label: 'W10', height: 55 },
    { label: 'W11', height: 60 },
    { label: 'Now', height: 65 },
  ]
  const yTicks = [15, 25, 35, 45]
  const chartTop = 15
  const chartBottom = 65
  const chartHeight = 180
  const scaleY = (v: number) =>
    chartHeight - ((v - chartTop) / (chartBottom - chartTop)) * chartHeight
  const barColor = (h: number, isLast: boolean) => {
    if (isLast) return '#ea580c'
    if (h >= 55) return '#f97316'
    if (h >= 45) return '#facc15'
    return '#b8b9c8'
  }
  return (
    <InsightCard
      priority="review"
      timestamp="As of 9:10 AM"
      headline="Stage 4 deals sitting 36% longer than normal"
      subtitle="3 deals over 60 days are responsible for the spike"
    >
      <div className="relative flex" style={{ height: `${chartHeight + 24}px` }}>
        <div className="mr-2 flex w-8 flex-col justify-between text-right text-[10px] text-[#616161]">
          {[...yTicks].reverse().map((t) => (
            <span key={t}>{t}d</span>
          ))}
        </div>
        <div className="relative flex-1">
          <div
            className="absolute inset-x-0 border-t border-dashed border-[#c9c9c9]"
            style={{ top: `${scaleY(25)}px` }}
          />
          <span
            className="absolute left-1 text-[10px] text-[#616161]"
            style={{ top: `${scaleY(25) - 14}px` }}
          >
            25d baseline
          </span>
          <div
            className="absolute inset-0 flex items-end gap-1.5 pb-6"
            style={{ height: `${chartHeight + 24}px` }}
          >
            {bars.map((bar, i) => {
              const isLast = i === bars.length - 1
              const pixelHeight =
                ((bar.height - chartTop) / (chartBottom - chartTop)) * chartHeight
              return (
                <div key={bar.label} className="relative flex flex-1 flex-col items-center">
                  {isLast ? (
                    <span
                      className="absolute left-1/2 -translate-x-1/2 rounded-sm bg-[#ea580c] px-1 py-0.5 text-[10px] font-semibold text-white"
                      style={{ bottom: `${pixelHeight + 26}px` }}
                    >
                      65d
                    </span>
                  ) : null}
                  <div
                    className="w-full rounded-sm"
                    style={{
                      height: `${pixelHeight}px`,
                      backgroundColor: barColor(bar.height, isLast),
                    }}
                  />
                  <span className="absolute bottom-0 text-[10px] text-[#616161]">
                    {bar.label}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </InsightCard>
  )
}

/* -------------------------------------------------------------------------- */
/* Card 3 — Win rate line chart                                               */
/* -------------------------------------------------------------------------- */

/**
 * Win-rate insight card.  Nearly-flat green line hovering
 * around 34% with a colored callout pill on the middle data
 * point.  Grey baseline at 32%.
 */
function WinRateCard() {
  const points = [34, 33, 34, 35, 34, 33, 34, 34, 35, 34]
  const chartHeight = 100
  const chartTop = 20
  const chartBottom = 40
  const scaleY = (v: number) =>
    chartHeight - ((v - chartTop) / (chartBottom - chartTop)) * chartHeight
  const width = 640
  const stepX = width / (points.length - 1)
  const path = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${i * stepX} ${scaleY(p)}`)
    .join(' ')
  return (
    <InsightCard
      priority="ontrack"
      timestamp="As of 9:10 AM"
      headline="Win rate (last 90 days) within healthy range"
      subtitle="No reps are trending below their individual baseline. The constraint is pipeline volume, not conversion."
    >
      <div className="relative flex">
        <div className="mr-2 flex w-8 flex-col justify-between text-right text-[10px] text-[#616161]" style={{ height: `${chartHeight}px` }}>
          <span>40%</span>
          <span>30%</span>
          <span>20%</span>
        </div>
        <div className="relative flex-1">
          <svg
            viewBox={`0 0 ${width} ${chartHeight}`}
            preserveAspectRatio="none"
            className="h-[100px] w-full"
            aria-hidden
          >
            <line
              x1="0"
              y1={scaleY(32)}
              x2={width}
              y2={scaleY(32)}
              stroke="#c9c9c9"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <path d={path} stroke="#22a06b" strokeWidth="2.5" fill="none" />
            {points.map((p, i) => (
              <circle key={i} cx={i * stepX} cy={scaleY(p)} r="3.5" fill="#22a06b" />
            ))}
          </svg>
          <span
            className="absolute rounded-md bg-[#22a06b] px-2 py-1 text-[12px] font-semibold text-white"
            style={{
              left: `calc(50% - 20px)`,
              top: `${scaleY(34) - 32}px`,
            }}
          >
            34%
          </span>
          <span
            className="absolute text-[10px] text-[#616161]"
            style={{
              left: `calc(50% - 30px)`,
              top: `${scaleY(32) + 4}px`,
            }}
          >
            32% baseline
          </span>
        </div>
      </div>
    </InsightCard>
  )
}

/* -------------------------------------------------------------------------- */
/* Following section (right column top)                                       */
/* -------------------------------------------------------------------------- */

type FollowingTileState = 'ontrack' | 'badge'

type FollowingTile = {
  title: string
  scope: string
  bigValue: string
  bigTone: 'ink' | 'green' | 'red'
  state: FollowingTileState
  delta: string
  deltaTone: 'green' | 'red'
  target: string
  sparklineTone: 'green' | 'red'
}

const FOLLOWING_TILES: FollowingTile[] = [
  {
    title: 'Pipeline Coverage',
    scope: 'FQ2 FY2026, All Regions',
    bigValue: '2.9x',
    bigTone: 'ink',
    state: 'ontrack',
    delta: '+7.4% vs hist avg',
    deltaTone: 'green',
    target: '107% of target',
    sparklineTone: 'green',
  },
  {
    title: 'Commit Amount',
    scope: 'FQ2 FY2026, Global',
    bigValue: '$94.2M',
    bigTone: 'green',
    state: 'ontrack',
    delta: '+2.1% vs plan',
    deltaTone: 'green',
    target: '103% of target',
    sparklineTone: 'green',
  },
  {
    title: 'Win Rate',
    scope: 'Last 90 Days, Americas',
    bigValue: '34%',
    bigTone: 'ink',
    state: 'ontrack',
    delta: '+2.0% vs baseline',
    deltaTone: 'green',
    target: '106% of target',
    sparklineTone: 'green',
  },
  {
    title: 'Escalation Rate',
    scope: 'Last 24 Hours, Pacific N…',
    bigValue: '12.4%',
    bigTone: 'red',
    state: 'badge',
    delta: '+13.19% vs compared period',
    deltaTone: 'red',
    target: '107% of target',
    sparklineTone: 'red',
  },
]

function FollowingSection() {
  return (
    <section>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-[15px] font-semibold text-[#161616]">Following</h2>
        <button
          type="button"
          aria-label="Add follower"
          className="flex size-6 items-center justify-center rounded-md text-[#616161] hover:bg-black/[0.04]"
        >
          <Add16Regular />
        </button>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {FOLLOWING_TILES.map((t) => (
          <FollowingMetricTile key={t.title} tile={t} />
        ))}
      </div>
    </section>
  )
}

function FollowingMetricTile({ tile }: { tile: FollowingTile }) {
  const bigColor =
    tile.bigTone === 'green'
      ? 'text-[#22a06b]'
      : tile.bigTone === 'red'
        ? 'text-[#d13438]'
        : 'text-[#161616]'
  const deltaColor = tile.deltaTone === 'green' ? 'text-[#22a06b]' : 'text-[#d13438]'
  return (
    <article className="flex flex-col gap-2 rounded-lg border border-[#e5e5e5] bg-white p-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      <div>
        <div className="flex items-start gap-1.5">
          <TableauSparkIcon />
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-[12px] font-semibold text-[#161616]">
              {tile.title}
            </h3>
            <p className="truncate text-[10px] text-[#616161]">{tile.scope}</p>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className={`text-[22px] font-bold leading-none ${bigColor}`}>{tile.bigValue}</span>
        <TileStatePill state={tile.state} />
      </div>
      <div>
        <p className={`text-[11px] font-semibold ${deltaColor}`}>{tile.delta}</p>
        <p className="text-[11px] text-[#616161]">{tile.target}</p>
      </div>
      <TileSparkline tone={tile.sparklineTone} />
      <button
        type="button"
        className="mt-1 self-start rounded-md bg-[#5b5fc7] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#464ab5]"
      >
        Open
      </button>
    </article>
  )
}

function TileStatePill({ state }: { state: FollowingTileState }) {
  if (state === 'ontrack') {
    return (
      <span className="inline-flex items-center rounded-full bg-[#dff5e6] px-2 py-0.5 text-[10px] font-semibold text-[#0b5f0b]">
        On Track
      </span>
    )
  }
  return (
    <span className="inline-flex items-center rounded-full bg-[#fbeaeb] px-2 py-0.5 text-[10px] font-semibold text-[#a10e0e]">
      Badge
    </span>
  )
}

function TableauSparkIcon() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className="mt-0.5 size-3.5 shrink-0 text-[#5b5fc7]">
      <g fill="currentColor">
        <rect x="7" y="1" width="2" height="6" />
        <rect x="1" y="7" width="6" height="2" />
        <rect x="9" y="7" width="6" height="2" />
        <rect x="7" y="9" width="2" height="6" />
      </g>
    </svg>
  )
}

function TileSparkline({ tone }: { tone: 'green' | 'red' }) {
  const points =
    tone === 'green'
      ? [12, 10, 11, 9, 10, 8, 9, 7, 8, 6]
      : [6, 7, 6, 8, 7, 9, 8, 10, 9, 11]
  const w = 220
  const h = 34
  const stepX = w / (points.length - 1)
  const stroke = tone === 'green' ? '#22a06b' : '#d13438'
  const path = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${i * stepX} ${h - p * 2}`)
    .join(' ')
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="h-8 w-full" aria-hidden>
      <line x1="0" y1={h * 0.7} x2={w} y2={h * 0.7} stroke="#c9c9c9" strokeWidth="1" strokeDasharray="3 3" />
      <text x="2" y={h * 0.7 - 3} fill="#9e9e9e" fontSize="7">
        Goal
      </text>
      <path d={path} stroke={stroke} strokeWidth="1.5" fill="none" />
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/* My Briefs section (right column bottom)                                    */
/* -------------------------------------------------------------------------- */

type Brief = {
  title: string
  lastUpdated: string
  cadence: string
  audience: string
}

const BRIEFS: Brief[] = [
  {
    title: 'Weekly Sales Digest',
    lastUpdated: 'Last updated yesterday',
    cadence: 'Weekly · Monday 9:00 AM',
    audience: 'Sales Leaders, Marie Jo…',
  },
  {
    title: 'Product Launch Brief',
    lastUpdated: 'Last updated 3 days ago',
    cadence: 'Monthly · First Monday 8:00 AM',
    audience: 'Marketing Team, E…',
  },
]

function MyBriefsSection() {
  return (
    <section>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-[15px] font-semibold text-[#161616]">My Briefs</h2>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Add brief"
            className="flex size-6 items-center justify-center rounded-md text-[#616161] hover:bg-black/[0.04]"
          >
            <Add16Regular />
          </button>
          <button
            type="button"
            aria-label="Briefs settings"
            className="flex size-6 items-center justify-center rounded-md text-[#616161] hover:bg-black/[0.04]"
          >
            <Settings16Regular />
          </button>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        {BRIEFS.map((b) => (
          <BriefItem key={b.title} brief={b} />
        ))}
      </div>
    </section>
  )
}

function BriefItem({ brief }: { brief: Brief }) {
  return (
    <article className="flex items-start gap-3 rounded-lg border border-[#e5e5e5] bg-white p-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      <span
        aria-hidden
        className="size-8 shrink-0 rounded-md bg-[#e8e8ec]"
      />
      <div className="min-w-0 flex-1">
        <h3 className="text-[13px] font-semibold text-[#161616]">{brief.title}</h3>
        <p className="mt-0.5 text-[11px] text-[#616161]">{brief.lastUpdated}</p>
        <p className="mt-1 truncate text-[11px] text-[#616161]">
          {brief.cadence} · {brief.audience}
        </p>
      </div>
    </article>
  )
}
