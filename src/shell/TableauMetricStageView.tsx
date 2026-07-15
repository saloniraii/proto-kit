import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Button } from '@fluentui/react-components'
import { Dismiss20Regular } from '@fluentui/react-icons'
import { isTableauEmbedEnabled } from '../lib/tableauCloudUrl'
import type { DashboardMock, MetricMock, TableauMockDefinition, VizMock } from './tableauMockExamples'
import { TableauVizEmbed } from './TableauVizEmbed'

const STAGE_MIN_W = 520
const STAGE_MIN_H = 440
const STAGE_DEF_W = 920
const STAGE_DEF_H = 640

type StageFrame = { x: number; y: number; w: number; h: number }

function initialStageFrame(): StageFrame {
  if (typeof window === 'undefined') {
    return { x: 48, y: 48, w: STAGE_DEF_W, h: STAGE_DEF_H }
  }
  const vw = window.innerWidth
  const vh = window.innerHeight
  const w = Math.min(STAGE_DEF_W, vw - 16)
  const h = Math.min(STAGE_DEF_H, vh - 16)
  return {
    w,
    h,
    x: Math.max(8, (vw - w) / 2),
    y: Math.max(8, (vh - h) / 2),
  }
}

type Props = {
  metricTitle: string
  subtitle: string
  tableauUrl: string
  /** Optional live embed (e.g. Pulse / Tableau Cloud metric URL mapped to Embedding API src). */
  embedSrc?: string
  /** Hardcoded prototype — overrides default placeholder canvas when set. */
  mock?: TableauMockDefinition
  onClose: () => void
}

function toneClass(tone: 'positive' | 'negative' | 'neutral' | undefined): string {
  if (tone === 'positive') return 'text-[#0e700e]'
  if (tone === 'negative') return 'text-[#c50f1f]'
  return 'text-[#616161]'
}

function MockVizCanvas({ mock }: { mock: VizMock }) {
  const maxH = Math.max(...mock.stage.bars.map((b) => b.h), 0.01)
  return (
    <div className="rounded-lg border border-[#e8e8e8] bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f0f0f0] pb-3">
        <p className="text-sm font-semibold text-[#242424]">{mock.stage.chartTitle}</p>
        <div className="flex flex-wrap gap-3 text-[11px] text-[#616161]">
          {mock.stage.legendLabels.map((label) => (
            <span key={label} className="flex items-center gap-1">
              <span className="size-2 rounded-sm bg-[#5b5fc7]" aria-hidden />
              {label}
            </span>
          ))}
        </div>
      </div>
      <div className="mt-6 flex h-52 items-end gap-3 px-2">
        {mock.stage.bars.map((b) => (
          <div key={b.label} className="flex min-w-0 flex-1 flex-col items-center gap-2">
            <div
              className="w-full max-w-[4.5rem] rounded-t bg-gradient-to-t from-[#5b5fc7]/90 to-[#8b8fd9] shadow-sm transition-transform hover:scale-[1.02]"
              style={{ height: `${(b.h / maxH) * 100}%`, minHeight: '12%' }}
              title={b.label}
            />
            <span className="truncate text-[10px] font-medium text-[#616161]">{b.label}</span>
          </div>
        ))}
      </div>
      <p className="mt-4 text-xs leading-5 text-[#616161]">{mock.stage.caption}</p>
    </div>
  )
}

function MockDashboardCanvas({ mock }: { mock: DashboardMock }) {
  const [tab, setTab] = useState(mock.stage.sheetTabs[0] ?? 'Summary')
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1 border-b border-[#e8e8e8] pb-2">
        {mock.stage.sheetTabs.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded px-3 py-1.5 text-xs font-semibold ${
              tab === t ? 'bg-[#5b5fc7] text-white' : 'text-[#616161] hover:bg-black/[0.04]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {mock.stage.tiles.map((tile) => (
          <div
            key={tile.title}
            className="rounded-lg border border-[#e8e8e8] bg-white p-4 shadow-sm"
          >
            <p className="text-xs font-semibold text-[#616161]">{tile.title}</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-[#242424]">{tile.value}</p>
            <p className="mt-1 text-[11px] text-[#616161]">{tile.hint}</p>
          </div>
        ))}
      </div>
      <p className="text-xs leading-5 text-[#616161]">{mock.stage.caption}</p>
    </div>
  )
}

function MockMetricCanvas({ mock, subtitle }: { mock: MetricMock; subtitle: string }) {
  return (
    <>
      <div className="rounded-lg border border-[#e8e8e8] bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#616161]">{mock.stage.valueLabel}</p>
            <p className="mt-1 text-4xl font-normal tracking-tight text-[#242424] sm:text-5xl">
              {mock.stage.headlineValue}
            </p>
            <div className="mt-3 space-y-1 text-sm">
              {mock.stage.comparisons.map((c) => (
                <p key={c.label}>
                  <span className={`font-semibold ${toneClass(c.tone)}`}>{c.value}</span>{' '}
                  <span className="text-[#616161]">{c.label}</span>
                </p>
              ))}
            </div>
            <p className="mt-2 text-xs text-[#616161]">{subtitle}</p>
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <div className="min-w-[10rem]">
              <p className="text-xs text-[#242424]">Time Range</p>
              <div className="mt-1 rounded border border-[#d1d1d1] border-b-2 border-b-[#616161] bg-white px-2.5 py-1.5 text-xs">
                {mock.card.defaultTimeRange}
              </div>
            </div>
            <button
              type="button"
              className="rounded border border-[#d1d1d1] bg-white px-3 py-2 text-xs font-semibold"
            >
              Set Default
            </button>
            <button
              type="button"
              className="rounded bg-[#5b5fc7] px-3 py-2 text-xs font-semibold text-white hover:opacity-95"
            >
              Add Goal
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-[#e8e8e8] bg-white p-4 shadow-sm">
        <p className="mb-3 text-xs font-semibold text-[#616161]">Trend — hover points for values</p>
        <StageSparklineWithTooltips />
      </div>

      <div className="rounded-lg border border-[#e8e8e8] bg-white p-4 shadow-sm">
        <p className="text-sm font-semibold text-[#242424]">Insights Summary</p>
        <p className="mt-2 text-sm leading-6 text-[#616161]">{mock.stage.insights}</p>
      </div>

      <div className="rounded-lg border border-[#e8e8e8] bg-white p-4 shadow-sm">
        <p className="text-sm font-semibold text-[#242424]">{mock.stage.breakdownTitle}</p>
        <div className="mt-4 space-y-2">
          {mock.stage.breakdownRows.map((row) => (
            <div key={row.name} className="flex items-center gap-3 text-xs">
              <span className="w-40 shrink-0 truncate text-[#242424]">{row.name}</span>
              <div className="h-6 min-w-0 flex-1 rounded bg-[#ececec]">
                <div
                  className="h-full rounded bg-[#5b5fc7]"
                  style={{ width: `${row.frac * 100}%` }}
                />
              </div>
              <span className="w-12 shrink-0 text-right font-semibold text-[#242424]">
                {Math.round(row.frac * 100)}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

/** Demo points for sparkline tooltips (Stageview metric canvas). */
const SPARK_POINTS: { label: string; value: string }[] = [
  { label: 'Jan 2', value: '11.2%' },
  { label: 'Jan 16', value: '12.8%' },
  { label: 'Jan 30', value: '11.9%' },
  { label: 'Feb 13', value: '13.4%' },
  { label: 'Feb 27', value: '12.1%' },
  { label: 'Mar 12', value: '14.0%' },
  { label: 'Mar 26', value: '13.2%' },
  { label: 'Apr 9', value: '14.6%' },
  { label: 'Apr 23', value: '13.9%' },
  { label: 'May 7', value: '14.2%' },
  { label: 'May 21', value: '14.0%' },
]

function StageSparklineWithTooltips() {
  const [hover, setHover] = useState<number | null>(null)
  const w = 720
  const h = 200
  const padL = 48
  const padR = 24
  const padT = 28
  const padB = 40
  const innerW = w - padL - padR
  const innerH = h - padT - padB
  const ys = SPARK_POINTS.map((_, i) => {
    const t = i / (SPARK_POINTS.length - 1)
    return padT + innerH * (0.35 + 0.45 * Math.sin(t * Math.PI * 1.4 + 0.2))
  })
  const xs = SPARK_POINTS.map((_, i) => padL + (innerW * i) / (SPARK_POINTS.length - 1))

  const lineD =
    `M${xs[0]},${ys[0]}` +
    SPARK_POINTS.slice(1).map((_, i) => ` L${xs[i + 1]},${ys[i + 1]}`).join('')
  const areaD = `${lineD} L${xs[xs.length - 1]},${h - padB + 8} L${xs[0]},${h - padB + 8} Z`

  const gid = useId().replace(/:/g, '')

  return (
    <div className="relative w-full">
      <svg
        className="h-[200px] w-full max-w-full rounded border border-[#e8e8e8] bg-[#fafafa]"
        viewBox={`0 0 ${w} ${h}`}
        preserveAspectRatio="none"
        aria-label="Metric trend"
      >
        <defs>
          <linearGradient id={`st-area-${gid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5b5fc7" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#5b5fc7" stopOpacity="0.04" />
          </linearGradient>
        </defs>
        <path d={areaD} fill={`url(#st-area-${gid})`} />
        <path
          d={lineD}
          fill="none"
          stroke="#5b5fc7"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {SPARK_POINTS.map((_, i) => (
          <circle
            key={i}
            cx={xs[i]}
            cy={ys[i]}
            r={hover === i ? 7 : 5}
            fill="#fff"
            stroke="#5b5fc7"
            strokeWidth="2"
            className="cursor-crosshair transition-[r] duration-100"
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
          />
        ))}
        <line
          x1={padL}
          y1={h - padB + 4}
          x2={w - padR}
          y2={h - padB + 4}
          stroke="#c9c9c9"
          strokeWidth="1"
        />
      </svg>
      {hover !== null ? (
        <StageSparkTooltip point={SPARK_POINTS[hover]} cx={xs[hover]} cy={ys[hover]} w={w} h={h} />
      ) : null}
    </div>
  )
}

function StageSparkTooltip({
  point,
  cx,
  cy,
  w,
  h,
}: {
  point: { label: string; value: string }
  cx: number
  cy: number
  w: number
  h: number
}) {
  return (
    <div
      role="tooltip"
      className="pointer-events-none absolute z-10 min-w-[5.5rem] -translate-x-1/2 -translate-y-[calc(100%+10px)] rounded border border-[#d1d1d1] bg-white px-2.5 py-1.5 text-left shadow-[0_2px_8px_rgb(0_0_0/0.12)]"
      style={{ left: `${(cx / w) * 100}%`, top: `${(cy / h) * 100}%` }}
    >
      <p className="text-[11px] leading-4 text-[#616161]">{point.label}</p>
      <p className="text-xs font-semibold leading-4 text-[#242424]">{point.value}</p>
    </div>
  )
}

// Phase 1 — Tableau stageview close affordance reuses
// `Dismiss20Regular` from @fluentui/react-icons, imported below
// so the floating-window chrome matches the rest of the prototype.
const IconClose = Dismiss20Regular

/**
 * Prototype **Stageview** as a **floating, non-modal** window: draggable header, SE resize,
 * host stays interactive (no dim overlay, `pointer-events-none` shell). Approximates a
 * pop-out / tool window while the chat remains fully usable underneath.
 * @see https://learn.microsoft.com/en-us/microsoftteams/platform/tabs/open-content-in-stageview
 */
export function TableauMetricStageView({ metricTitle, subtitle, tableauUrl, embedSrc, mock, onClose }: Props) {
  const titleId = useId()
  const [frame, setFrame] = useState<StageFrame>(initialStageFrame)

  const frameRef = useRef(frame)
  useLayoutEffect(() => {
    frameRef.current = frame
  }, [frame])

  const dragRef = useRef<{
    startX: number
    startY: number
    origX: number
    origY: number
    w: number
    h: number
  } | null>(null)
  const resizeRef = useRef<{
    startX: number
    startY: number
    origW: number
    origH: number
    origX: number
    origY: number
  } | null>(null)

  const dragHandlers = useMemo(() => {
    const move = (e: MouseEvent) => {
      const d = dragRef.current
      if (!d) return
      const nx = d.origX + e.clientX - d.startX
      const ny = d.origY + e.clientY - d.startY
      const maxX = window.innerWidth - d.w - 8
      const maxY = window.innerHeight - d.h - 8
      setFrame((f) => ({
        ...f,
        x: Math.min(Math.max(8, nx), Math.max(8, maxX)),
        y: Math.min(Math.max(8, ny), Math.max(8, maxY)),
      }))
    }
    const up = () => {
      dragRef.current = null
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseup', up)
    }
    return { move, up }
  }, [])

  const resizeHandlers = useMemo(() => {
    const move = (e: MouseEvent) => {
      const r = resizeRef.current
      if (!r) return
      const nw = Math.max(
        STAGE_MIN_W,
        Math.min(r.origW + (e.clientX - r.startX), window.innerWidth - r.origX - 8),
      )
      const nh = Math.max(
        STAGE_MIN_H,
        Math.min(r.origH + (e.clientY - r.startY), window.innerHeight - r.origY - 8),
      )
      setFrame((f) => ({ ...f, w: nw, h: nh }))
    }
    const up = () => {
      resizeRef.current = null
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseup', up)
    }
    return { move, up }
  }, [])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => {
    function clampIntoView() {
      setFrame((f) => {
        const vw = window.innerWidth
        const vh = window.innerHeight
        const w = Math.min(Math.max(f.w, STAGE_MIN_W), vw - 8)
        const h = Math.min(Math.max(f.h, STAGE_MIN_H), vh - 8)
        const x = Math.min(Math.max(0, f.x), vw - w - 8)
        const y = Math.min(Math.max(0, f.y), vh - h - 8)
        return { x, y, w, h }
      })
    }
    window.addEventListener('resize', clampIntoView)
    return () => window.removeEventListener('resize', clampIntoView)
  }, [])

  function beginDrag(e: React.MouseEvent<HTMLElement>) {
    if ((e.target as HTMLElement).closest('button, a')) return
    e.preventDefault()
    const f = frameRef.current
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: f.x,
      origY: f.y,
      w: f.w,
      h: f.h,
    }
    window.addEventListener('mousemove', dragHandlers.move)
    window.addEventListener('mouseup', dragHandlers.up)
  }

  function beginResize(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    const f = frameRef.current
    resizeRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origW: f.w,
      origH: f.h,
      origX: f.x,
      origY: f.y,
    }
    window.addEventListener('mousemove', resizeHandlers.move)
    window.addEventListener('mouseup', resizeHandlers.up)
  }

  useEffect(() => {
    return () => {
      window.removeEventListener('mousemove', dragHandlers.move)
      window.removeEventListener('mouseup', dragHandlers.up)
      window.removeEventListener('mousemove', resizeHandlers.move)
      window.removeEventListener('mouseup', resizeHandlers.up)
    }
  }, [dragHandlers, resizeHandlers])

  const node = (
    <div className="pointer-events-none fixed inset-0 z-[300]">
      <div
        role="dialog"
        aria-modal="false"
        aria-labelledby={titleId}
        className="pointer-events-auto absolute flex flex-col overflow-hidden rounded-xl border border-[#d1d1d1] bg-[#f5f5f5] text-[#242424] shadow-[0_16px_40px_rgb(0_0_0/0.18),0_0_0_1px_rgb(0_0_0/0.06)]"
        style={{ left: frame.x, top: frame.y, width: frame.w, height: frame.h }}
      >
      <header
        onMouseDown={beginDrag}
        className="flex h-12 shrink-0 cursor-grab select-none items-center justify-between gap-3 border-b border-[#e1e1e1] bg-white px-4 shadow-[0_1px_0_rgb(0_0_0/0.04)] active:cursor-grabbing"
      >
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <Button
            appearance="subtle"
            icon={<IconClose />}
            onClick={onClose}
            aria-label="Close"
          />
          <div className="flex min-w-0 items-center gap-2">
            <span className="text-sm font-semibold text-[#242424]">Tableau</span>
            <span className="rounded bg-[#ececec] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#616161]">
              From Salesforce
            </span>
          </div>
          <h1 id={titleId} className="min-w-0 truncate text-sm font-semibold text-[#242424]">
            {metricTitle}
          </h1>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <a
            href={tableauUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden rounded border border-[#d1d1d1] bg-white px-3 py-1.5 text-xs font-semibold text-[#242424] hover:bg-[#f5f5f5] sm:inline-flex"
          >
            Open in Tableau
          </a>
          <button
            type="button"
            aria-label="More options"
            className="flex size-9 items-center justify-center rounded text-[#616161] hover:bg-black/[0.05]"
          >
            <span className="text-lg font-bold leading-none" aria-hidden>
              ···
            </span>
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <aside
          className={`hidden w-64 shrink-0 flex-col border-r border-[#e1e1e1] bg-white lg:flex ${
            mock?.kind === 'viz' ? 'lg:hidden' : ''
          }`}
        >
          <div className="border-b border-[#e8e8e8] px-4 py-3">
            <p className="text-xs font-bold text-[#242424]">
              {mock?.kind === 'metric'
                ? mock.stage.sidebarTitle
                : mock?.kind === 'dashboard'
                  ? 'Dashboard filters'
                  : 'Dashboard Filters (2)'}
            </p>
            <button type="button" className="mt-1 text-xs font-semibold text-[#5b5fc7] hover:underline">
              Remove
            </button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-xs">
            {(mock?.kind === 'metric'
              ? mock.stage.sidebarFilters
              : mock?.kind === 'dashboard'
                ? mock.stage.sidebarFilters
                : [
                    ['Product Category', 'All'],
                    ['Country', 'United States'],
                    ['State', 'All'],
                    ['Industry', 'All'],
                    ['Product Name', 'All'],
                    ['Account Type', 'All'],
                  ]
            ).map(([k, v]) => (
              <div key={k}>
                <p className="font-semibold text-[#242424]">{k}</p>
                <p className="mt-0.5 text-[#616161]">{v}</p>
              </div>
            ))}
          </div>
          <div className="flex gap-2 border-t border-[#e8e8e8] p-3">
            <button
              type="button"
              className="flex-1 rounded border border-[#d1d1d1] bg-white py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="button"
              className="flex-1 rounded bg-[#5b5fc7] py-2 text-xs font-semibold text-white hover:opacity-95"
            >
              Apply Filter
            </button>
          </div>
        </aside>

        <main className="min-w-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
            {!mock && embedSrc && isTableauEmbedEnabled() ? (
              <div className="overflow-hidden rounded-lg border border-[#e8e8e8] bg-white shadow-sm">
                <TableauVizEmbed src={embedSrc} height={380} />
              </div>
            ) : null}

            {mock?.kind === 'metric' ? (
              <MockMetricCanvas mock={mock} subtitle={subtitle} />
            ) : mock?.kind === 'viz' ? (
              <>
                <p className="text-xs text-[#616161]">{mock.stage.subtitle}</p>
                <MockVizCanvas mock={mock} />
              </>
            ) : mock?.kind === 'dashboard' ? (
              <>
                <p className="text-xs text-[#616161]">{mock.stage.subtitle}</p>
                <MockDashboardCanvas mock={mock} />
              </>
            ) : null}

            {!mock ? (
              <>
                <div className="rounded-lg border border-[#e8e8e8] bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold text-[#616161]">Value</p>
                      <p className="mt-1 text-4xl font-normal tracking-tight text-[#242424] sm:text-5xl">14%</p>
                      <div className="mt-3 space-y-1 text-sm">
                        <p>
                          <span className="font-semibold text-[#c50f1f]">-22%</span>{' '}
                          <span className="text-[#616161]">vs prior quarter to date (Apr 1 – May 15, 2024)</span>
                        </p>
                        <p>
                          <span className="font-semibold text-[#c50f1f]">-10%</span>{' '}
                          <span className="text-[#616161]">year over year (Jul 1 – Aug 15, 2023)</span>
                        </p>
                      </div>
                      <p className="mt-2 text-xs text-[#616161]">{subtitle}</p>
                    </div>
                    <div className="flex flex-wrap items-end gap-2">
                      <div className="min-w-[10rem]">
                        <p className="text-xs text-[#242424]">Time Range</p>
                        <div className="mt-1 rounded border border-[#d1d1d1] border-b-2 border-b-[#616161] bg-white px-2.5 py-1.5 text-xs">
                          Quarter to Date
                        </div>
                      </div>
                      <button
                        type="button"
                        className="rounded border border-[#d1d1d1] bg-white px-3 py-2 text-xs font-semibold"
                      >
                        Set Default
                      </button>
                      <button
                        type="button"
                        className="rounded bg-[#5b5fc7] px-3 py-2 text-xs font-semibold text-white hover:opacity-95"
                      >
                        Add Goal
                      </button>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-[#e8e8e8] bg-white p-4 shadow-sm">
                  <p className="mb-3 text-xs font-semibold text-[#616161]">Trend — hover points for values</p>
                  <StageSparklineWithTooltips />
                </div>

                <div className="rounded-lg border border-[#e8e8e8] bg-white p-4 shadow-sm">
                  <p className="text-sm font-semibold text-[#242424]">Insights Summary</p>
                  <p className="mt-2 text-sm leading-6 text-[#616161]">
                    Compared to the prior period, variance vs goal improved in the second half of the window. Use
                    filters on the left to explore segments; this panel is a placeholder until Tableau Pulse is
                    connected.
                  </p>
                </div>

                <div className="rounded-lg border border-[#e8e8e8] bg-white p-4 shadow-sm">
                  <p className="text-sm font-semibold text-[#242424]">Total Revenue by Product Category</p>
                  <div className="mt-4 space-y-2">
                    {[
                      ['Travel and Luggage', 0.72],
                      ['Automobiles', 0.55],
                      ['Home Appliances', 0.42],
                      ['Electronics', 0.38],
                    ].map(([name, frac]) => (
                      <div key={String(name)} className="flex items-center gap-3 text-xs">
                        <span className="w-36 shrink-0 truncate text-[#242424]">{name}</span>
                        <div className="h-6 min-w-0 flex-1 rounded bg-[#ececec]">
                          <div
                            className="h-full rounded bg-[#5b5fc7]"
                            style={{ width: `${(frac as number) * 100}%` }}
                          />
                        </div>
                        <span className="w-10 shrink-0 text-right font-semibold text-[#242424]">
                          ${Math.round((frac as number) * 44)}M
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : null}
          </div>
        </main>
      </div>

      <div className="shrink-0 border-t border-[#e1e1e1] bg-[#f0f6fc] px-4 py-2 text-center sm:hidden">
        <a
          href={tableauUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-semibold text-[#5b5fc7] underline"
        >
          Open in Tableau
        </a>
      </div>

      {/* SE resize — drag to resize; does not start a window drag */}
      <div
        className="absolute bottom-0 right-0 z-20 flex size-6 cursor-se-resize items-end justify-end p-0.5"
        onMouseDown={beginResize}
        aria-hidden
      >
        <svg viewBox="0 0 12 12" className="text-[#b0b0b0]" width="12" height="12" aria-hidden>
          <path
            d="M12 12H9v-3h3V6H6v6h3v-3h3M12 0v3H9V0M6 6V3H3v3M3 3V0H0v3"
            fill="currentColor"
            opacity="0.85"
          />
        </svg>
      </div>
      </div>
    </div>
  )

  return createPortal(node, document.body)
}
