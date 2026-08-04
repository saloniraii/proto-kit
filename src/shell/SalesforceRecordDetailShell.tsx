import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import {
  makeStyles,
  tokens,
} from '@fluentui/react-components'
import {
  Checkmark16Regular,
  ChevronDown16Regular,
  ChevronLeft16Regular,
  ChevronRight16Regular,
  Dismiss16Regular,
  Dismiss20Regular,
  Edit16Regular,
} from '@fluentui/react-icons'
import {
  HeaderMoreMenu,
  RefreshIconButton,
} from './SalesforceLeadUnfurlCard'
import { displayDateToIso, isoToDisplayDate } from './dateFieldFormat'
import { useTeamsTypography } from './teamsTypography'

/* -------------------------------------------------------------------------- */
/* Icons                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Detail-panel / task-module close icon. Re-exports the canonical
 * Fluent UI `Dismiss20Regular` glyph so call sites importing
 * `IconClose` from this module keep working — and so the call
 * site doesn't need its own Fluent icon import. The 20×20 size
 * matches the panel/modal close-affordance footprint everywhere
 * the icon is rendered (right-rail SalesforceRecordDetailShell
 * header + SalesforceRecordTaskModuleModal header).
 */
export const IconClose = Dismiss20Regular

/* -------------------------------------------------------------------------- */
/* Pills                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Phase 5 — Griffel slots for {@link CategoryPill}. Five categorical
 * tones, each bound to a live `tokens.colorPalette*Background*` /
 * `Foreground*` pair. `brand` keeps the Teams-canonical brand
 * background-2 / foreground-2 pairing so categorical "Teams"
 * markers stay visually aligned with the rest of the chat-side
 * record cards.
 */
const useCategoryPillStyles = makeStyles({
  brand: {
    backgroundColor: tokens.colorBrandBackground2,
    color: tokens.colorBrandForeground2,
  },
  teal: {
    backgroundColor: tokens.colorPaletteTealBackground2,
    color: tokens.colorPaletteTealForeground2,
  },
  rose: {
    backgroundColor: tokens.colorPalettePinkBackground2,
    color: tokens.colorPalettePinkForeground2,
  },
  amber: {
    backgroundColor: tokens.colorPaletteMarigoldBackground1,
    color: tokens.colorPaletteMarigoldForeground1,
  },
  emerald: {
    backgroundColor: tokens.colorPaletteGreenBackground1,
    color: tokens.colorPaletteGreenForeground1,
  },
})

/** Generic categorical pill. Color picked by tone (Griffel-bound). */
export function CategoryPill({
  label,
  tone,
}: {
  label: string
  tone: 'brand' | 'teal' | 'rose' | 'amber' | 'emerald'
}) {
  const typography = useTeamsTypography()
  const styles = useCategoryPillStyles()
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 ${typography.statusPill} ${styles[tone]}`}
    >
      {label}
    </span>
  )
}

/**
 * Owner name renderer used inside the side-panel `FieldRow`s for
 * "Lead Owner", "Account Owner", "Contact Owner", and "Opportunity
 * Owner".  Renders the name as a brand-color underlined hyperlink
 * (matching the CellTooltip record-link styling used elsewhere in
 * the prototype) instead of the previous avatar + pill chip — gives
 * the seller the same "click the name to dig in" affordance across
 * adaptive cards, listviews, and detail panels.
 *
 * `initials` is accepted but no longer rendered (we dropped the
 * avatar circle when switching to a link-style name); keeping the
 * prop in the signature lets the four detail panels keep passing
 * `ownerInitials(name)` without each having to be patched.
 */
export function OwnerPill({
  name,
  isCurrentUser,
}: {
  name: string
  isCurrentUser?: boolean
  /** Initials are accepted for backward compatibility but no longer rendered. */
  initials?: string
}) {
  return (
    <span className="min-w-0 truncate font-medium text-teams-brand underline decoration-teams-brand/40 underline-offset-2 group-hover/value:decoration-teams-brand/80">
      {name}
      {isCurrentUser ? ' (you)' : null}
    </span>
  )
}


/* -------------------------------------------------------------------------- */
/* Field row                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Inline-edit descriptor for a single {@link FieldRow}. Mirrors the
 * shape of the listview's column-level `editable` / `editKind` /
 * `editOptions` / `editValue` quartet so chat-side and panel-side
 * editing share one UX vocabulary:
 *
 *   - `kind`   — `'text'` (default) renders a focused `<input>`,
 *                `'select'` renders an option `<select>`,
 *                `'date'`   renders a native `<input type="date">`
 *                that opens the OS calendar picker. The descriptor
 *                still trades the field value as the canonical
 *                human-readable `Mmm d, yyyy` string — the editor
 *                converts to/from ISO internally so call sites stay
 *                agnostic of the picker's storage format.
 *   - `options` — choice list for `kind: 'select'`; ignored otherwise.
 *   - `value`   — current persisted draft. Seeded into the editor's
 *                local `draft` state on mount so the user starts with
 *                their last committed text instead of an empty input.
 *   - `onCommit` — fired with the editor's draft on Enter / blur /
 *                option-change / check-button click. The parent
 *                stores the value into its `Record<string, string>`
 *                edits map and re-renders the row's read-only
 *                `children` (which already reflect the latest edit
 *                via the parent's lookup).
 */
export type FieldRowEditDescriptor = {
  kind?: 'text' | 'select' | 'date'
  options?: readonly string[]
  value: string
  onCommit: (next: string) => void
}

/**
 * Single-row label/value pair styled to match the Slack-style record
 * unfurl card field grid. Two variants:
 *
 *   - Default (`stacked` unset / `false`) — label on the left in a
 *     fixed 140 px column, value on the right. 13 px regular
 *     `teams-text-secondary` label, 14 px medium `teams-text-primary`
 *     value (semi-bold, not bold — see Teams Fluent type ramp).
 *   - `stacked` — label on top, value below. Matches the adaptive
 *     card's `StackedFactSet` rendering pixel-for-pixel so a record
 *     card and its side-panel expansion read as the same layout.
 *
 * When an `edit` descriptor is supplied, the value cell grows a
 * hover-revealed pencil affordance. Clicking it swaps the read-only
 * value for the same `<input>` / `<select>` editor used by the
 * listview cell, with Enter / Escape / check / dismiss controls
 * matching the table's `InlineEditEditor` UX.
 *
 * No row dividers — adjacent groups use {@link FieldSectionDivider}
 * for separation.
 */
export function FieldRow({
  label,
  children,
  empty,
  stacked = true,
  edit,
}: {
  label: string
  children?: ReactNode
  /** When true the value column renders as a placeholder ("Select option"). */
  empty?: boolean
  /**
   * When true (default) the field renders with the label stacked above
   * the value. When false the field renders in the two-column grid
   * (label on left, value on right).
   */
  stacked?: boolean
  /**
   * When supplied, the row becomes inline-editable — the value cell
   * grows a hover-revealed pencil affordance and renders the inline
   * editor when the pencil is clicked. Omit on read-only fields
   * (IDs, computed scores, totals, attribution links).
   */
  edit?: FieldRowEditDescriptor
}) {
  const [editing, setEditing] = useState(false)

  const valueNode = empty ? (
    <span className="inline-flex items-center gap-1 font-normal text-teams-text-secondary">
      <span aria-hidden>⊖</span> Select option
    </span>
  ) : (
    (children ?? <span className="font-normal text-teams-text-secondary">—</span>)
  )

  /*
   * Value cell — three states:
   *
   *   1. `editing && edit` → live `FieldRowEditor` (text / select /
   *      date input, swapped in at the moment edit mode opens).
   *   2. `edit` (read display) → the entire value chunk renders as a
   *      `<button>` so clicking anywhere on the value (the text,
   *      the pill, the avatar) enters edit mode.  Matches Lightning
   *      Record Edit Form's "click the value, not a pencil" pattern.
   *      Pencil sticks around as a visual indicator at 60% opacity
   *      so users with eye-tracking habits still spot the edit
   *      affordance without having to discover-by-hover.
   *   3. Read-only (no `edit` descriptor) → plain div, no hover
   *      state, no click target.  Computed score fields stay
   *      unambiguously static.
   */
  let valueCell: ReactNode
  if (editing && edit) {
    valueCell = (
      <FieldRowEditor
        label={label}
        edit={edit}
        onDone={() => setEditing(false)}
      />
    )
  } else if (edit) {
    valueCell = (
      <button
        type="button"
        aria-label={`Edit ${label}`}
        onClick={(event: MouseEvent<HTMLButtonElement>) => {
          event.preventDefault()
          event.stopPropagation()
          setEditing(true)
        }}
        /*
         * Full-row click target — `-mx-1 px-1 py-0.5` extends the
         * hit area slightly past the value text without shifting
         * the layout (negative margin compensates for the inner
         * padding).  Subtle brand-tint hover tells users the row
         * is interactive; full focus ring for keyboard activation.
         *
         * Pencil renders only when the parent FieldRow is hovered
         * or focused — keeps the panel calm at rest and reveals
         * the affordance progressively as the user explores rows.
         * Driven by the `group/field-row` class on the FieldRow
         * wrapper plus `group/value` here for the button-local
         * brand-tint hover background.
         */
        className="group/value -mx-1 flex w-full min-w-0 items-center gap-1.5 rounded px-1 py-0.5 text-left transition-colors hover:bg-teams-brand-tint/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
      >
        <span className="min-w-0 flex-1">{valueNode}</span>
        <Edit16Regular
          aria-hidden
          className="size-3.5 shrink-0 text-teams-brand opacity-0 transition-opacity group-hover/field-row:opacity-100 group-focus-within/field-row:opacity-100"
        />
      </button>
    )
  } else {
    valueCell = (
      <div className="flex min-w-0 items-center gap-1.5">
        <div className="min-w-0 flex-1">{valueNode}</div>
      </div>
    )
  }

  if (stacked) {
    /*
     * Stacked variant — bare flex column with no internal
     * padding or hover background.  Padding lives on the parent
     * grid (`px-6 pt-4 pb-6` + `gap-x-6 gap-y-3`) inside
     * RecordDetailsCard so each FieldRow slots in as a clean
     * grid cell matching the AdaptiveOpportunityCard
     * label-stacked-over-value pattern.
     */
    return (
      <div className="group/field-row flex min-w-0 flex-col gap-1">
        <p className="text-[12px] font-normal leading-4 text-teams-text-secondary">{label}</p>
        <div className="min-w-0 text-[13px] font-normal leading-5 text-teams-text-primary">
          {valueCell}
        </div>
      </div>
    )
  }

  /*
   * Non-stacked variant — horizontal `label  value` layout matching
   * the Salesforce Lightning Record Edit Form rhythm shown in the
   * compact side-panel "Record details" card.  Label/value font
   * sizes were dropped one step (label `12px` regular secondary;
   * value `13px` normal primary) so they read at the same weight
   * as the listview body cells — keeps the visual rhythm
   * continuous across the row → side-panel hand-off and matches
   * the Jun 17 design feedback ("smaller yet still accessible,
   * match this font" referencing a listview cell).
   */
  return (
    <div
      className={`group/field-row grid grid-cols-[120px_minmax(0,1fr)] items-start gap-3 px-4 py-2 ${
        edit ? 'transition-colors hover:bg-black/[0.02]' : ''
      }`}
    >
      <p className="text-[12px] font-normal leading-5 text-teams-text-secondary">{label}</p>
      <div className="min-w-0 text-[13px] font-normal leading-5 text-teams-text-primary">
        {valueCell}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Calendar popover                                                           */
/* -------------------------------------------------------------------------- */

/**
 * Compact Fluent-styled calendar popover used by the date editor
 * in {@link FieldRowEditor}.  Replaces the native
 * `<input type="date">` so the prev/next month chevrons + the
 * MMM YYYY header are always visible (the native popup buries
 * them behind a glyph click).
 *
 *   ┌────────────────────────────────┐
 *   │  ‹      June 2026         ›   │
 *   │  Su Mo Tu We Th Fr Sa          │
 *   │   1  2  3  4  5  6  7          │
 *   │   …                            │
 *   └────────────────────────────────┘
 *
 * `selected` is an ISO `yyyy-mm-dd` string; the popover opens
 * pointed at the selected month, falling back to today's month
 * when no value is set.  Clicking a day commits immediately
 * via `onCommit(iso)` — there's no intermediate "Apply"
 * button so the picker behaves like the rest of the panel's
 * inline editors (the green-checkmark / red-X footer next to
 * the popover stays the canonical cancel hatch).
 */
/**
 * Inline calendar widget — month header with prev/next chevrons +
 * weekday strip + 6×7 day grid.  Same chrome the
 * {@link CalendarPopover} surfaces, but rendered as a plain
 * inline `<div>` so callers can drop the picker straight into
 * a field row (e.g. the New Task modal's Due Date and the
 * Opportunity panel's Close Date) without the click-to-open
 * popover indirection.
 *
 * The widget is fully controlled — the parent owns the selected
 * date (ISO `yyyy-mm-dd`) and re-renders when the user picks a
 * cell.  View-month state stays local because callers don't
 * usually care which month is showing; it auto-resets to the
 * selected month whenever the controlled `selected` changes
 * across an unmount/remount.
 */
export function CalendarBody({
  selected,
  onCommit,
  className,
}: {
  /** Selected date in ISO `yyyy-mm-dd` shape; empty string for unselected. */
  selected: string
  /** Fires with the picked day in ISO shape every time the user clicks a cell. */
  onCommit: (iso: string) => void
  /** Override container className; defaults to the popover's bordered card chrome. */
  className?: string
}) {
  const today = useMemo(() => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    return d
  }, [])

  const selectedDate = useMemo(() => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(selected)
    if (!m) return null
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  }, [selected])

  const [viewMonth, setViewMonth] = useState<Date>(() => {
    const base = selectedDate ?? today
    return new Date(base.getFullYear(), base.getMonth(), 1)
  })

  const monthLabel = viewMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })

  /*
   * Build a flat 6×7 = 42-cell day grid for the visible month.
   * Cells before the 1st (and after the last) carry the
   * adjacent-month days so the grid stays a clean rectangle —
   * those cells render greyed out and are still clickable so
   * the user can navigate across month boundaries without
   * touching the chevrons.
   */
  const cells = useMemo(() => {
    const firstOfMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), 1)
    const startWeekday = firstOfMonth.getDay()
    const start = new Date(firstOfMonth)
    start.setDate(start.getDate() - startWeekday)
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(start)
      d.setDate(start.getDate() + i)
      d.setHours(0, 0, 0, 0)
      return d
    })
  }, [viewMonth])

  function toIso(d: Date): string {
    const yyyy = d.getFullYear()
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const dd = String(d.getDate()).padStart(2, '0')
    return `${yyyy}-${mm}-${dd}`
  }

  function shiftMonth(delta: number) {
    setViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1))
  }

  return (
    <div
      role="dialog"
      aria-label="Pick a date"
      className={
        className ??
        'w-[260px] rounded-md border border-[#d6d6d6] bg-white p-2 shadow-[0_8px_24px_rgb(0_0_0/0.18)]'
      }
      onClick={(event) => event.stopPropagation()}
      onMouseDown={(event) => event.preventDefault()}
    >
      <div className="flex items-center justify-between gap-1 px-1 pb-1.5">
        <button
          type="button"
          aria-label="Previous month"
          onClick={() => shiftMonth(-1)}
          className="grid size-7 place-items-center rounded text-teams-text-primary hover:bg-[#f0f0f7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-1px] focus-visible:outline-teams-brand"
        >
          <ChevronLeft16Regular className="size-4" aria-hidden />
        </button>
        <span className="min-w-0 truncate text-[13px] font-semibold leading-5 text-teams-text-primary">
          {monthLabel}
        </span>
        <button
          type="button"
          aria-label="Next month"
          onClick={() => shiftMonth(1)}
          className="grid size-7 place-items-center rounded text-teams-text-primary hover:bg-[#f0f0f7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-1px] focus-visible:outline-teams-brand"
        >
          <ChevronRight16Regular className="size-4" aria-hidden />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-0.5 px-0.5 pb-1 text-center text-[11px] font-medium leading-5 text-teams-text-secondary">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-0.5 px-0.5 pb-0.5">
        {cells.map((d) => {
          const inCurrentMonth = d.getMonth() === viewMonth.getMonth()
          const isToday = d.getTime() === today.getTime()
          const isSelected =
            selectedDate !== null && d.getTime() === selectedDate.getTime()
          const base =
            'grid h-7 w-full place-items-center rounded text-[12px] leading-5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-1px] focus-visible:outline-teams-brand'
          const tone = isSelected
            ? 'bg-teams-brand text-white hover:bg-teams-brand'
            : inCurrentMonth
              ? `text-teams-text-primary hover:bg-teams-brand-tint ${isToday ? 'font-semibold ring-1 ring-inset ring-teams-brand' : ''}`
              : 'text-teams-text-secondary/60 hover:bg-[#f5f5f7]'
          return (
            <button
              key={toIso(d)}
              type="button"
              onClick={() => onCommit(toIso(d))}
              aria-label={d.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
              aria-pressed={isSelected}
              className={`${base} ${tone}`}
            >
              {d.getDate()}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function CalendarPopover({
  selected,
  onCommit,
  anchorRef,
}: {
  selected: string
  onCommit: (iso: string) => void
  /**
   * Element the popover anchors below.  Used to compute the
   * fixed-position viewport coordinates the portal renders at —
   * mounting the popover at `document.body` escapes every `overflow:
   * hidden` ancestor (the unfurled card, the chat-bubble wrapper,
   * etc.), so the calendar always renders in full even when the
   * embedding card is narrower than 260px or has clipped overflow.
   */
  anchorRef: React.RefObject<HTMLElement | null>
}) {
  /*
   * Position the portal-mounted popover under the anchor button.
   * Re-measured on scroll / resize so the picker stays glued to the
   * field even when the chat scroll position shifts or the seller
   * resizes the panel.  `pos === null` until the first mount
   * measurement so the popover doesn't paint at (0, 0) on its
   * first frame.
   *
   * `maxHeight` clamps the popover to whatever vertical room is
   * left in the viewport so an off-canvas anchor (long inline
   * card, short window, dev tools open) doesn't crop the bottom
   * weeks off the grid.  The popover itself surfaces a vertical
   * scroll bar when that clamp kicks in.  When the trigger
   * sits closer to the bottom of the viewport than the top, the
   * popover flips above the anchor instead — same logic
   * Salesforce's own date pickers use.
   */
  const [pos, setPos] = useState<
    { top: number; left: number; minWidth: number; maxHeight: number } | null
  >(null)
  useLayoutEffect(() => {
    function measure() {
      const el = anchorRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const POPOVER_WIDTH = 260
      const POPOVER_HEIGHT = 280
      const VIEWPORT_PADDING = 8
      const desiredLeft = rect.left
      const maxLeft =
        window.innerWidth - POPOVER_WIDTH - VIEWPORT_PADDING
      const clampedLeft = Math.max(
        VIEWPORT_PADDING,
        Math.min(desiredLeft, maxLeft),
      )
      const spaceBelow = window.innerHeight - rect.bottom - VIEWPORT_PADDING
      const spaceAbove = rect.top - VIEWPORT_PADDING
      const fitsBelow = spaceBelow >= POPOVER_HEIGHT
      const flipAbove = !fitsBelow && spaceAbove > spaceBelow
      const top = flipAbove
        ? Math.max(VIEWPORT_PADDING, rect.top - 4 - Math.min(POPOVER_HEIGHT, spaceAbove))
        : rect.bottom + 4
      const maxHeight = flipAbove ? Math.max(160, spaceAbove) : Math.max(160, spaceBelow)
      setPos({
        top,
        left: clampedLeft,
        minWidth: Math.max(rect.width, POPOVER_WIDTH),
        maxHeight,
      })
    }
    measure()
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure, true)
    return () => {
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure, true)
    }
  }, [anchorRef])

  if (pos === null) return null
  return createPortal(
    <div
      /*
       * Portal-mounted so the popover escapes every `overflow:
       * hidden` ancestor between the inline field editor and the
       * viewport — embedded card, chat-bubble wrapper, scroll
       * container, etc.  Fixed positioning paired with the
       * useLayoutEffect-measured anchor rect keeps the popover
       * glued under the date button across scrolls / resizes.
       * `maxHeight` + `overflow-y-auto` keep the popover safely
       * inside the viewport on short windows.
       */
      style={{
        position: 'fixed',
        top: pos.top,
        left: pos.left,
        minWidth: pos.minWidth,
        maxHeight: pos.maxHeight,
      }}
      className="z-[100] overflow-y-auto"
    >
      <CalendarBody selected={selected} onCommit={onCommit} />
    </div>,
    document.body,
  )
}

/**
 * Editor mounted only while a {@link FieldRow} is in edit mode.
 * Seeds `draft` once from `edit.value` and auto-focuses the input
 * (or select) in a layout effect — the focus is a side-effect on the
 * DOM, not a state update, so the `react-hooks/set-state-in-effect`
 * rule doesn't fire. Mirrors the listview's `InlineEditEditor` UX
 * pixel-for-pixel so users see the same affordance whether they
 * trigger editing from a list row or a panel row.
 */
function FieldRowEditor({
  label,
  edit,
  onDone,
}: {
  label: string
  edit: FieldRowEditDescriptor
  onDone: () => void
}) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const selectRef = useRef<HTMLSelectElement | null>(null)
  /*
   * The date editor's anchor button — focused on entry so keyboard
   * users land inside the editor frame; the `<CalendarPopover>`
   * below it surfaces the visible prev/next month chrome the user
   * actually drives the picker with.
   */
  const dateRef = useRef<HTMLButtonElement | null>(null)
  /*
   * Outer wrapper for the date editor; used as the click-outside
   * boundary so a click on the calendar popover doesn't dismiss
   * the editor before the day-cell handler can commit.
   */
  const dateContainerRef = useRef<HTMLDivElement | null>(null)
  /*
   * The date editor stores its draft in ISO `yyyy-mm-dd` shape so
   * {@link CalendarPopover} (and the legacy display-formatter)
   * receive a string they can parse. All other editors stay in
   * the canonical display string.
   */
  const [draft, setDraft] = useState<string>(() =>
    edit.kind === 'date' ? displayDateToIso(edit.value) : edit.value,
  )
  /*
   * Snapshot of the initial draft, used as the "no-change baseline"
   * for the commit / cancel button reveal.  We only want the
   * green-check + red-X buttons to appear once the seller has
   * actually touched the field — until then the editor surface is
   * calm (input chrome only) so the user isn't pushed to commit
   * an unintentional same-value save.
   */
  const initialDraft = useRef<string>(draft).current
  const hasChange = draft !== initialDraft

  useLayoutEffect(() => {
    if (edit.kind === 'select') {
      selectRef.current?.focus()
      return
    }
    if (edit.kind === 'date') {
      dateRef.current?.focus()
      return
    }
    const el = inputRef.current
    if (!el) return
    el.focus()
    el.select()
  }, [edit.kind])

  function commit(value: string) {
    /*
     * Date editor stores ISO internally but every consumer (record
     * panels, list views, edits map) expects the human-readable
     * "Mmm d, yyyy" shape — convert before handing off.
     */
    const out = edit.kind === 'date' ? isoToDisplayDate(value) : value
    edit.onCommit(out)
    onDone()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement | HTMLSelectElement>) {
    if (event.key === 'Enter') {
      event.preventDefault()
      commit(draft)
    } else if (event.key === 'Escape') {
      event.preventDefault()
      onDone()
    }
  }

  return (
    <div
      className="flex min-w-0 items-center gap-1"
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => event.stopPropagation()}
    >
      {edit.kind === 'select' ? (
        <select
          ref={selectRef}
          value={draft}
          onChange={(event) => {
            const next = event.target.value
            setDraft(next)
            commit(next)
          }}
          onBlur={() => commit(draft)}
          onKeyDown={handleKeyDown}
          aria-label={`Edit ${label}`}
          className="h-7 min-w-0 flex-1 rounded border border-teams-brand bg-white px-2 text-[14px] leading-5 text-teams-text-primary outline-none focus:ring-2 focus:ring-teams-brand/30"
        >
          {(edit.options ?? []).map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      ) : edit.kind === 'date' ? (
        /*
         * Date editor — read-only summary chip + always-open
         * Fluent calendar popover.  The chip echoes the current
         * draft in the canonical "Mmm d, yyyy" shape (or a
         * "Select a date…" placeholder when empty) so the row's
         * value stays legible while the popover floats below;
         * the popover itself surfaces the prev/next month
         * chevrons + MMM YYYY header inline so the user can
         * land on a different month without re-opening a system
         * picker.  Clicking a day commits immediately via the
         * shared `commit(next)` helper — the green-checkmark /
         * red-X buttons on the right of the row stay the
         * keyboard escape hatch.
         */
        <div ref={dateContainerRef} className="relative flex min-w-0 flex-1">
          <button
            ref={dateRef}
            type="button"
            aria-label={`Edit ${label}`}
            aria-haspopup="dialog"
            className="flex h-7 min-w-0 flex-1 items-center justify-between gap-1 rounded border border-teams-brand bg-white px-2 text-[14px] leading-5 text-teams-text-primary outline-none focus:ring-2 focus:ring-teams-brand/30"
          >
            <span className="min-w-0 truncate">
              {draft ? isoToDisplayDate(draft) : 'Select a date…'}
            </span>
            <ChevronDown16Regular aria-hidden className="size-3.5 text-teams-text-secondary" />
          </button>
          <CalendarPopover
            selected={draft}
            anchorRef={dateRef}
            onCommit={(next) => {
              setDraft(next)
              commit(next)
            }}
          />
        </div>
      ) : (
        <input
          ref={inputRef}
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={() => commit(draft)}
          onKeyDown={handleKeyDown}
          aria-label={`Edit ${label}`}
          className="h-7 min-w-0 flex-1 rounded border border-teams-brand bg-white px-2 text-[14px] leading-5 text-teams-text-primary outline-none focus:ring-2 focus:ring-teams-brand/30"
        />
      )}
      {/*
        Commit / cancel buttons appear only after the seller has
        actually changed the draft (Jun 22 design call) — until
        then the editor reads as a calm "you can type / pick"
        affordance without prematurely advertising a save action.
        Keyboard escape hatches (Enter to commit, Escape to
        cancel, blur to auto-commit on text) still work without
        the buttons being visible.
      */}
      {hasChange ? (
        <span className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            aria-label="Commit edit"
            onMouseDown={(event) => event.preventDefault()}
            onClick={(event) => {
              event.stopPropagation()
              commit(draft)
            }}
            className="grid size-6 place-items-center rounded text-teams-brand hover:bg-teams-brand-tint focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-1px] focus-visible:outline-teams-brand"
          >
            <Checkmark16Regular className="size-3.5" aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Cancel edit"
            onMouseDown={(event) => event.preventDefault()}
            onClick={(event) => {
              event.stopPropagation()
              onDone()
            }}
            className="grid size-6 place-items-center rounded text-teams-text-secondary hover:bg-[#f0f0f7] hover:text-teams-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-1px] focus-visible:outline-teams-brand"
          >
            <Dismiss16Regular className="size-3.5" aria-hidden />
          </button>
        </span>
      ) : null}
    </div>
  )
}

/**
 * Inset hairline divider that separates groups of FieldRows inside a
 * RecordDetailsCard.  Renders as a full-width grid cell
 * (`col-span-full`) so the line spans both columns of the 2-column
 * field grid instead of being clipped to a single cell, and uses
 * `teams-border-subtle` (#f0f0f0) for the lightest possible
 * separation.  Vertical breathing room (`my-1`) keeps the section
 * groups visually distinct without doubling the grid gap.
 */
export function FieldSectionDivider() {
  return (
    <div className="col-span-full my-1">
      <div className="h-px bg-teams-border-subtle" />
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Inner record card — the "Record details" tab body                          */
/* -------------------------------------------------------------------------- */

type RecordDetailsCardProps = {
  /** Imported PNG URL for the Salesforce object icon. */
  iconUrl: string
  /** Display name shown inside the inner record card header. */
  name: string
  /** Subtitle below the name (e.g. "Lead", "Account", "Contact", "Opportunity"). */
  recordTypeLabel: string
  /** Optional pill rendered to the right of the name (Status / Type / Stage). */
  headerPill?: ReactNode
  /** Salesforce URL bound to the kebab "Open in Salesforce" / Copy link / Share options. */
  url: string
  /** FieldRow children rendered inside the inner record card body. */
  children: ReactNode
  /**
   * @deprecated The card no longer renders an attribution footer
   * (the freshness signal moved to the side-panel header's refresh
   * button).  Prop is retained for API compatibility with chat-side
   * inline card hosts that still pass an updatedAt stamp — passed
   * values are ignored.
   */
  attributionUpdatedAt?: string
  /**
   * When `true`, the card omits its inner avatar / name / record-
   * type / kebab header (and the divider below it).  Used by the
   * Jun 18 redesigned side-panel shell, which owns its own sticky
   * identity strip + actions row above the scroll body — letting
   * the card drop its duplicate inner header.  Defaults to `false`
   * so chat-side inline card hosts (which don't have a panel
   * shell) keep rendering the identity strip.
   */
  hideHeader?: boolean
  /**
   * @deprecated Card no longer renders any footer band internally.
   * Prop preserved for back-compat; value is ignored.
   */
  hideFooter?: boolean
  /**
   * FieldRow count that the body renders in **compact** mode.  When
   * supplied AND smaller than `totalFieldCount` the card mounts a
   * "See all (N) fields" / "See less" toggle that flips the body
   * between compact and expanded via {@link RecordDetailsCompactContext}.
   *
   * Counts are passed in by the panel (not derived from `children`)
   * because the body is wrapped in a sub-component
   * (e.g. `SalesforceContactDetailBody`) — RecordDetailsCard can't
   * see the underlying FieldRows from outside without invoking the
   * body, which would corrupt React's hook tracking.
   */
  compactFieldCount?: number
  /**
   * Total FieldRow count surfaced in the "See all (N) fields"
   * toggle label.  When equal to / less than `compactFieldCount` the
   * toggle is suppressed (everything fits in compact mode).
   */
  totalFieldCount?: number
  /**
   * Optional pinned footer rendered inside the card's white surface
   * (under the field grid + the See all / See less toggle).  Used
   * by side-panel hosts to surface a "Save Changes" / "Cancel"
   * action bar attached directly to the Record Details section
   * (per the Jun 17 redesign — see SalesforceRecordDetailShell
   * call-site comments).  When omitted, the card ends at the
   * field grid + toggle.
   */
  cardFooter?: ReactNode
  /**
   * When `true`, the card mounts with the long-tail fields already
   * expanded (See less / collapse affordance visible on first
   * paint).  Defaults to `false` so the standard side-panel still
   * boots compact.  The unfurl card's "See more" modal flips this
   * on so clicking See more on the chat-side card opens the modal
   * with every field already visible.
   */
  defaultExpanded?: boolean
}

/**
 * Context surfaced by {@link RecordDetailsCard} so the per-record
 * detail body (`SalesforceContactDetailBody`, `…AccountDetailBody`,
 * etc.) can read whether the parent card is in compact mode and
 * render only the FieldRows above the first FieldSectionDivider
 * when `compact === true`.  Default value is `{ compact: false }`
 * so hosts that mount the body outside a `RecordDetailsCard` (e.g.
 * chat-side unfurl expansions) keep rendering the full field set.
 */
export const RecordDetailsCompactContext = createContext<{ compact: boolean }>({
  compact: false,
})

/**
 * Inner "Record details" card — the white bordered article that hosts
 * the record's avatar header, name + pill, kebab menu, and a single
 * column of FieldRows.
 *
 * Per the Jun 17 redesign the card always carries its own avatar +
 * name + record-type header (the outer panel shell no longer
 * surfaces the icon/recordType — see
 * {@link SalesforceRecordDetailShell}). Hosts can pass
 * `compactFieldCount` + `totalFieldCount` to surface a compact-mode
 * preview that clips at the first FieldSectionDivider, with a
 * "See all (N) fields" toggle at the bottom of the card.  Children
 * receive the current compact state via
 * {@link RecordDetailsCompactContext}.
 */
export function RecordDetailsCard({
  iconUrl,
  name,
  recordTypeLabel,
  headerPill,
  url,
  children,
  compactFieldCount,
  totalFieldCount,
  cardFooter,
  hideHeader = false,
  defaultExpanded = false,
}: RecordDetailsCardProps) {
  const typography = useTeamsTypography()
  const [expanded, setExpanded] = useState(defaultExpanded)
  /*
   * Toggle gating — show the "See all (N) fields" button only when
   * the host advertises both a compact slice AND a total greater
   * than that slice.  Otherwise (e.g. chat-side unfurl, or a
   * record with no divider) the card renders its body verbatim
   * with no toggle band.
   */
  const showToggle =
    typeof compactFieldCount === 'number' &&
    typeof totalFieldCount === 'number' &&
    totalFieldCount > compactFieldCount
  const compact = showToggle && !expanded

  return (
    <article
      className="overflow-hidden rounded-md border border-[#c8cadf] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.06)]"
      data-name="RecordDetailsCard / record card (adaptive)"
    >
      {/*
        Inner avatar / name / record-type header — owned by the
        card by default so chat-side inline expansions of unfurl
        cards (which don't have a panel shell around them) still
        carry an identity strip.  Side-panel hosts pass
        `hideHeader` to suppress the strip since the new shell
        (Jun 18 redesign) owns its own sticky identity row above
        the scroll body — duplicating it inside the card would
        double-stamp the icon + name.  When hidden, the inner
        kebab is also suppressed because it relocated to the
        shell's row-1 actions cluster.
      */}
      {hideHeader ? null : (
        <>
          <header className="flex items-center gap-3 px-4 py-3">
            <img
              src={iconUrl}
              alt=""
              aria-hidden
              className="size-9 shrink-0 select-none"
              draggable={false}
            />
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-center gap-2">
                <p className={`truncate text-teams-text-primary ${typography.cardTitle}`}>
                  {name}
                </p>
                {headerPill}
              </div>
              <p className="truncate text-[13px] font-normal leading-4 text-teams-text-secondary">
                {recordTypeLabel}
              </p>
            </div>
            <HeaderMoreMenu
              name={name}
              url={url}
              cloneSource={{ recordTypeLabel, iconUrl }}
            />
          </header>

          <div className="border-t border-teams-border-subtle" />
        </>
      )}

      {/*
        Field stack — single-column layout matching the side-panel
        width.  Each FieldRow renders label-stacked-over-value as
        a flow item with `gap-y-3` between rows and `px-4 pt-3 pb-4`
        outer padding.  FieldSectionDivider keeps `col-span-full`
        so it spans the column cleanly even though we're no longer
        using a 2-up grid.  The body subscribes to
        {@link RecordDetailsCompactContext} so it can short-circuit
        post-divider sections when the card is compact.
      */}
      <div className="grid grid-cols-1 gap-x-6 gap-y-3 px-4 pt-3 pb-4">
        <RecordDetailsCompactContext.Provider value={{ compact }}>
          {children}
        </RecordDetailsCompactContext.Provider>
      </div>

      {showToggle ? (
        <>
          <div className="border-t border-teams-border-subtle" />
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="w-full px-4 py-2.5 text-center text-[13px] font-medium leading-5 text-teams-brand transition-colors hover:bg-teams-brand-tint/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-1px] focus-visible:outline-teams-brand"
            aria-expanded={expanded}
          >
            {expanded ? 'See less' : `See all (${totalFieldCount}) fields`}
          </button>
        </>
      ) : null}

      {cardFooter ? (
        <>
          <div className="border-t border-teams-border-subtle" />
          {cardFooter}
        </>
      ) : null}
    </article>
  )
}

/**
 * Convenience hook for detail bodies — returns the current compact
 * flag from {@link RecordDetailsCompactContext}.  Defaults to
 * `false` when the body is mounted outside a {@link RecordDetailsCard}
 * (e.g. chat-side unfurl card expansions) so the body renders the
 * full field set in that context.
 */
export function useRecordDetailsCompact(): boolean {
  return useContext(RecordDetailsCompactContext).compact
}

/* -------------------------------------------------------------------------- */
/* Shell                                                                      */
/* -------------------------------------------------------------------------- */

export type RecordDetailTab = {
  id: string
  label: string
}

type RecordDetailShellProps = {
  /** Outer panel header title — usually the record's display name. */
  title: string
  /** Outer-header `Close` button handler. */
  onClose: () => void
  /** ARIA label for the close button. */
  closeAriaLabel: string
  /**
   * @deprecated Tabs were removed from the side panel in the Jun 17
   * redesign — every panel now shows a single Details view.  Prop
   * preserved for back-compat but values are ignored.
   */
  tabs?: RecordDetailTab[]
  /** @deprecated See `tabs`. */
  activeTabId?: string
  /** @deprecated See `tabs`. */
  onTabChange?: (id: string) => void
  /**
   * Body content — usually a `<RecordDetailsCard>` for the Details
   * tab, or any other tab-specific layout (e.g. the full Account Plan
   * canvas in the Account panel's Account Plan tab).
   */
  children: ReactNode
  /**
   * @deprecated The Save Changes action bar moved onto the
   * RecordDetailsCard's `cardFooter` slot in the Jun 17 redesign so
   * it visually attaches to the Record Details section instead of
   * floating at the panel base.  Prop preserved for back-compat;
   * provided footers are still rendered in a sticky band beneath
   * the body so existing panels that haven't migrated still work.
   */
  footer?: ReactNode
  /**
   * Sticky "Quick Actions" footer pinned to the bottom of the
   * panel (below the scroll region).  When set, the shell renders
   * the supplied node inside a bordered band that stays visible as
   * the body scrolls.  Typically a single full-width "Quick Actions"
   * dropdown button with an adjacent overflow chip.  Renders nothing
   * when omitted.
   */
  quickActionsFooter?: ReactNode
  /**
   * Record icon rendered in the shell's sticky identity strip
   * (row 2 of the header).  Per the Jun 18 redesign the icon
   * lives on the shell so the strip stays pinned above the
   * scroll body; pass the same `*IconUrl` import the
   * RecordDetailsCard used to consume.  Optional — when omitted
   * the identity strip falls back to a typography-only header.
   */
  iconUrl?: string
  /**
   * @deprecated Same as `iconUrl` — header chrome lives on the
   * inner card now.  Value ignored, prop preserved for back-compat.
   */
  recordTypeLabel?: string
  /**
   * Salesforce URL bound to the header's kebab overflow menu
   * (Open in Salesforce / Copy link / Share / Clone record).
   * Optional — when omitted the kebab is suppressed.
   */
  recordUrl?: string
  /**
   * Optional trailing pill rendered next to the record name in
   * the shell's sticky identity strip (row 2 of the header).
   * Used by the Lead panel to surface the lead status pill.
   * When omitted no trailing chip renders.
   */
  headerPill?: ReactNode
  /**
   * When `true`, the kebab overflow menu's "Clone record" entry is
   * suppressed in the panel header. List-level surfaces (e.g. a
   * read-only Top 5 Leads listview panel) use this to keep the menu
   * focused on actions that make sense for a single record.
   */
  headerDisableClone?: boolean
  /**
   * Updated-at timestamp threaded into the header refresh button's
   * tooltip ("Last updated on {timestamp}").  The refresh button
   * always renders to the left of the kebab so the freshness
   * affordance lives alongside the other header actions.  When
   * omitted, the tooltip reads "Refresh".
   */
  attributionUpdatedAt?: string
  /**
   * Record-type label threaded into the header refresh button's
   * aria-label.  Defaults to `'record'` when omitted.
   */
  attributionRecordTypeLabel?: string
  /**
   * Specific record name threaded into the header refresh button's
   * aria-label.  Defaults to `title` when omitted.
   */
  attributionRecordName?: string
  /**
   * Tailwind class controlling the outer `<aside>` width — defaults
   * to `'w-[420px]'` (the docked side-panel width).  The unfurl
   * card's "See more" modal overrides this with a midpoint width
   * (e.g. `'w-[560px]'`) so the centered modal reads as roomier
   * than the docked panel without ballooning to a desktop-sized
   * dialog.
   */
  widthClassName?: string
}

/* -------------------------------------------------------------------------- */
/* Collapsible section helper                                                 */
/* -------------------------------------------------------------------------- */

/**
 * Broadcast control surface for the panel-wide "Expand all /
 * Collapse all" toggle.  Every {@link CollapsibleSection}
 * subscribes to this context — when the shell's toggle fires it
 * bumps `generation` and writes the desired `targetOpen` state;
 * each section sees the new generation, syncs its local open
 * state, and re-renders.  Individual section toggles after that
 * point still mutate their own state normally (no global
 * cascade) until the next "Expand all / Collapse all" press.
 *
 * Sections render outside a provider (e.g. legacy callers that
 * haven't migrated yet) skip the sync entirely — they keep
 * whatever local-open state their own button drives.
 */
type CollapseAllControl = {
  /** Monotonically increasing stamp — bumped on every toggle. */
  generation: number
  /** Target open state to apply at this generation. */
  targetOpen: boolean
}
const CollapseAllContext = createContext<CollapseAllControl | null>(null)

/**
 * Subscribe a single collapsible section to the panel-wide
 * Expand all / Collapse all signal.  Returns the standard
 * `[open, setOpen]` pair so the section's own header button
 * can still flip the local state without going through the
 * context (matches the per-section behaviour the Jun 22 design
 * review requested — global toggle is a coarse override, per-
 * header toggle is the fine-grained interaction).
 */
function useSectionCollapse(
  defaultOpen: boolean,
): [boolean, (next: boolean | ((prev: boolean) => boolean)) => void] {
  const [open, setOpen] = useState(defaultOpen)
  const ctx = useContext(CollapseAllContext)
  const generation = ctx?.generation ?? 0
  const targetOpen = ctx?.targetOpen ?? defaultOpen
  /*
   * Track the last generation we synced to so we only react to
   * NEW expand-all / collapse-all presses — not every render
   * (which would otherwise stomp on the per-section toggle the
   * user just made).
   */
  const lastGenRef = useRef(generation)
  useEffect(() => {
    if (!ctx) return
    if (generation === lastGenRef.current) return
    lastGenRef.current = generation
    setOpen(targetOpen)
  }, [ctx, generation, targetOpen])
  return [open, setOpen]
}

/**
 * Eyebrow + chevron section wrapper used across every right-
 * rail Salesforce panel (Record details / Recent activity /
 * Opportunity team / Related lists / Close plan / Retro / ...).
 * Renders the canonical `<section className="space-y-2">` shell
 * with a click-to-toggle header — chevron rotates 90° between
 * collapsed (right-arrow) and expanded (down-arrow), and the
 * children render only when open.  Subscribes to
 * {@link CollapseAllContext} so the panel shell's "Expand all /
 * Collapse all" toggle reaches in and flips every section's
 * state in one press.
 */
export function CollapsibleSection({
  title,
  children,
  defaultOpen = true,
  ariaLabel,
  sectionRef,
  className,
}: {
  /**
   * Eyebrow label rendered inside the toggle button.  Typically
   * a short string ("Record details" / "Recent activity" /
   * "Opportunity team"); accepts a ReactNode for callers that
   * want to inline a count badge or other glyph next to the
   * label.
   */
  title: ReactNode
  /** Section body — rendered when the chevron is open. */
  children: ReactNode
  /**
   * Initial open state on mount.  Defaults to `true` (matches
   * the previous always-open behaviour of every section), so
   * existing panels light up fully expanded the first time
   * they're opened.
   */
  defaultOpen?: boolean
  /**
   * Optional aria-label threaded onto the `<section>` element
   * (kept for back-compat — some sections used
   * `aria-label="Record details"` for screen-reader anchoring).
   */
  ariaLabel?: string
  /**
   * Optional outer wrapper ref — used by sections that need a
   * scroll-into-view anchor (e.g. the Opportunity panel's
   * Close Plan / Retro sections, which the host scroll-targets
   * on demand).
   */
  sectionRef?: { current: HTMLElement | null }
  /**
   * Extra utility classes appended to the `<section>` element.
   * Defaults extend the canonical `space-y-2` spacing —
   * callers that need `scroll-mt-4` or similar add it through
   * this hatch.
   */
  className?: string
}) {
  const [open, setOpen] = useSectionCollapse(defaultOpen)
  return (
    <section
      ref={sectionRef}
      className={`space-y-2 ${className ?? ''}`}
      aria-label={ariaLabel}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center gap-1.5 rounded text-left text-[13px] font-semibold leading-4 text-teams-text-primary transition-colors hover:text-teams-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
      >
        <ChevronDown16Regular
          aria-hidden
          className={`size-3.5 shrink-0 transition-transform ${open ? '' : '-rotate-90'}`}
        />
        <span className="min-w-0 flex-1 truncate">{title}</span>
      </button>
      {open ? children : null}
    </section>
  )
}

/**
 * Panel-wide "Expand all / Collapse all" toggle surfaced at the
 * top of the {@link SalesforceRecordDetailShell} body (and the
 * unfurl-card See-all modal that wraps the same panel).  Holds
 * the canonical `allOpen` + generation pair and renders a
 * single text-button affordance whose label reflects the
 * current state.  Memoises the context value so child sections
 * only re-render when the generation actually changes.
 */
function PanelCollapseAllToggle({
  children,
}: {
  /**
   * Panel body — wrapped in the {@link CollapseAllContext}
   * provider so every nested {@link CollapsibleSection}
   * subscribes to this toggle.
   */
  children: ReactNode
}) {
  const [allOpen, setAllOpen] = useState(true)
  const [generation, setGeneration] = useState(0)
  const control = useMemo(
    () => ({ generation, targetOpen: allOpen }),
    [generation, allOpen],
  )
  return (
    <>
      {/*
        Collapse-all toggle is left-aligned (flush with the
        section titles + record cards below it) so the affordance
        reads as the eyebrow of the whole panel body rather than
        a free-floating control hugging the right edge.  Negative
        left margin pulls the hit-target ever-so-slightly off the
        section-title gutter so the chip's hover halo aligns with
        the section eyebrows.
      */}
      <div className="mb-3 flex justify-start">
        <button
          type="button"
          onClick={() => {
            setAllOpen((prev) => !prev)
            setGeneration((g) => g + 1)
          }}
          aria-pressed={!allOpen}
          className="-ml-2 inline-flex h-7 items-center rounded-md px-2 text-[12px] font-semibold leading-4 text-teams-brand transition-colors hover:bg-teams-brand-tint/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
        >
          {allOpen ? 'Collapse all' : 'Expand all'}
        </button>
      </div>
      <CollapseAllContext.Provider value={control}>
        {children}
      </CollapseAllContext.Provider>
    </>
  )
}

/**
 * Shared chrome for every right-rail Salesforce record detail
 * panel — Lead, Account, Contact, Opportunity, etc. Owns the outer
 * `<aside>` width/border, the title + Close button row, the
 * configurable tab strip, and the scrollable neutral canvas that
 * hosts each tab's body. The inner "Record details" card chrome
 * lives in {@link RecordDetailsCard} so panels can swap in a
 * different layout for non-Details tabs.
 */
export function SalesforceRecordDetailShell({
  title,
  onClose,
  closeAriaLabel,
  children,
  footer,
  quickActionsFooter,
  recordUrl,
  headerDisableClone,
  attributionUpdatedAt,
  attributionRecordTypeLabel,
  attributionRecordName,
  iconUrl,
  headerPill,
  widthClassName = 'w-[420px]',
}: RecordDetailShellProps) {
  const typography = useTeamsTypography()
  /*
    Header read-out targets:
      • Row 1 title          → `attributionRecordTypeLabel`
        ("Lead" / "Account" / "Contact" / "Opportunity") so the
        top of the panel scans as a generic record-type chip
        rather than echoing the record's own name (which is
        already the largest thing in row 2).  Falls back to
        `title` when the host doesn't thread an explicit type.
      • Row 2 identity strip → `title` + `iconUrl` + optional
        `headerPill` + `attributionRecordTypeLabel` subtitle.
        This is the same content `RecordDetailsCard` used to
        own internally — it relocated up to the shell in the
        Jun 18 redesign so it can stay sticky above the
        scrollable body.
      • Kebab moved from `RecordDetailsCard` onto row 1, sitting
        between Sync and Close so the actions cluster reads
        [Sync] [Kebab] [X].  Hidden when the host doesn't pass
        `recordUrl` (no record to copy / share / open).
  */
  const headerLabel = attributionRecordTypeLabel ?? title
  const recordName = attributionRecordName ?? title
  return (
    <aside
      className={`flex ${widthClassName} shrink-0 flex-col overflow-hidden border-l border-teams-border-subtle bg-teams-surface-strong`}
      data-name="SalesforceRecordDetailShell"
    >
      {/*
        Header row 1 — record-type label + actions cluster.  Per
        the Jun 18 redesign:
          • Padding tightened to `px-4 py-2` so the row reads as
            a compact chrome bar rather than the loose
            `px-6 pt-4 pb-3` band the previous design used.
          • The `<h2>` now surfaces the record type
            ("Lead" / "Account") instead of the record name.
            The record name lives in the row 2 identity strip
            below, paired with the icon.
          • Actions cluster reads left→right:
            [Sync(tooltip)] [Kebab] [Close].  Kebab is the
            same `HeaderMoreMenu` that used to live on
            `RecordDetailsCard`; relocating it keeps every
            record action in a single header cluster.
      */}
      <div className="shrink-0 border-b border-teams-border-subtle px-4 py-2">
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <h2 className={`min-w-0 truncate text-teams-text-primary ${typography.cardTitle}`}>
              {headerLabel}
            </h2>
          </div>
          <RefreshIconButton
            recordTypeLabel={attributionRecordTypeLabel ?? 'record'}
            recordName={recordName}
            lastUpdatedAt={attributionUpdatedAt}
          />
          {recordUrl ? (
            <HeaderMoreMenu
              name={recordName}
              url={recordUrl}
              cloneSource={{
                recordTypeLabel: attributionRecordTypeLabel ?? 'record',
                iconUrl,
              }}
              disableClone={headerDisableClone}
            />
          ) : null}
          <button
            type="button"
            aria-label={closeAriaLabel}
            onClick={onClose}
            className="flex size-7 shrink-0 items-center justify-center rounded text-teams-text-secondary transition-colors hover:bg-black/[0.05] hover:text-teams-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
          >
            <Dismiss20Regular aria-hidden className="size-5" />
          </button>
        </div>
      </div>

      {/*
        Header row 2 — sticky identity strip.  Mirrors the inner
        `RecordDetailsCard` header that used to own this chrome:
        icon + record name + optional trailing pill on the top
        line, record-type subtitle on the second line.  Lives
        ABOVE the scroll body (sibling of the row-1 actions bar
        in the same `<aside>` flex column) so it stays pinned
        as the user scrolls.  Side panels pass `hideHeader` to
        the inner card to drop the duplicate strip there.
      */}
      <div className="shrink-0 border-b border-teams-border-subtle bg-white px-4 py-3">
        <div className="flex items-center gap-3">
          {iconUrl ? (
            <img
              src={iconUrl}
              alt=""
              aria-hidden
              className="size-9 shrink-0 select-none"
              draggable={false}
            />
          ) : null}
          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 items-center gap-2">
              <p className={`truncate text-teams-text-primary ${typography.cardTitle}`}>
                {title}
              </p>
              {headerPill}
            </div>
            {attributionRecordTypeLabel ? (
              <p className="truncate text-[13px] font-normal leading-4 text-teams-text-secondary">
                {attributionRecordTypeLabel}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      {/*
        Body — scrollable, neutral canvas hosting the panel
        content.  Wrapped in {@link PanelCollapseAllToggle} so
        every nested {@link CollapsibleSection} (Record details
        / Recent activity / Opportunity team / Related lists /
        Close plan / Retro / etc.) honours the "Expand all /
        Collapse all" affordance pinned at the top-right of
        the body.
      */}
      <div className="min-h-0 flex-1 overflow-y-auto bg-teams-surface px-4 py-4">
        <PanelCollapseAllToggle>{children}</PanelCollapseAllToggle>
      </div>
      {/*
        Legacy `footer` slot — preserved for back-compat with any
        callers that haven't migrated the Save Changes bar onto the
        RecordDetailsCard's `cardFooter` slot yet.  Modern panels
        leave this prop undefined.
      */}
      {footer ? (
        <div className="shrink-0 border-t border-teams-border-subtle bg-white px-4 py-3 shadow-[0_-1px_2px_rgb(0_0_0/0.04)]">
          {footer}
        </div>
      ) : null}
      {/*
        Sticky Quick Actions band — pinned at the very bottom of
        the panel.  Hosts a single full-width "Quick Actions"
        dropdown button paired with a small overflow chip (per-
        panel content set by each panel host).  Renders only when
        the host threads `quickActionsFooter`.
      */}
      {quickActionsFooter ? (
        <div className="shrink-0 border-t border-teams-border-subtle bg-white px-4 py-3">
          {quickActionsFooter}
        </div>
      ) : null}
    </aside>
  )
}

/* -------------------------------------------------------------------------- */
/* Related lists                                                              */
/* -------------------------------------------------------------------------- */

export type RelatedListItem = {
  /** Unique key for the React list. */
  id: string
  /** Display label (e.g. "Campaign History", "Opportunities", "Cases"). */
  label: string
  /**
   * Optional Salesforce object icon URL.  When omitted, the row
   * renders a generic Salesforce-style placeholder glyph so the
   * row still has a 32px leading affordance.
   */
  iconUrl?: string
  /**
   * Optional URL — when provided the row becomes a `<a>` (otherwise
   * a static `<div>`).  In the prototype every row currently no-
   * ops on click, but the prop is kept on the surface for the
   * eventual deep-link wiring.
   */
  url?: string
  /**
   * Optional onClick — defaults to no-op.  Wires to the eventual
   * "open related list" affordance in the side panel; today the
   * prototype just surfaces the list metadata as a static row.
   */
  onClick?: () => void
}

/**
 * "Related lists" section — surfaced beneath the Record Details
 * card in every right-rail Salesforce panel.  Mirrors the
 * Salesforce-canonical "Related" tab grouping where each row
 * represents a list of related records (Cases, Opportunities,
 * Campaign History, etc.).
 *
 * Layout:
 *   • Section eyebrow ("Related lists") above
 *   • A white bordered card with one row per related list
 *   • Optional centered "See all (N) lists" footer when the host
 *     supplies a total count higher than `items.length`
 */
export function RelatedListsSection({
  items,
  compactCount = 3,
}: {
  /**
   * Full set of related lists for this record.  The section shows
   * the first `compactCount` rows by default and reveals the rest
   * (with the toggle flipping to "See less") when the user clicks
   * the "See all (N) lists" footer.
   */
  items: RelatedListItem[]
  /**
   * How many rows to show in the collapsed view.  Defaults to 3 —
   * matches the Jun 17 design brief where each panel's preview
   * surfaces the top-3 lists and hides the rest behind the toggle.
   */
  compactCount?: number
}) {
  const [expanded, setExpanded] = useState(false)
  if (items.length === 0) return null
  const showToggle = items.length > compactCount
  const visibleItems = showToggle && !expanded ? items.slice(0, compactCount) : items
  return (
    <CollapsibleSection title="Related lists">
      <article className="overflow-hidden rounded-md border border-[#c8cadf] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.06)]">
        <ul role="list" className="divide-y divide-teams-border-subtle">
          {visibleItems.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={item.onClick}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-[#f5f5ff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-1px] focus-visible:outline-teams-brand"
              >
                {item.iconUrl ? (
                  <img
                    src={item.iconUrl}
                    alt=""
                    aria-hidden
                    className="size-8 shrink-0 select-none rounded-[3px]"
                    draggable={false}
                  />
                ) : (
                  <span
                    aria-hidden
                    className="grid size-8 shrink-0 place-items-center rounded-[3px] bg-teams-brand text-white"
                  >
                    <SalesforceListGlyph />
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-semibold leading-4 text-teams-text-primary">
                    {item.label}
                  </span>
                  <span className="block truncate text-[12px] font-normal leading-4 text-teams-text-secondary">
                    Salesforce list
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        {showToggle ? (
          <>
            <div className="border-t border-teams-border-subtle" />
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="w-full px-4 py-2.5 text-center text-[13px] font-medium leading-5 text-teams-brand transition-colors hover:bg-teams-brand-tint/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-1px] focus-visible:outline-teams-brand"
              aria-expanded={expanded}
            >
              {expanded ? 'See less' : `See all (${items.length}) lists`}
            </button>
          </>
        ) : null}
      </article>
    </CollapsibleSection>
  )
}

/**
 * Small white-on-brand list glyph used when a {@link RelatedListItem}
 * doesn't carry an explicit `iconUrl`.  Mirrors the chevron + stack
 * silhouette of the canonical Salesforce list icon.
 */
function SalesforceListGlyph() {
  return (
    <svg viewBox="0 0 16 16" className="size-4" fill="none" aria-hidden>
      <rect x="2" y="3" width="12" height="10" rx="1.4" stroke="currentColor" strokeWidth="1.4" />
      <path d="M4.5 6.2h7M4.5 8.6h7M4.5 11h4.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/* Recent Activity                                                            */
/* -------------------------------------------------------------------------- */

/**
 * One row in the {@link RecentActivitySection} timeline. Designed
 * to mirror the Salesforce-canonical Activity Timeline entries
 * the seller would see in Lightning — a small tone-coded glyph
 * (email / call / task / event / note), the activity title, the
 * person who owns it, and a relative timestamp.  Pure data — no
 * state of its own.
 */
export type RecentActivityItem = {
  /** Unique key for the React list. */
  id: string
  /**
   * Activity kind drives the leading glyph color + icon (and
   * doubles as the screen-reader label).  Mirrors the canonical
   * Salesforce Activity Timeline categories.
   */
  kind: 'email' | 'call' | 'task' | 'event' | 'note'
  /** Headline copy (e.g. "Sent contract redline"). */
  title: string
  /** Secondary copy — typically the actor + short context. */
  detail?: string
  /** Right-aligned relative timestamp (e.g. "2d ago"). */
  timestamp: string
}

/**
 * Tone-coded leading glyph rendered inside each
 * {@link RecentActivitySection} row.  Color mirrors the tone the
 * Lightning Activity Timeline uses for each activity kind so the
 * panel reads as a Salesforce artifact at a glance.
 */
export function RecentActivityIcon({ kind }: { kind: RecentActivityItem['kind'] }) {
  const tone =
    kind === 'email'
      ? { bg: 'bg-[#e5f1fb]', fg: 'text-[#1f6feb]' }
      : kind === 'call'
        ? { bg: 'bg-[#e6f4ea]', fg: 'text-[#137333]' }
        : kind === 'task'
          ? { bg: 'bg-[#fef3c7]', fg: 'text-[#92400e]' }
          : kind === 'event'
            ? { bg: 'bg-[#ede9fe]', fg: 'text-[#5b21b6]' }
            : { bg: 'bg-[#f4f4f5]', fg: 'text-teams-text-secondary' }
  const path =
    kind === 'email'
      ? 'M2.5 4.5h11v7h-11zM3 5l5 4 5-4'
      : kind === 'call'
        ? 'M3 4c0-.55.45-1 1-1h2l1 3-1.5 1c.5 2 2 3.5 4 4l1-1.5 3 1v2c0 .55-.45 1-1 1-5 0-9.5-4.5-9.5-9.5z'
        : kind === 'task'
          ? 'M3 4.5h10M3 8h10M3 11.5h6'
          : kind === 'event'
            ? 'M4 3v2M12 3v2M3 6h10v7H3zM3 8h10'
            : 'M4 3h6l2 2v8H4z'
  return (
    <span
      aria-hidden
      className={`grid size-7 shrink-0 place-items-center rounded-md ${tone.bg} ${tone.fg}`}
    >
      <svg viewBox="0 0 16 16" className="size-3.5" fill="none">
        <path
          d={path}
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}

/**
 * "Recent activity" section — surfaced between Record details
 * and Related lists in every right-rail Salesforce panel.  Mirrors
 * the Lightning Activity Timeline grouping (most recent at top)
 * with a compact preview that shows the first {@link compactCount}
 * items and reveals the rest behind a "See all (N) activities" /
 * "See less" toggle (same rhythm as `RelatedListsSection`).
 *
 * Read-only by design — clicking a row is a no-op today; the
 * eventual `onClick` wiring will route to the matching activity
 * record in Salesforce once we have a real backend story.
 */
export function RecentActivitySection({
  items,
  compactCount = 3,
}: {
  /**
   * Full set of activities for this record, most recent first.
   * The section shows the first `compactCount` rows by default
   * and reveals the rest (with the toggle flipping to "See less")
   * when the user clicks the "See all (N) activities" footer.
   */
  items: RecentActivityItem[]
  /** How many rows to show in the collapsed view.  Defaults to 3. */
  compactCount?: number
}) {
  const [expanded, setExpanded] = useState(false)
  if (items.length === 0) return null
  const showToggle = items.length > compactCount
  const visibleItems = showToggle && !expanded ? items.slice(0, compactCount) : items
  return (
    <CollapsibleSection title="Recent activity">
      <article className="overflow-hidden rounded-md border border-[#c8cadf] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.06)]">
        <ul role="list" className="divide-y divide-teams-border-subtle">
          {visibleItems.map((item) => (
            <li key={item.id} className="flex items-start gap-3 px-4 py-2.5">
              <RecentActivityIcon kind={item.kind} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold leading-4 text-teams-text-primary">
                  {item.title}
                </p>
                {item.detail ? (
                  <p className="mt-0.5 truncate text-[12px] font-normal leading-4 text-teams-text-secondary">
                    {item.detail}
                  </p>
                ) : null}
              </div>
              <span className="shrink-0 self-center text-[12px] font-normal leading-4 text-teams-text-secondary">
                {item.timestamp}
              </span>
            </li>
          ))}
        </ul>
        {showToggle ? (
          <>
            <div className="border-t border-teams-border-subtle" />
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="w-full px-4 py-2.5 text-center text-[13px] font-medium leading-5 text-teams-brand transition-colors hover:bg-teams-brand-tint/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-1px] focus-visible:outline-teams-brand"
              aria-expanded={expanded}
            >
              {expanded ? 'See less' : `See all (${items.length}) activities`}
            </button>
          </>
        ) : null}
      </article>
    </CollapsibleSection>
  )
}

/* -------------------------------------------------------------------------- */
/* Opportunity Team                                                           */
/* -------------------------------------------------------------------------- */

/**
 * One row in the {@link OpportunityTeamSection}.  Mirrors the
 * Salesforce Opportunity Team Member entity — a person + their
 * role on the deal.  `accessLevel` surfaces the secondary "Edit /
 * Read" sharing affordance.  Pure data — no state of its own.
 */
export type OpportunityTeamMember = {
  /** Unique key for the React list. */
  id: string
  /** Member display name (e.g. "Geeta Joshi"). */
  name: string
  /** Two-letter initials for the avatar pill. */
  initials: string
  /** Team role label (e.g. "Account Executive", "Sales Engineer"). */
  role: string
  /**
   * Optional access-level hint surfaced as a small secondary pill
   * to the right of the role.  Mirrors the Salesforce Read /
   * Read & Write split — typically `'Edit'` for active deal team
   * members and `'Read'` for read-only stakeholders.
   */
  accessLevel?: 'Edit' | 'Read'
}

/**
 * "Opportunity team" section — surfaced on the Opportunity side
 * panel between Record details and Related lists.  Mirrors the
 * Salesforce-canonical Opportunity Team related-list, but rendered
 * as a first-class section rather than a deep-link link.  Compact
 * preview shows the first {@link compactCount} members; the rest
 * reveal behind a "See all (N) members" / "See less" toggle (same
 * rhythm as `RelatedListsSection` and `RecentActivitySection`).
 */
export function OpportunityTeamSection({
  members,
  compactCount = 3,
}: {
  /** Full set of team members, owner / lead role first. */
  members: OpportunityTeamMember[]
  /** How many rows to show in the collapsed view.  Defaults to 3. */
  compactCount?: number
}) {
  const [expanded, setExpanded] = useState(false)
  if (members.length === 0) return null
  const showToggle = members.length > compactCount
  const visibleMembers = showToggle && !expanded ? members.slice(0, compactCount) : members
  return (
    <CollapsibleSection title="Opportunity team">
      <article className="overflow-hidden rounded-md border border-[#c8cadf] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.06)]">
        <ul role="list" className="divide-y divide-teams-border-subtle">
          {visibleMembers.map((member) => (
            <li key={member.id} className="flex items-center gap-3 px-4 py-2.5">
              <span
                aria-hidden
                className="grid size-7 shrink-0 place-items-center rounded-full bg-teams-brand text-[11px] font-semibold leading-none text-white"
              >
                {member.initials}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold leading-4 text-teams-text-primary">
                  {member.name}
                </p>
                <p className="mt-0.5 truncate text-[12px] font-normal leading-4 text-teams-text-secondary">
                  {member.role}
                </p>
              </div>
              {member.accessLevel ? (
                <span className="shrink-0 rounded-[3px] bg-[#f4f3fb] px-1.5 py-0.5 text-[11px] font-semibold leading-4 text-teams-text-secondary">
                  {member.accessLevel}
                </span>
              ) : null}
            </li>
          ))}
        </ul>
        {showToggle ? (
          <>
            <div className="border-t border-teams-border-subtle" />
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="w-full px-4 py-2.5 text-center text-[13px] font-medium leading-5 text-teams-brand transition-colors hover:bg-teams-brand-tint/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-1px] focus-visible:outline-teams-brand"
              aria-expanded={expanded}
            >
              {expanded ? 'See less' : `See all (${members.length}) members`}
            </button>
          </>
        ) : null}
      </article>
    </CollapsibleSection>
  )
}

/* -------------------------------------------------------------------------- */
/* Quick Actions                                                              */
/* -------------------------------------------------------------------------- */

export type QuickActionItem = {
  /** Unique key for the React list. */
  id: string
  /** Display label (e.g. "Email", "New Task", "Log a Call"). */
  label: string
  /** Optional Fluent icon node rendered as a leading 16px affordance. */
  icon?: ReactNode
  /**
   * When true, the row surfaces a trailing "open" glyph so the user
   * knows this action navigates somewhere external (e.g. an email
   * compose modal).
   */
  external?: boolean
  /** Click handler — fires when the user picks the action. */
  onClick?: () => void
}

/**
 * Sticky "Quick Actions" trigger + dropdown menu rendered in the
 * panel's bottom band.  Click the trigger button to surface the
 * dropdown list; pick an action to fire `item.onClick` (and close
 * the menu).  Layout matches the inline screenshot in the Jun 17
 * brief:
 *
 *   [          Quick Actions ▾          ] [overflow]
 *
 * where the overflow chip is a stub for an as-yet-unspecified
 * secondary surface.
 */
export function QuickActionsFooter({
  actions,
  trailing,
}: {
  /**
   * Action set surfaced in the dropdown menu.  When the array is
   * empty the trigger button still renders (per the Jun 17 brief
   * the chrome should telegraph that Quick Actions are coming),
   * but clicking it is a no-op and the dropdown doesn't open.
   * Once the per-record action set is finalised, hosts can pass
   * the populated array to enable the menu.
   */
  actions: QuickActionItem[]
  /**
   * Optional sibling rendered to the right of the Quick Actions
   * trigger inside the same flex row — used by hosts that need a
   * primary CTA inline with the dropdown (e.g. the Accenture
   * `AcmeRenewalAccountCard`'s "Draft Email" button).  Mounted
   * inside the same `relative` wrapper so the dropdown's
   * absolute-positioned popover still aligns with the trigger.
   * The trigger keeps its `flex-1` treatment, so a natural-width
   * trailing button lands flush right with the trigger
   * absorbing the remaining space.
   */
  trailing?: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const hasActions = actions.length > 0
  /*
   * Dropdown reveals upward from the bottom band so the menu sits
   * above the trigger.  Closing on outside-click is handled via a
   * full-screen invisible backdrop button — same pattern used by
   * the listview's per-row kebab.  When `actions` is empty the
   * trigger is rendered as a non-interactive placeholder (still
   * keyboard-focusable, but disabled) so the user sees that
   * Quick Actions are coming without being able to open an empty
   * menu.
   */
  return (
    <div className="relative flex items-center gap-2">
      <button
        type="button"
        aria-haspopup={hasActions ? 'menu' : undefined}
        aria-expanded={hasActions ? open : undefined}
        aria-disabled={!hasActions}
        onClick={hasActions ? () => setOpen((prev) => !prev) : undefined}
        className={`flex h-9 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-md border border-[#d6d6d6] bg-white px-3 text-[13px] font-semibold leading-5 text-teams-text-primary transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand ${
          hasActions ? 'hover:bg-[#f5f5ff]' : 'cursor-default'
        }`}
      >
        <span>Quick Actions</span>
        <ChevronDown16Regular aria-hidden className="size-3.5" />
      </button>
      {trailing}
      {hasActions && open ? (
        <>
          <button
            type="button"
            aria-label="Dismiss quick actions menu"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-30 cursor-default bg-transparent"
          />
          <div
            role="menu"
            aria-label="Quick actions"
            className="absolute bottom-full left-0 right-0 z-40 mb-2 w-full overflow-hidden rounded-md border border-[#e0e0e0] bg-white py-1 shadow-[0_8px_24px_rgb(0_0_0/0.18)]"
          >
            {actions.map((action) => (
              <button
                key={action.id}
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false)
                  action.onClick?.()
                }}
                className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-[13px] leading-5 text-teams-text-primary hover:bg-[#f5f5ff] focus-visible:bg-[#f5f5ff] focus-visible:outline-none"
              >
                {action.icon ? (
                  <span
                    aria-hidden
                    className="flex size-4 shrink-0 items-center justify-center text-teams-brand"
                  >
                    {action.icon}
                  </span>
                ) : (
                  <span className="size-4 shrink-0" aria-hidden />
                )}
                <span className="min-w-0 flex-1 truncate">{action.label}</span>
                {action.external ? (
                  <svg
                    viewBox="0 0 16 16"
                    className="size-3.5 shrink-0 text-teams-text-secondary"
                    fill="none"
                    aria-hidden
                  >
                    <path
                      d="M6 3h7v7M13 3 5.5 10.5M13 8v5H3V3h5"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : null}
              </button>
            ))}
          </div>
        </>
      ) : null}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* RecordSeeAllModal                                                          */
/* -------------------------------------------------------------------------- */

/**
 * Shared "See more" modal chrome used by every adaptive record
 * unfurl that needs a full-record drill-in.  Extracted from the
 * Jun 22 `SalesforceOpportunityUnfurlCard.SeeAllModal` so the
 * Account / Lead / Contact unfurls can re-use the same portal-
 * mounted backdrop without each card hand-rolling its own
 * dialog.
 *
 * Hosts mount whichever right-rail panel they want as `children`
 * — typically a {@link SalesforceOpportunityDetailPanel} /
 * {@link SalesforceAccountDetailPanel} — wrapped at a 560px
 * width so the centered "See more" view feels roomier than the
 * docked 420px side panel without ballooning to a desktop dialog.
 *
 * Click-on-backdrop and `Escape` both invoke `onClose`; the
 * panel container `stopPropagation`s so field edits / kebab
 * menus / etc. inside the panel don't bubble into the backdrop
 * dismiss handler.  Outer container is `flex` with an explicit
 * height capped at 90vh (and a soft 860px ceiling for big
 * monitors) so the embedded panel's `flex-col` internal layout
 * (sticky title bar / sticky identity strip / scrollable body /
 * sticky Quick Actions footer) partitions correctly — without
 * the height constraint the panel grows to its content height,
 * the modal's `overflow-hidden` clips the Quick Actions band,
 * and the body scroll never engages.
 */
export function RecordSeeAllModal({
  ariaLabel,
  onClose,
  children,
}: {
  /** Dialog `aria-label` — typically "<record name> — full record view". */
  ariaLabel: string
  /** Fires on backdrop click, Escape, and any close button the panel renders. */
  onClose: () => void
  /**
   * Panel content — host mounts a `SalesforceOpportunityDetailPanel`
   * / `SalesforceAccountDetailPanel` / etc. with
   * `widthClassName="w-[560px]"` so the centered modal matches
   * the See-more chrome introduced on Jun 22.
   */
  children: ReactNode
}) {
  useEffect(() => {
    /*
     * Bare `KeyboardEvent` here would shadow React's
     * synthetic-event re-export imported at the top of the
     * file (used by the {@link FieldRow} keyboard handler) and
     * fail tsc; qualify with `globalThis` so the DOM event
     * type wins.
     */
    function handleKey(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [onClose])
  return createPortal(
    <div
      role="presentation"
      onClick={onClose}
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/40 p-6"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        onClick={(event) => event.stopPropagation()}
        className="flex h-[min(90vh,860px)] overflow-hidden rounded-lg shadow-[0_24px_64px_rgb(0_0_0/0.30)]"
      >
        {children}
      </div>
    </div>,
    document.body,
  )
}
