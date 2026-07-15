/**
 * Listview cell hover tooltip.  Replaces the native browser `title`
 * attribute on truncated listview cells with a fast (200ms), styled,
 * portal-rendered tooltip so users can recover ellipsized content
 * without waiting for the OS popup.
 *
 * Why a portal:  the listview chrome (article wrapper, row buttons)
 * uses `overflow-hidden rounded-xl` to clip rounded corners, which
 * also clips any absolutely-positioned child.  Rendering the
 * tooltip into `document.body` sidesteps the clip entirely.
 *
 * Why an overflow guard:  showing a tooltip for non-truncated text
 * is noise — users hover constantly while scanning a list.  We only
 * surface the popup when the inner span has been clipped
 * (`scrollWidth > clientWidth`), so cells whose values already fit
 * stay quiet.
 *
 * Style follows Microsoft's standard surface tooltip:  near-black
 * fill (`#1f1f1f`), 12px white text, soft drop shadow, 6px caret
 * pointing up at the cell.  Matches the Fluent UI tooltip token so
 * it reads as platform-native against Teams' white surface.
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { ReactNode } from 'react'

const HOVER_OPEN_DELAY_MS = 200
const TOOLTIP_GAP_PX = 6

type CellTooltipProps = {
  /**
   * The full string to surface on hover.  Pass the canonical
   * source string (e.g. `opp.name`), not a React node — keeps
   * the tooltip in sync regardless of any cell-level formatting
   * (pills, links, currency markup, etc.).
   */
  text: string
  /**
   * The visible cell content.  Typically the same string wrapped
   * in a `<span className="truncate">…</span>`, but can be any
   * React subtree (e.g. a pill / link).
   */
  children: ReactNode
  /**
   * Optional wrapper class for the trigger `<span>`.  Lets the
   * tooltip integrate into existing flex layouts without an
   * extra wrapper element disrupting cell alignment.
   */
  className?: string
  /**
   * When `true`, the truncation guard is bypassed and the
   * tooltip surfaces on every hover / focus (with the same 200
   * ms delay).  Use for affordance-labeling triggers that don't
   * carry visible text (e.g. an icon-only "Open in Salesforce"
   * button in a table row) where the `title` attribute would
   * be clipped by an ancestor's `overflow-hidden` clip.
   *
   * Truncated-only mode remains the default because listview
   * cells that already show their full value shouldn't compete
   * with the seller's scan by popping tooltips constantly.
   */
  alwaysShow?: boolean
}

export function CellTooltip({ text, children, className, alwaysShow = false }: CellTooltipProps) {
  const triggerRef = useRef<HTMLSpanElement | null>(null)
  const innerRef = useRef<HTMLSpanElement | null>(null)
  const openTimerRef = useRef<number | null>(null)
  const [open, setOpen] = useState(false)
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(null)

  const clearOpenTimer = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current)
      openTimerRef.current = null
    }
  }, [])

  /*
   * Resolve "is this cell actually clipped?" by walking every
   * `.truncate` descendant — listview cells now nest truncate
   * spans (an outer `flex-1 truncate` wrapper + an inner
   * `min-w-0 truncate` text span on icon cells / hyperlink
   * cells), and the OUTER flex wrapper does not always report
   * overflow even when the inner text span is clipped.  Walking
   * every truncate descendant means cells with icons / pills /
   * hyperlinks all light up the tooltip reliably.  Falls back
   * to the trigger element itself when no truncate descendant
   * exists so exotic call sites still produce a tooltip when
   * overflowing.
   */
  const isTruncated = useCallback((): boolean => {
    const trigger = triggerRef.current
    if (!trigger) return false
    const probes = trigger.querySelectorAll<HTMLElement>('.truncate')
    if (probes.length === 0) {
      return trigger.scrollWidth > trigger.clientWidth + 1
    }
    for (const probe of Array.from(probes)) {
      if (probe.scrollWidth > probe.clientWidth + 1) return true
    }
    return false
  }, [])

  const computeCoords = useCallback(() => {
    const trigger = triggerRef.current
    if (!trigger) return
    const rect = trigger.getBoundingClientRect()
    setCoords({
      top: rect.bottom + TOOLTIP_GAP_PX,
      left: rect.left + rect.width / 2,
    })
  }, [])

  const handleEnter = useCallback(() => {
    clearOpenTimer()
    if (!alwaysShow && !isTruncated()) return
    openTimerRef.current = window.setTimeout(() => {
      computeCoords()
      setOpen(true)
    }, HOVER_OPEN_DELAY_MS)
  }, [clearOpenTimer, computeCoords, isTruncated, alwaysShow])

  const handleLeave = useCallback(() => {
    clearOpenTimer()
    setOpen(false)
  }, [clearOpenTimer])

  const handleFocus = useCallback(() => {
    if (!alwaysShow && !isTruncated()) return
    computeCoords()
    setOpen(true)
  }, [computeCoords, isTruncated, alwaysShow])

  /*
   * Reposition the tooltip when the viewport changes shape so it
   * tracks the trigger during scroll / resize.  Skipped while
   * closed so we don't run listeners for nothing.
   */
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

  /* Esc dismisses the tooltip — matches platform keyboard expectations. */
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  useEffect(() => () => clearOpenTimer(), [clearOpenTimer])

  return (
    <>
      <span
        ref={triggerRef}
        className={className}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        onFocus={handleFocus}
        onBlur={handleLeave}
      >
        <span ref={innerRef} className="contents">
          {children}
        </span>
      </span>
      {open && coords
        ? createPortal(
            <div
              role="tooltip"
              style={{
                position: 'fixed',
                top: coords.top,
                left: coords.left,
                transform: 'translateX(-50%)',
                zIndex: 9999,
                pointerEvents: 'none',
              }}
              className="max-w-[320px]"
            >
              {/*
                Caret — small CSS triangle pointing up at the
                trigger cell.  Drawn via borders so it matches the
                tooltip fill exactly without a separate SVG asset.
              */}
              <div
                aria-hidden
                style={{
                  width: 0,
                  height: 0,
                  margin: '0 auto',
                  borderLeft: '5px solid transparent',
                  borderRight: '5px solid transparent',
                  borderBottom: '5px solid #1f1f1f',
                }}
              />
              <div className="whitespace-nowrap rounded bg-[#1f1f1f] px-2 py-1 text-[12px] leading-4 text-white shadow-[0_2px_8px_rgb(0_0_0/0.25)]">
                {text}
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  )
}
