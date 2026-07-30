import type { StatusVariant, TableauSalesforceCardPayload } from './notificationPrototype'

export type SalesforceCardActionId = 'open' | 'askAgentforce' | 'suggestedQuestion' | 'more'

function statusBadgeClass(variant: StatusVariant): string {
  if (variant === 'on-track') return 'bg-[#d4f5de] text-[#0e700e]'
  if (variant === 'at-risk') return 'bg-[#fff0c9] text-[#835c00]'
  return 'bg-[#fddde3] text-[#b60554]'
}

type Props = {
  payload: TableauSalesforceCardPayload
  loading?: boolean
  onAction?: (id: SalesforceCardActionId) => void
}

/** Adaptive card — Figma 2831:80902 (Tableau alert in Salesforce chat). */
export function TableauSalesforceAdaptiveCard({ payload, loading, onAction }: Props) {
  if (loading) {
    return (
      <div
        className="w-full max-w-[600px] animate-pulse rounded border border-[#e0e0e0] bg-white shadow-[0_0_1px_rgb(0_0_0/0.12),0_8px_8px_rgb(0_0_0/0.14)]"
        role="status"
        aria-live="polite"
        aria-label="Loading alert preview"
      >
        <div className="h-[88px] border-b border-[#f0f0f0] bg-white px-8 pt-6">
          <div className="flex gap-3">
            <div className="size-10 shrink-0 rounded-lg bg-[#ececec]" />
            <div className="flex-1 space-y-2 pt-1">
              <div className="h-4 w-40 rounded bg-[#ececec]" />
              <div className="h-3 w-56 rounded bg-[#f3f3f3]" />
            </div>
          </div>
        </div>
        <div className="space-y-4 px-8 py-5">
          <div className="flex justify-between gap-4">
            <div className="space-y-2">
              <div className="h-10 w-28 rounded bg-[#ececec]" />
              <div className="h-4 w-36 rounded bg-[#f3f3f3]" />
            </div>
            <div className="h-14 w-40 rounded bg-[#f3f3f3]" />
          </div>
          <div className="h-[120px] w-full rounded bg-[#f5f5f5]" />
        </div>
        <div className="flex h-[72px] items-center justify-end gap-2 border-t border-[#f0f0f0] px-6">
          <div className="h-8 w-16 rounded bg-[#e8ebfa]" />
          <div className="h-8 w-24 rounded bg-[#ececec]" />
        </div>
      </div>
    )
  }

  return (
    <article
      className="w-full max-w-[600px] overflow-hidden rounded border border-black/[0.08] bg-white shadow-[0_0_1px_rgb(0_0_0/0.12),0_8px_8px_rgb(0_0_0/0.14)]"
      data-node-id="2831:80909"
      aria-label="Adaptive card"
    >
      <div className="min-h-[88px] border-b border-[#f0f0f0] px-8 pt-6 pb-4">
        <div className="flex gap-3">
          <div
            className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#e9754b]"
            aria-hidden
          >
            <span className="text-xs font-bold text-white">T</span>
          </div>
          <div className="min-w-0 pt-0.5">
            <p className="text-sm font-bold leading-5 text-[#242424]">{payload.cardTitle}</p>
            <p className="mt-1 text-xs leading-4 text-[#616161]">{payload.cardSubtitle}</p>
          </div>
        </div>
      </div>

      <div className="px-8 py-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0 space-y-3">
            <div className="flex flex-wrap items-end gap-2">
              <p className="text-[48px] font-normal leading-none tracking-tight text-[#242424] tabular-nums">
                {payload.kpiValue}
              </p>
              <span className={`mb-2 inline-flex h-[25px] items-center rounded px-2 text-xs leading-none ${statusBadgeClass(payload.statusVariant)}`}>
                {payload.statusBadge}
              </span>
            </div>
            <p className="text-sm font-semibold leading-4">
              <span className="text-[#0e700e]">{payload.goalPercent}</span>
              <span className="text-[#242424]"> {payload.goalSuffix}</span>
            </p>
          </div>
          <div className="w-full min-w-[140px] max-w-[168px] shrink-0">
            <p className="text-xs leading-5 text-[#242424]">{payload.timeRangeLabel}</p>
            <div className="mt-1 flex items-center justify-between gap-2 rounded border border-[#d1d1d1] bg-white px-2.5 py-1.5 text-xs text-[#242424]">
              <span className="truncate">{payload.timeRangeValue}</span>
              <svg className="size-4 shrink-0 text-[#616161]" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </div>
            <div className="mt-0.5 h-px w-full bg-[#616161]" aria-hidden />
          </div>
        </div>

        <div className="mt-4 h-[120px] w-full max-w-[524px] rounded border border-[#e8e8e8] bg-white">
          <GoalChartPreview />
        </div>
      </div>

      <div className="flex min-h-[72px] flex-wrap items-center justify-end gap-2 border-t border-[#f0f0f0] px-6 py-4">
        <button
          type="button"
          className="rounded bg-[#5b5fc7] px-3 py-1.5 text-sm font-semibold text-white hover:opacity-95"
          onClick={() => onAction?.('open')}
        >
          Open
        </button>
        <button
          type="button"
          className="rounded border border-[#d1d1d1] bg-white px-3 py-1.5 text-sm font-semibold text-[#242424] hover:bg-[#fafafa]"
          onClick={() => onAction?.('askAgentforce')}
        >
          Ask Agentforce
        </button>
        <button
          type="button"
          className="max-w-full rounded border border-[#d1d1d1] bg-white px-3 py-1.5 text-left text-sm font-semibold text-[#242424] hover:bg-[#fafafa]"
          onClick={() => onAction?.('suggestedQuestion')}
        >
          {payload.suggestedQuestion}
        </button>
        <button
          type="button"
          className="flex size-8 shrink-0 items-center justify-center rounded border border-[#d1d1d1] bg-white hover:bg-[#fafafa]"
          aria-label="More"
          onClick={() => onAction?.('more')}
        >
          <svg className="size-4 text-[#242424]" viewBox="0 0 16 4" fill="currentColor" aria-hidden>
            <circle cx="2" cy="2" r="1.5" />
            <circle cx="8" cy="2" r="1.5" />
            <circle cx="14" cy="2" r="1.5" />
          </svg>
        </button>
      </div>
    </article>
  )
}

function GoalChartPreview() {
  return (
    <div className="relative flex h-full items-end justify-between px-3 pb-2 pt-4" aria-hidden>
      <div className="absolute inset-x-3 top-[38%] border-t-2 border-[#2e844a]" />
      <span className="absolute left-4 top-[28%] text-[11px] text-[#2e844a]">Goal</span>
      <svg viewBox="0 0 200 80" className="h-full w-full text-teams-brand" preserveAspectRatio="none">
        <path
          d="M0 60 L30 55 L60 48 L90 52 L120 38 L150 32 L180 28 L200 22 L200 80 L0 80 Z"
          fill="currentColor"
          opacity="0.1"
        />
        <path
          d="M0 60 L30 55 L60 48 L90 52 L120 38 L150 32 L180 28 L200 22"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        />
      </svg>
    </div>
  )
}
