import { useId, useState, type MouseEvent } from 'react'
import { ChevronDown20Regular } from '@fluentui/react-icons'
import type { TableauUnfurlPreview } from '../lib/tableauCloudCore'
import { isTableauEmbedEnabled } from '../lib/tableauCloudUrl'
import { getPrototypeTableauMock } from './tableauMockExamples'
import type { TableauUnfurl } from './tableauUnfurl'
import { tableauUnfurlSubtitle, tableauUnfurlTitle } from './tableauUnfurl'
import { TableauMetricStageView } from './TableauMetricStageView'
import { TableauVizEmbed } from './TableauVizEmbed'

/** Figma 2827:79828 — Time Range combobox options (prototype). */
const TIME_RANGE_OPTIONS = [
  'Previous Year',
  'Year to Date',
  'Previous Quarter',
  'Previous Month',
  'Last 90 days',
  'Last 7 days',
] as const

type TimeRangeOption = (typeof TIME_RANGE_OPTIONS)[number]

/** Distinct placeholder curves per range (prototype — no live data). */
const SPARKLINE_BY_RANGE: Record<
  TimeRangeOption,
  { lineD: string; goalY: number }
> = {
  'Previous Year': {
    lineD: 'M12 88 C120 20, 200 100, 280 48 S420 72, 512 32',
    goalY: 42,
  },
  'Year to Date': {
    lineD: 'M12 94 C100 88, 200 72, 300 52 S420 40, 512 36',
    goalY: 38,
  },
  'Previous Quarter': {
    lineD: 'M12 55 C90 100, 180 32, 270 88 S360 38, 450 78 S490 45, 512 52',
    goalY: 44,
  },
  'Previous Month': {
    lineD: 'M12 70 C70 35, 130 105, 190 42 S280 95, 350 38 S430 88, 512 48',
    goalY: 40,
  },
  'Last 90 days': {
    lineD: 'M12 48 C85 92, 170 38, 255 85 S345 42, 430 78 S485 50, 512 58',
    goalY: 46,
  },
  'Last 7 days': {
    lineD: 'M12 82 C45 40, 80 100, 130 48 S180 92, 235 35 S290 88, 345 42 S400 78, 460 52 S495 68, 512 45',
    goalY: 36,
  },
}

// Phase 1 — Tableau combobox chevron uses the canonical Fluent UI
// `ChevronDown20Regular` glyph so it matches the rest of the
// prototype's chevrons (record-card expand/collapse, account-plan
// drawer, list-view sort headers).
const IconChevronDown = ChevronDown20Regular

/**
 * Tableau logo for Adaptive metric header — Figma 2016:15380 (node 2827:79877).
 * Raster from design file; matches Fluent header asset usage elsewhere in shell.
 */
const TABLEAU_LOGO_HEADER_URL =
  'https://www.figma.com/api/mcp/asset/d49e6b61-0aa5-433b-9ba4-5ca9e3273984' as const

function TableauMetricHeaderLogo({ className }: { className?: string }) {
  return (
    <div
      className={`relative size-10 shrink-0 ${className ?? ''}`}
      data-name="Tableau Logo"
      data-node-id="2016:15380"
    >
      <div className="absolute left-1/2 top-1/2 size-9 -translate-x-1/2 -translate-y-1/2">
        <img
          alt=""
          className="pointer-events-none size-full rounded-lg object-cover"
          src={TABLEAU_LOGO_HEADER_URL}
        />
      </div>
    </div>
  )
}

/** Vector mark for dashboard/viz unfurls (Figma 2824:79564). */
function TableauMark({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <rect width="36" height="36" rx="8" fill="#fff" />
      <path d="M8 26V10h6v16H8Zm8 0V18h6v8h-6Zm8 0v-8h6v8h-6Z" fill="#E8762D" />
      <path d="M16 16V8h6v8h-6Z" fill="#B85754" />
    </svg>
  )
}

function MiniVizBars({ heights }: { heights: number[] }) {
  const max = Math.max(...heights, 0.01)
  return (
    <div className="flex h-[100px] items-end gap-1.5 rounded border border-[#ececec] bg-[#fafafa] px-2 pb-2 pt-4">
      {heights.map((h, i) => (
        <div
          key={i}
          className="flex-1 rounded-t bg-[#5b5fc7]/85"
          style={{ height: `${(h / max) * 100}%`, minHeight: '8%' }}
        />
      ))}
    </div>
  )
}

function MiniDashboardTiles() {
  return (
    <div className="grid grid-cols-2 gap-2">
      {['94%', '$48M', '31%', '$172K'].map((v) => (
        <div
          key={v}
          className="rounded border border-[#e8e8e8] bg-[#fafafa] px-2 py-3 text-center text-xs font-semibold text-[#242424]"
        >
          {v}
        </div>
      ))}
    </div>
  )
}

function PlaceholderSparkline({ timeRange }: { timeRange: TimeRangeOption }) {
  const gid = useId().replace(/:/g, '')
  const { lineD, goalY } = SPARKLINE_BY_RANGE[timeRange]
  const areaD = `${lineD} V120 H12 Z`
  return (
    <svg className="h-[120px] w-full max-w-[524px]"
      viewBox="0 0 524 120"
      fill="none"
      aria-hidden
    >
      <defs>
        <linearGradient id={`tn-area-${gid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5b5fc7" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#5b5fc7" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="524" height="120" fill="#fafafa" rx="4" />
      <path
        d={lineD}
        stroke="#5b5fc7"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <path d={areaD} fill={`url(#tn-area-${gid})`} />
      <line
        x1="12"
        y1={goalY}
        x2="512"
        y2={goalY}
        stroke="#2e844a"
        strokeWidth="1"
        strokeDasharray="4 3"
      />
      <text
        x="16"
        y={goalY - 6}
        fill="#2e844a"
        fontSize="11"
        fontFamily="system-ui, sans-serif"
      >
        Goal
      </text>
      <line x1="0" y1="100" x2="524" y2="100" stroke="#c9c9c9" strokeWidth="1" />
    </svg>
  )
}

type Props = {
  unfurl: TableauUnfurl
  /** Nested inside mine message bubble (#E9EAF6) — lighter chrome, no outer drop shadow */
  embedded?: boolean
  /** Optional titles from `/api/tableau/unfurl` (dev) */
  previewMetadata?: TableauUnfurlPreview | null
}

/**
 * Teams-style rich unfurl for Tableau Next links (Adaptive Card layout per Figma 2824:79564).
 */
export function TableauUnfurlCard({ unfurl, embedded, previewMetadata }: Props) {
  const timeRangeId = useId()
  const mock = unfurl.source === 'prototype' ? getPrototypeTableauMock(unfurl.slug) : undefined
  const [timeRange, setTimeRange] = useState<TimeRangeOption>(() =>
    mock?.kind === 'metric' ? mock.card.sparkTimeRangeForCurve : TIME_RANGE_OPTIONS[0],
  )
  const [stageOpen, setStageOpen] = useState(false)
  const title =
    previewMetadata?.title ??
    (mock ? mock.card.title : tableauUnfurlTitle(unfurl.kind, unfurl.slug))
  const subtitle =
    previewMetadata?.subtitle ??
    (mock ? mock.card.subtitle : tableauUnfurlSubtitle(unfurl.kind, unfurl.slug))
  const canOpenStage =
    unfurl.kind === 'metric' || mock?.kind === 'viz' || mock?.kind === 'dashboard'
  const stamp = new Date().toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })

  /** Same horizontal inset as body/footer so metric header logo lines up with content below. */
  const padX = embedded ? 'px-3' : 'px-4 sm:px-8'

  function handleStageOpen(e: MouseEvent<HTMLElement>) {
    if (!canOpenStage) return
    const el = e.target as HTMLElement
    if (el.closest('a, button, select, label, [role="button"]')) return
    setStageOpen(true)
  }

  return (
    <article
      onClick={canOpenStage ? handleStageOpen : undefined}
      aria-label={canOpenStage ? 'Open Tableau preview in stage view' : undefined}
      className={`w-full overflow-hidden rounded-md border bg-white text-teams-text-primary ${
        canOpenStage ? 'cursor-pointer' : ''
      } ${
        embedded
          ? 'border-[#c8cadf] shadow-[0_1px_2px_rgb(0_0_0/0.06)]'
          : 'max-w-[600px] border-[#d1d1d1] shadow-[0_0_1px_rgb(0_0_0/0.12),0_8px_16px_rgb(0_0_0/0.14)]'
      }`}
      data-name="Adaptive card / Tableau Next unfurl"
      data-node-id="2824:79564"
    >
      <header
        className={`border-b border-teams-border-subtle ${
          unfurl.kind === 'metric'
            ? `rounded-tl-[3px] rounded-tr-[3px] ${padX} pt-6 pb-5`
            : embedded
              ? 'flex gap-3 px-3 py-4'
              : 'flex gap-3 px-4 py-5 sm:px-8'
        }`}
        data-name={unfurl.kind === 'metric' ? 'Header / 2 line / Desktop / Light' : undefined}
        data-node-id={unfurl.kind === 'metric' ? '2827:79877' : undefined}
      >
        {unfurl.kind === 'metric' ? (
          <div className="flex items-center gap-3">
            <TableauMetricHeaderLogo />
            <div className="min-w-0 shrink leading-none">
              <h3 className="text-[14px] font-bold leading-5 text-[#242424]">{title}</h3>
              <p className="text-xs font-normal leading-4 text-[#616161]">{subtitle}</p>
            </div>
          </div>
        ) : (
          <>
            <TableauMark className="size-10 shrink-0" />
            <div className="min-w-0">
              <h3 className="text-sm font-bold leading-5 text-teams-text-primary">{title}</h3>
              <p className="mt-1 text-xs leading-4 text-teams-text-secondary">{subtitle}</p>
            </div>
          </>
        )}
      </header>

      <div className={`flex flex-col gap-3 ${padX} ${embedded ? 'py-3' : 'py-4'}`}>
        {unfurl.kind === 'metric' ? (
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[40px] font-normal leading-none tracking-tight text-teams-text-primary">
                {mock?.kind === 'metric' ? mock.card.headline : '14%'}
              </p>
              <p className="mt-2 text-sm font-semibold">
                {mock?.kind === 'metric' ? (
                  <span
                    className={
                      mock.card.deltaTone === 'positive'
                        ? 'text-[#0e700e]'
                        : mock.card.deltaTone === 'negative'
                          ? 'text-[#c50f1f]'
                          : 'text-teams-text-primary'
                    }
                  >
                    {mock.card.deltaLabel}
                  </span>
                ) : (
                  <>
                    <span className="text-[#0e700e]">+13.19%</span>{' '}
                    <span className="font-normal text-teams-text-primary">vs compared period</span>
                  </>
                )}
              </p>
            </div>
            <div className="min-w-[10.5rem] shrink-0" data-node-id="2827:79828">
              <label
                htmlFor={timeRangeId}
                className="text-xs leading-5 text-teams-text-primary"
              >
                Time Range
              </label>
              <div className="relative mt-1 overflow-hidden rounded-[4px] border border-[#d1d1d1] bg-white">
                <select
                  id={timeRangeId}
                  value={timeRange}
                  onChange={(e) =>
                    setTimeRange(e.target.value as TimeRangeOption)
                  }
                  className="w-full cursor-pointer appearance-none rounded-[4px] bg-transparent py-[5px] pl-2.5 pr-9 text-xs leading-5 text-teams-text-primary outline-none hover:bg-black/[0.02] focus-visible:ring-2 focus-visible:ring-teams-brand/35 focus-visible:ring-offset-1"
                >
                  {TIME_RANGE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <IconChevronDown className="pointer-events-none absolute right-2 top-1/2 size-5 -translate-y-1/2 text-teams-icon" />
                <div
                  className="pointer-events-none absolute bottom-0 left-0 right-0 h-px rounded-b-[4px] bg-[#616161]"
                  aria-hidden
                />
              </div>
            </div>
          </div>
        ) : unfurl.source === 'tableau_cloud' && unfurl.embedSrc && isTableauEmbedEnabled() ? (
          <TableauVizEmbed src={unfurl.embedSrc} height={260} />
        ) : mock?.kind === 'viz' ? (
          <div className="space-y-2">
            <p className="text-sm text-teams-text-secondary">{mock.card.teaser}</p>
            <MiniVizBars heights={mock.stage.bars.map((b) => b.h)} />
          </div>
        ) : mock?.kind === 'dashboard' ? (
          <div className="space-y-2">
            <p className="text-sm text-teams-text-secondary">{mock.card.teaser}</p>
            <MiniDashboardTiles />
          </div>
        ) : (
          <p className="text-sm text-teams-text-secondary">
            {unfurl.kind === 'dashboard'
              ? 'Dashboard preview — set VITE_TABLEAU_EMBED_ENABLED=true or open in Tableau.'
              : 'Visualization preview — set VITE_TABLEAU_EMBED_ENABLED=true or open in Tableau.'}
          </p>
        )}

        {unfurl.kind === 'metric' ? <PlaceholderSparkline timeRange={timeRange} /> : null}

        <div className="space-y-1 text-sm leading-5 text-teams-text-primary">
          {unfurl.kind === 'metric' ? (
            <>
              <p>{mock?.kind === 'metric' ? mock.card.insightLine : 'Compared to the previous period, key drivers moved favorably. Variance vs goal is shown above.'}</p>
              <p className="text-xs font-bold text-teams-text-primary">As of {stamp}</p>
            </>
          ) : unfurl.source === 'tableau_cloud' && unfurl.embedSrc && isTableauEmbedEnabled() ? (
            <p className="text-xs text-teams-text-secondary">
              Live embed — interact here or use Open to view in Tableau.
            </p>
          ) : mock?.kind === 'viz' || mock?.kind === 'dashboard' ? (
            <>
              <p className="text-sm text-teams-text-primary">{mock.card.teaser}</p>
              <p className="text-xs font-bold text-teams-text-primary">As of {stamp}</p>
            </>
          ) : (
            <>
              <p>
                Compared to the previous period, key drivers moved favorably. Variance vs goal is shown above.
              </p>
              <p className="text-xs font-bold text-teams-text-primary">As of {stamp}</p>
            </>
          )}
        </div>
      </div>

      <footer
        className={`flex flex-wrap items-center gap-2 border-t border-teams-border-subtle ${padX} ${
          embedded ? 'py-3' : 'py-4'
        }`}
      >
        <a
          href={unfurl.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-8 min-w-[4.5rem] items-center justify-center rounded bg-teams-brand px-3 py-1.5 text-sm font-semibold text-white hover:opacity-95"
        >
          Open
        </a>
        <button
          type="button"
          className="inline-flex min-h-8 items-center justify-center rounded border border-[#d1d1d1] bg-white px-3 py-1.5 text-sm font-semibold text-teams-text-primary hover:bg-teams-surface"
        >
          Create an alert
        </button>
        <button
          type="button"
          aria-label="More actions"
          className="inline-flex size-8 items-center justify-center rounded border border-[#d1d1d1] bg-white text-teams-icon hover:bg-teams-surface"
        >
          <span className="text-lg leading-none" aria-hidden>
            ···
          </span>
        </button>
      </footer>

      {stageOpen && canOpenStage ? (
        <TableauMetricStageView
          metricTitle={title}
          subtitle={subtitle}
          tableauUrl={unfurl.url}
          mock={mock}
          onClose={() => setStageOpen(false)}
        />
      ) : null}
    </article>
  )
}
