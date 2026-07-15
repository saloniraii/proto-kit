/**
 * Listview record-preview popover.
 *
 * Rich hover affordance for cells that *are* a record reference
 * (e.g. the Name column on a Contact / Account / Lead / Opportunity
 * listview, the Account Name column on a Contact / Opportunity row).
 *
 * Why this exists:
 *   Plain text tooltips ({@link CellTooltip}) only surface the
 *   ellipsized value.  Record-reference cells benefit from a
 *   richer hover preview — record name, type, and a small
 *   two-column grid of key fields — so users can sanity-check the
 *   row *before* committing to a side-panel open.  Click on the
 *   cell still opens the canonical side panel; the popover is
 *   informational only.
 *
 * Behaviour model:
 *   - Open delay: 350ms hover dwell before the card appears.
 *     Long enough to not pop while scanning, short enough to feel
 *     responsive when the user pauses on a row.
 *   - Hover bridge: cell + popover share the open state via a
 *     50ms close grace, so the user can move from cell to popover
 *     (and back) without it disappearing.
 *   - Position: anchored to the cell's bottom-left with auto
 *     flip-to-top when the cell is in the lower half of the
 *     viewport — keeps the card visible without clipping at the
 *     scroll edge.
 *   - Portal: renders into `document.body` so the rounded /
 *     overflow-hidden listview chrome doesn't clip the card.
 *   - Escape dismisses, like Cell­Tooltip.
 *
 * Style: matches the Microsoft Teams Fluent 2 light surface
 * tokens — `bg-white`, `border-[#e0e0e0]`, soft shadow.  Sized to
 * the user-provided Salesforce hover-card mocks (≈280px wide,
 * icon tile, bold name, secondary record-type label, divider,
 * label/value field grid).
 */

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

const HOVER_OPEN_DELAY_MS = 350
const HOVER_CLOSE_GRACE_MS = 50
const POPOVER_GAP_PX = 6
const POPOVER_WIDTH = 280

export type RecordPreviewField = {
  /** Field label (e.g. "Account Name"). */
  label: string
  /** Field value — typically a short string. Long values wrap. */
  value: ReactNode
}

export type RecordPreviewData = {
  /**
   * Icon URL for the small leading tile (matches the row icon).
   * Optional — when omitted, the icon column is suppressed and
   * the header collapses to name + type only.
   */
  icon?: string
  /**
   * Record display name — rendered bold as the popover header.
   * Required.
   */
  name: string
  /**
   * Record type label (e.g. "Contact", "Account").  Rendered in
   * the secondary type ramp under the name.  Required.
   */
  type: string
  /**
   * Ordered field list — rendered as a two-column label/value
   * grid.  Empty array is valid (header-only preview).
   */
  fields: RecordPreviewField[]
}

type PreviewCoords = {
  top: number
  left: number
  /** True when the popover is anchored to the top of the cell (auto-flipped from bottom). */
  flipUp: boolean
}

type Props = {
  /** Resolved record summary — when `null`, the popover never opens. */
  data: RecordPreviewData | null
  /** The visible cell content. */
  children: ReactNode
  /** Optional wrapper class for the trigger element. */
  className?: string
}

export function RecordPreviewPopover({ data, children, className }: Props) {
  const triggerRef = useRef<HTMLSpanElement | null>(null)
  const openTimerRef = useRef<number | null>(null)
  const closeTimerRef = useRef<number | null>(null)
  const [open, setOpen] = useState(false)
  const [coords, setCoords] = useState<PreviewCoords | null>(null)

  const clearTimers = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current)
      openTimerRef.current = null
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }, [])

  const computeCoords = useCallback(() => {
    const trigger = triggerRef.current
    if (!trigger) return
    const rect = trigger.getBoundingClientRect()
    const viewportH = window.innerHeight
    /*
      Flip-up when there isn't comfortably 240px of room below the
      cell — keeps the preview from clipping against the viewport's
      bottom edge on dense lower-half rows.
    */
    const roomBelow = viewportH - rect.bottom
    const flipUp = roomBelow < 240
    setCoords({
      top: flipUp ? rect.top - POPOVER_GAP_PX : rect.bottom + POPOVER_GAP_PX,
      left: rect.left,
      flipUp,
    })
  }, [])

  const handleEnter = useCallback(() => {
    if (!data) return
    clearTimers()
    openTimerRef.current = window.setTimeout(() => {
      computeCoords()
      setOpen(true)
    }, HOVER_OPEN_DELAY_MS)
  }, [data, clearTimers, computeCoords])

  const handleLeave = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current)
      openTimerRef.current = null
    }
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false)
    }, HOVER_CLOSE_GRACE_MS)
  }, [])

  const handlePopoverEnter = useCallback(() => {
    /*
      When the cursor jumps from cell to popover during the close
      grace, cancel the pending close so the user can hover into
      the card freely.
    */
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const reposition = () => computeCoords()
    window.addEventListener('scroll', reposition, true)
    window.addEventListener('resize', reposition)
    return () => {
      window.removeEventListener('scroll', reposition, true)
      window.removeEventListener('resize', reposition)
    }
  }, [open, computeCoords])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  useEffect(() => () => clearTimers(), [clearTimers])

  return (
    <>
      <span
        ref={triggerRef}
        className={className}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
      >
        {children}
      </span>
      {open && coords && data
        ? createPortal(
            <div
              role="dialog"
              aria-label={`${data.name} preview`}
              onMouseEnter={handlePopoverEnter}
              onMouseLeave={handleLeave}
              style={{
                position: 'fixed',
                top: coords.top,
                left: coords.left,
                width: POPOVER_WIDTH,
                transform: coords.flipUp ? 'translateY(-100%)' : undefined,
                zIndex: 9999,
              }}
              className="overflow-hidden rounded-lg border border-[#e0e0e0] bg-white text-teams-text-primary shadow-[0_8px_24px_rgb(0_0_0/0.18)]"
            >
              {/* ── Header (icon + name + type) ── */}
              <div className="flex items-center gap-2.5 px-3 pt-3 pb-2">
                {data.icon ? (
                  <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-md bg-teams-brand-tint">
                    <img
                      src={data.icon}
                      alt=""
                      aria-hidden
                      draggable={false}
                      className="size-4 select-none object-contain"
                    />
                  </span>
                ) : null}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold leading-5 text-teams-text-primary">
                    {data.name}
                  </p>
                  <p className="truncate text-[12px] leading-4 text-teams-text-secondary">
                    {data.type}
                  </p>
                </div>
              </div>
              {data.fields.length > 0 ? (
                <>
                  {/*
                    Divider tone matches the standard Fluent 2 hairline
                    used across the prototype's listview / card chrome
                    so the preview reads in the same family.
                  */}
                  <div className="border-t border-[#ededed]" aria-hidden />
                  <dl className="grid grid-cols-2 gap-x-3 gap-y-2.5 px-3 py-3">
                    {data.fields.map((field) => (
                      <div key={field.label} className="min-w-0">
                        <dt className="text-[11px] font-normal leading-4 text-teams-text-secondary">
                          {field.label}
                        </dt>
                        <dd className="mt-0.5 truncate text-[12px] leading-4 text-teams-text-primary">
                          {field.value ?? '—'}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </>
              ) : null}
            </div>,
            document.body,
          )
        : null}
    </>
  )
}
