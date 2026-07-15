/**
 * Composer "+" app picker overlay for the GA + Post-GA
 * "Record Mention" scripted flow (see {@link recordMentionScene}).
 *
 * Pixel-ported from the reference `Record_Mention_1_App_selection`
 * attachment — a compact floating menu anchored above the composer's
 * "+" icon (Add20Regular / "More actions" button in
 * {@link TeamsComposerBar}).  Two visual sections:
 *
 *   1. Native Teams actions (Schedule message · Set delivery options
 *      · Schedule meeting · Record video clip) — decorative-only
 *      rows that mirror what the real Teams composer surfaces from
 *      its `+` menu.
 *   2. Installed apps (Salesforce · Decisions · Jira Cloud · Miro ·
 *      Dropbox …) — only the first Salesforce row is interactive;
 *      clicking it fires `onSelectSalesforce` which the parent uses
 *      to pivot into the {@link RecordMentionSearchModal}.  Every
 *      other row is a static non-interactive placeholder matching
 *      the reference screenshot.  (`Internal - Salesforce` was
 *      pruned Jul 12 late-late-evening — a second Salesforce-icon
 *      row directly below the interactive one was reading as a
 *      confusing sibling of the primary Salesforce entry rather
 *      than as a distinct third-party integration.)
 *
 * Closes on backdrop click / Escape / any interactive row click.
 * Positioned via `position: fixed` with the anchor rect computed
 * by the caller (usually via a ref → `getBoundingClientRect()` on
 * the composer's `+` button).  The menu's bottom edge is pinned
 * ~6px above the anchor's top edge so it never overlaps the
 * button; the right edge lines up with the anchor's right edge
 * (falling back to the viewport's right padding when the anchor
 * would push the menu off-screen).
 */

import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import {
  Add20Regular,
  Attach20Regular,
  Calendar20Regular,
  ClockAlarm20Regular,
  Search16Regular,
  Send20Regular,
  Video20Regular,
} from '@fluentui/react-icons'
import sfConnectorAppIcon from '../assets/salesforce/sf-connector-app-icon.png'

/**
 * Anchor rect handed to the overlay so it can position itself
 * relative to the composer's `+` icon.  Callers typically derive
 * this from `buttonEl.getBoundingClientRect()`.
 */
export type AppPickerAnchorRect = {
  top: number
  left: number
  right: number
  bottom: number
  width: number
  height: number
}

type Props = {
  /**
   * Screen-space bounding rect of the composer's `+` icon.  The
   * menu positions its bottom edge just above `anchor.top` and
   * aligns its left edge to `anchor.left` (clamped to the viewport).
   */
  anchor: AppPickerAnchorRect
  onClose: () => void
  /** Fired when the seller clicks the `Salesforce` row. */
  onSelectSalesforce: () => void
}

const MENU_WIDTH = 320
const GAP_ABOVE_ANCHOR = 6
const VIEWPORT_EDGE_PADDING = 8

export function RecordMentionAppPickerOverlay({
  anchor,
  onClose,
  onSelectSalesforce,
}: Props) {
  const dialogRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  /*
   * Position the menu above the anchor.  The bottom edge sits
   * `GAP_ABOVE_ANCHOR` px above the anchor's top edge; the left
   * edge lines up with the anchor's left edge but clamps into the
   * viewport with `VIEWPORT_EDGE_PADDING` on each side so the
   * menu never leaks off-screen on narrow viewports.
   */
  const position = useMemo(() => {
    const viewportW = typeof window !== 'undefined' ? window.innerWidth : 1440
    const clampedLeft = Math.max(
      VIEWPORT_EDGE_PADDING,
      Math.min(anchor.left, viewportW - MENU_WIDTH - VIEWPORT_EDGE_PADDING),
    )
    const bottom = Math.max(
      VIEWPORT_EDGE_PADDING,
      (typeof window !== 'undefined' ? window.innerHeight : 900) - anchor.top + GAP_ABOVE_ANCHOR,
    )
    return { left: clampedLeft, bottom }
  }, [anchor.left, anchor.top])

  return (
    <div
      /*
        Transparent full-viewport backdrop — clicking anywhere off
        the menu closes it.  `z-40` layers just below the
        {@link RecordMentionSearchModal}'s `z-50` (see that file)
        so the search modal reads as a step-forward when the
        seller picks Salesforce.
      */
      className="fixed inset-0 z-40"
      role="presentation"
      onClick={onClose}
      data-name="RecordMentionAppPicker / backdrop"
    >
      <div
        ref={dialogRef}
        role="menu"
        aria-label="Insert from apps"
        className="fixed w-[320px] max-h-[460px] overflow-y-auto rounded-md border border-teams-border-subtle bg-white shadow-[0_12px_28px_rgb(0_0_0/0.22),0_0_0_1px_rgb(0_0_0/0.06)]"
        style={{ left: position.left, bottom: position.bottom }}
        onClick={(event) => event.stopPropagation()}
        data-name="RecordMentionAppPicker / menu"
      >
        <div className="px-2 pt-2 pb-1">
          <div className="relative">
            <Search16Regular
              className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-teams-text-secondary"
              aria-hidden
            />
            <input
              type="text"
              placeholder="Search for apps"
              aria-label="Search for apps"
              className="h-9 w-full rounded-md border border-teams-border-subtle bg-white pl-8 pr-3 text-[13px] leading-5 text-teams-text-primary outline-none placeholder:text-teams-text-secondary focus:border-teams-brand"
            />
          </div>
        </div>

        <div className="flex flex-col py-1">
          {/*
            Native Teams actions — decorative rows that mirror the
            real Teams composer `+` menu.  None are interactive
            (the demo only wires the Salesforce row below).
          */}
          <MenuRow icon={<Send20Regular className="size-5 text-teams-text-primary" />} label="Schedule message" />
          <MenuRow icon={<ClockAlarm20Regular className="size-5 text-teams-text-primary" />} label="Set delivery options" />
          <MenuRow icon={<Calendar20Regular className="size-5 text-teams-text-primary" />} label="Schedule meeting" />
          <MenuRow icon={<Video20Regular className="size-5 text-teams-text-primary" />} label="Record video clip" />
        </div>

        <div className="mx-2 h-px shrink-0 bg-teams-border-subtle" aria-hidden />

        <div className="flex flex-col py-1">
          {/*
            Installed apps — only the first Salesforce row is
            interactive.  Selecting it fires the parent handler
            which pivots the demo into
            {@link RecordMentionSearchModal}.
          */}
          <MenuRow
            icon={
              <img
                src={sfConnectorAppIcon}
                alt=""
                aria-hidden
                className="size-5 shrink-0 select-none object-contain"
              />
            }
            label="Salesforce"
            /*
              IMPORTANT: pivot to the search modal via
              `onSelectSalesforce` ONLY.  We deliberately do NOT
              call `onClose()` here — React 18 auto-batches every
              state update inside a single event handler, so
              firing `onClose()` immediately after
              `onSelectSalesforce()` used to enqueue
              `setRecordMentionStep('idle')` after
              `setRecordMentionStep('search')`, and the last write
              won → the modal never mounted and the picker just
              vanished.  The overlay unmounts on its own the
              moment `recordMentionStep` transitions away from
              `'app-picker'` (see the parent guard in
              {@link ChatMainStage}), so an explicit close call
              here is both redundant AND destructive.  Bugfix
              lands with the follow-on Jul 12 late-evening
              Record Mention flow pass.
            */
            onClick={onSelectSalesforce}
          />
          <MenuRow icon={<StaticSquareGlyph color="#3373d9" letter="d" />} label="Decisions" />
          <MenuRow icon={<StaticSquareGlyph color="#2684ff" letter="J" />} label="Jira Cloud" />
          <MenuRow icon={<StaticSquareGlyph color="#f5c518" letter="M" />} label="Miro" />
          <MenuRow icon={<StaticSquareGlyph color="#0061ff" letter="D" />} label="Dropbox" />
          <MenuRow icon={<Attach20Regular className="size-5 text-teams-text-primary" />} label="Attachment" />
        </div>

        <div className="flex shrink-0 items-center justify-end border-t border-teams-border-subtle px-2 py-2">
          <button
            type="button"
            aria-label="Get more apps"
            className="inline-flex items-center gap-1.5 rounded-md border border-teams-border-subtle bg-white px-2.5 py-1.5 text-[12px] leading-4 text-teams-text-primary hover:bg-teams-surface"
          >
            <Add20Regular className="size-4 text-teams-text-secondary" aria-hidden />
            Get more apps
          </button>
        </div>
      </div>
    </div>
  )
}

function MenuRow({
  icon,
  label,
  onClick,
}: {
  icon: ReactNode
  label: string
  onClick?: () => void
}) {
  const Wrapper = onClick ? 'button' : 'div'
  const wrapperProps = onClick
    ? { type: 'button' as const, onClick, role: 'menuitem' as const }
    : { role: 'menuitem' as const, 'aria-disabled': true as const }
  return (
    <Wrapper
      {...wrapperProps}
      className={`flex w-full items-center gap-3 px-3 py-2 text-left transition-colors ${
        onClick
          ? 'cursor-pointer hover:bg-teams-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teams-brand'
          : 'cursor-default text-teams-text-primary'
      }`}
    >
      <span className="grid size-5 shrink-0 place-items-center" aria-hidden>
        {icon}
      </span>
      <span className="truncate text-[13px] leading-5 text-teams-text-primary">{label}</span>
    </Wrapper>
  )
}

function StaticSquareGlyph({ color, letter }: { color: string; letter: string }) {
  return (
    <span
      aria-hidden
      className="grid size-5 place-items-center rounded-sm text-[11px] font-bold leading-none text-white"
      style={{ backgroundColor: color }}
    >
      {letter}
    </span>
  )
}
