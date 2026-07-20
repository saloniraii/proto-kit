import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import {
  Calendar16Regular,
  ChevronDown16Regular,
  ContactCard16Regular,
  Dismiss16Regular,
  PeopleAdd16Regular,
  Search16Regular,
  TaskListSquareLtr16Regular,
} from '@fluentui/react-icons'

import opportunityIconUrl from '../assets/salesforce/opportunity.png'
import type { SalesforceOpportunityCard } from './chatTypes'
import { CalendarPopover } from './SalesforceRecordDetailShell'
import { isoToDisplayDate } from './dateFieldFormat'

/* -------------------------------------------------------------------------- */
/* Public types                                                               */
/* -------------------------------------------------------------------------- */

/**
 * Subject options surfaced by the New Task modal's Subject
 * picklist.  Matches the canonical Salesforce reference —
 * `--None--` (the unselected default) plus Call / Send Letter /
 * Send Quote / Other.  `Voicemail` was dropped on the Jun 22
 * design call.  Persisted on the activity item's title once
 * the seller hits Save (the `--None--` value collapses back
 * to a generic "New task" title in the activity feed).
 */
export type LogTaskSubject =
  | '--None--'
  | 'Call'
  | 'Send Letter'
  | 'Send Quote'
  | 'Other'

const SUBJECT_OPTIONS: readonly LogTaskSubject[] = [
  '--None--',
  'Call',
  'Send Letter',
  'Send Quote',
  'Other',
]

/**
 * Stub roster surfaced inside the Assigned To picker.  Matches
 * the seller persona owning the Accenture demo (Julie Sweet)
 * plus a small supporting cast so the dropdown lists realistic
 * teammates without us having to thread real roster data
 * through the modal props.  First entry is the canonical
 * default (the active user — same seller everywhere in the
 * Accenture variant).
 */
const ASSIGNED_TO_OPTIONS: readonly string[] = [
  'Julie Sweet',
  'Geeta Joshi',
  'Marcus Lee',
  'Sara Patel',
]

/**
 * Object types surfaced inside the Name lookup's
 * compound-switcher dropdown — Contacts (default) or Leads.
 * The selection drives the placeholder copy + the leading
 * coloured glyph on the Name lookup trigger.
 */
type NameObjectType = 'Contacts' | 'Leads'

const NAME_OBJECT_OPTIONS: readonly NameObjectType[] = ['Contacts', 'Leads']

/**
 * Payload emitted to the host when the seller clicks Save.
 * Pure data — the host is responsible for forwarding it into
 * whatever activity-feed store powers the surfaces that need
 * to surface the new task.  Subject is the raw picklist value
 * (including the `--None--` sentinel when the seller never
 * picked an option); due date is in canonical "Mmm d, yyyy"
 * shape so the activity feed can render it without re-parsing.
 */
export type LogTaskSavePayload = {
  subject: LogTaskSubject
  dueDate?: string
  assignedTo: string
  name?: string
  /** Opportunity id the task is being logged against — populated when the seller keeps the prefilled Related To chip. */
  relatedToOpportunityId?: string
  /**
   * Free-text "Subject Name" — only collected when the seller
   * picks Subject = "Other".  Drives the activity-feed item's
   * title (replacing the literal "Other" picklist value) so the
   * task reads as the seller-typed string in every surface
   * that lists it.  Undefined for every other subject.
   */
  subjectName?: string
  /**
   * Free-text "Notes" — only collected when the seller picks
   * Subject = "Other".  Stays `undefined` for every other
   * subject so the activity feed knows to skip the notes line
   * in its render.
   */
  notes?: string
}

/**
 * Canned-typing string the Subject Name field auto-replays
 * the first time the seller focuses it after picking
 * Subject = "Other".  Short tagline that pairs with the longer
 * Notes paragraph below.
 */
const SUBJECT_NAME_AUTOTYPE_TEXT = 'Follow-up if blocked'

/**
 * Canned-typing string the Notes field auto-replays the first
 * time the seller focuses it after picking Subject = "Other".
 * Locked to the Accenture demo script so the walkthrough
 * always lands on the "champion unblock" beat the talk track
 * leans on — sellers don't have to remember to type the
 * paragraph live.
 */
const NOTES_AUTOTYPE_TEXT =
  'If blocked, call our internal champion to resolve security questions/concerns.'

/* -------------------------------------------------------------------------- */
/* Modal                                                                      */
/* -------------------------------------------------------------------------- */

type Props = {
  /** Opportunity the task is being logged against — drives the prefilled "Related To" row. */
  opportunity: SalesforceOpportunityCard
  /** Controls visibility — host owns the open boolean. */
  open: boolean
  /** Dismiss (X / Escape / backdrop click / post-Save). */
  onClose: () => void
  /**
   * Fires when the user clicks Save.  Host is responsible for
   * adding the resulting activity item to the Opportunity's
   * activity store and surfacing the Saved confirmation toast.
   * The modal auto-closes after the callback returns.
   */
  onSave: (payload: LogTaskSavePayload) => void
}

function tomorrowIso(): string {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  d.setHours(0, 0, 0, 0)
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

/**
 * Salesforce-style "New Task" modal — opened from the
 * Opportunity Quick Actions menu's "New Task" entry.  Chrome
 * mirrors the See more side-panel modal so the New Task surface
 * reads as the same Teams Salesforce family: 560px wide, a
 * shared header strip carrying the record-type label, a white
 * body holding the field grid, and a white footer strip
 * carrying the primary action (Save).
 *
 *   ┌─────────────────────────────────────────────────────────┐
 *   │  ☑ New Task                                          ✕  │ ← header strip
 *   ├─────────────────────────────────────────────────────────┤
 *   │                                                         │
 *   │  Subject                                                │
 *   │  ┌─────────────────────────────────────────────┐ ⌄    │
 *   │                                                         │
 *   │  Due Date                                               │
 *   │  ┌─────────────────────────────────────────────┐ 📅   │
 *   │                                                         │
 *   │  Assigned To                                            │
 *   │  ┌─ 👤 Julie Sweet ────────────────────────── ✕ ┐      │
 *   │                                                         │
 *   │  Name                                                   │
 *   │  ┌─ 👤▾ ┌── Search Contacts… 🔍 ──┐─────────────┐      │
 *   │                                                         │
 *   │  Related To                                             │
 *   │  ┌─ 📋▾ ┌─ 📋 Acme — Q4 Expansion ✕ ──┐─────────┐      │
 *   │                                                         │
 *   ├─────────────────────────────────────────────────────────┤
 *   │                                              [  Save  ] │ ← footer strip
 *   └─────────────────────────────────────────────────────────┘
 *
 * Every field renders in its always-editor state by default —
 * the seller doesn't have to click a row to reveal a picker
 * because the picker IS the row.  Subject + Due Date open
 * inline portals (a select-style picklist and the shared
 * CalendarPopover), Assigned To shows the current user as a
 * removable lookup chip with a dropdown trigger, Name and
 * Related To carry the Salesforce object-switcher compound
 * (Contacts / Leads or Opportunities / Accounts) next to a
 * search-affordance input.
 *
 * Renders via `createPortal` at `z-[120]` so the modal sits
 * above the right-rail panel + the See more modal that
 * surrounds it.
 */
export function SalesforceLogTaskModal({ opportunity, open, onClose, onSave }: Props) {
  const [subject, setSubject] = useState<LogTaskSubject>('--None--')
  /*
   * Due Date stores ISO yyyy-mm-dd internally so the
   * `CalendarPopover` (which trades in ISO) can round-trip
   * cleanly; the trigger renders the canonical "Mmm d, yyyy"
   * display string via `isoToDisplayDate`.  Default = tomorrow
   * so the seller's first action is to confirm rather than to
   * pick from scratch.
   */
  const [dueDateIso, setDueDateIso] = useState<string>(() => tomorrowIso())
  const [assignedTo, setAssignedTo] = useState<string | null>(ASSIGNED_TO_OPTIONS[0])
  const [nameObjectType, setNameObjectType] = useState<NameObjectType>('Contacts')
  const [nameSearch, setNameSearch] = useState('')
  const [relatedTo, setRelatedTo] = useState<{ id: string; label: string } | null>({
    id: opportunity.id,
    label: opportunity.name,
  })
  /*
   * Subject Name + Notes only render when Subject === "Other".
   * Both strings start empty and their seller-facing fields
   * auto-type their canned text on first focus (see
   * `AutotypeTextField` / `NotesAutotypeField`).  Once the
   * seller has interacted (whether by accepting the auto-typed
   * text or editing it) we treat the field as user-owned and
   * stop replaying.
   */
  const [subjectName, setSubjectName] = useState('')
  const [notes, setNotes] = useState('')
  /*
   * Reset to canonical defaults every time the modal closes so
   * the next open replays a clean form — mirrors the modal-
   * lifecycle behaviour `SalesforceAccountLinkModal` uses to
   * reset its step state.
   */
  useEffect(() => {
    if (!open) {
      setSubject('--None--')
      setDueDateIso(tomorrowIso())
      setAssignedTo(ASSIGNED_TO_OPTIONS[0])
      setNameObjectType('Contacts')
      setNameSearch('')
      setRelatedTo({ id: opportunity.id, label: opportunity.name })
      setSubjectName('')
      setNotes('')
    }
  }, [open, opportunity.id, opportunity.name])

  /*
   * Clear Subject Name + Notes whenever the seller flips off
   * "Other" so we don't carry stale values into a Call / Send
   * Letter task that the activity feed wouldn't surface
   * anyway.  Keeps the payload contract clean (both stay
   * undefined for every non-Other subject).
   */
  useEffect(() => {
    if (subject !== 'Other') {
      if (subjectName !== '') setSubjectName('')
      if (notes !== '') setNotes('')
    }
  }, [subject, subjectName, notes])

  const handleSave = useCallback(() => {
    onSave({
      subject,
      dueDate: dueDateIso ? isoToDisplayDate(dueDateIso) : undefined,
      assignedTo: assignedTo ?? '',
      name: nameSearch.trim() || undefined,
      relatedToOpportunityId: relatedTo?.id,
      subjectName:
        subject === 'Other' && subjectName.trim() ? subjectName.trim() : undefined,
      notes: subject === 'Other' && notes.trim() ? notes.trim() : undefined,
    })
    onClose()
  }, [
    subject,
    dueDateIso,
    assignedTo,
    nameSearch,
    relatedTo,
    subjectName,
    notes,
    onSave,
    onClose,
  ])

  /*
   * Escape-to-close — only attached while the modal is open so
   * we don't intercept keystrokes elsewhere in the chrome.
   * `stopPropagation` keeps the parent See more modal (which
   * also listens for Escape) from closing in the same frame.
   */
  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const dialogRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    if (open && dialogRef.current) dialogRef.current.focus()
  }, [open])

  if (!open) return null

  return createPortal(
    <div
      role="presentation"
      onClick={onClose}
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/40 p-6"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="log-task-heading"
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
        className="relative flex max-h-[90vh] w-full max-w-[560px] flex-col overflow-hidden rounded-lg bg-white shadow-[0_24px_64px_rgb(0_0_0/0.30)] outline-none"
      >
        {/* Header strip — matches the See more modal's record-type
            band exactly (`shrink-0 border-b border-teams-border-subtle
            px-4 py-2`).  Tasks glyph + "New Task" label on the
            left, X close on the right. */}
        <div className="flex shrink-0 items-center gap-2 border-b border-teams-border-subtle bg-white px-4 py-2">
          <TaskListSquareLtr16Regular
            aria-hidden
            className="size-4 shrink-0 text-teams-text-secondary"
          />
          <h2
            id="log-task-heading"
            className="min-w-0 flex-1 text-[13px] font-semibold leading-4 text-teams-text-primary"
          >
            New Task
          </h2>
          <button
            type="button"
            aria-label="Close New Task"
            onClick={onClose}
            className="grid size-7 shrink-0 place-items-center rounded text-teams-text-secondary transition-colors hover:bg-black/[0.05] hover:text-teams-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
          >
            <Dismiss16Regular className="size-3.5" />
          </button>
        </div>

        {/* Body — single white surface, no nested article.  Field
            rows stack on the same column with the side-panel
            stacked-FieldRow rhythm (12px secondary label above
            13px primary editor).  Every editor renders in its
            always-on affordance so the form reads as "fill in" by
            default rather than "click to edit". */}
        <div className="min-h-0 flex-1 overflow-y-auto bg-white px-4 pt-3 pb-4">
          <div className="flex flex-col gap-3">
            <FieldGroup label="Subject" htmlFor="log-task-subject">
              <SubjectPicker
                id="log-task-subject"
                value={subject}
                onChange={setSubject}
              />
            </FieldGroup>
            {subject === 'Other' ? (
              <>
                <FieldGroup label="Subject Name" htmlFor="log-task-subject-name">
                  <AutotypeTextField
                    id="log-task-subject-name"
                    value={subjectName}
                    onChange={setSubjectName}
                    autotypeText={SUBJECT_NAME_AUTOTYPE_TEXT}
                    placeholder="Name this task…"
                  />
                </FieldGroup>
                <FieldGroup label="Notes" htmlFor="log-task-notes">
                  <NotesAutotypeField
                    id="log-task-notes"
                    value={notes}
                    onChange={setNotes}
                    autotypeText={NOTES_AUTOTYPE_TEXT}
                  />
                </FieldGroup>
              </>
            ) : null}
            <FieldGroup label="Due Date" htmlFor="log-task-due-date">
              <DueDatePicker
                id="log-task-due-date"
                value={dueDateIso}
                onChange={setDueDateIso}
              />
            </FieldGroup>
            <FieldGroup label="Assigned To" htmlFor="log-task-assigned-to">
              <AssignedToLookup
                value={assignedTo}
                onChange={setAssignedTo}
              />
            </FieldGroup>
            <FieldGroup label="Name" htmlFor="log-task-name">
              <CompoundLookup
                inputId="log-task-name"
                objectType={nameObjectType}
                onObjectTypeChange={setNameObjectType}
                objectOptions={NAME_OBJECT_OPTIONS}
                searchValue={nameSearch}
                onSearchChange={setNameSearch}
                placeholder={`Search ${nameObjectType}...`}
                leadingGlyph={
                  <span
                    aria-hidden
                    className="grid size-6 shrink-0 place-items-center rounded-full bg-[#6b2c91] text-white"
                  >
                    <ContactCard16Regular className="size-3.5" />
                  </span>
                }
                objectGlyphFor={(option) =>
                  option === 'Contacts' ? (
                    <span
                      aria-hidden
                      className="grid size-6 shrink-0 place-items-center rounded-full bg-[#6b2c91] text-white"
                    >
                      <ContactCard16Regular className="size-3.5" />
                    </span>
                  ) : (
                    <span
                      aria-hidden
                      className="grid size-6 shrink-0 place-items-center rounded-full bg-[#3ba99c] text-white"
                    >
                      <PeopleAdd16Regular className="size-3.5" />
                    </span>
                  )
                }
              />
            </FieldGroup>
            <FieldGroup label="Related To" htmlFor="log-task-related-to">
              <RelatedToLookup
                inputId="log-task-related-to"
                opportunity={opportunity}
                value={relatedTo}
                onClear={() => setRelatedTo(null)}
                onReselect={() =>
                  setRelatedTo({ id: opportunity.id, label: opportunity.name })
                }
              />
            </FieldGroup>
          </div>
        </div>

        {/* Footer strip — matches the See more modal's white
            action strip (`shrink-0 border-t border-teams-border-subtle
            bg-white px-4 py-3`).  Single primary Save action,
            right-aligned. */}
        <div className="flex shrink-0 items-center justify-end border-t border-teams-border-subtle bg-white px-4 py-3">
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex h-9 items-center justify-center rounded-md bg-teams-brand px-5 text-[13px] font-semibold leading-5 text-white transition-colors hover:bg-teams-brand-pressed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
          >
            Save
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

/* -------------------------------------------------------------------------- */
/* Field group                                                                */
/* -------------------------------------------------------------------------- */

function FieldGroup({
  label,
  htmlFor,
  required,
  children,
}: {
  label: string
  htmlFor?: string
  required?: boolean
  children: ReactNode
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label
        htmlFor={htmlFor}
        className="text-[12px] font-normal leading-4 text-teams-text-secondary"
      >
        {required ? <span className="mr-0.5 text-[#b1380b]">*</span> : null}
        {label}
      </label>
      {children}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Outside-click + Escape dismissal helper                                    */
/* -------------------------------------------------------------------------- */

function useDismissOnOutsideClick(
  open: boolean,
  containerRef: { current: HTMLElement | null },
  onDismiss: () => void,
) {
  useEffect(() => {
    if (!open) return
    function handlePointerDown(event: PointerEvent) {
      const root = containerRef.current
      if (!root) return
      if (event.target instanceof Node && root.contains(event.target)) return
      onDismiss()
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onDismiss()
    }
    document.addEventListener('pointerdown', handlePointerDown, true)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, containerRef, onDismiss])
}

/* -------------------------------------------------------------------------- */
/* Subject picker                                                             */
/* -------------------------------------------------------------------------- */

function SubjectPicker({
  value,
  onChange,
  id,
}: {
  value: LogTaskSubject
  onChange: (next: LogTaskSubject) => void
  id?: string
}) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)
  useDismissOnOutsideClick(open, containerRef, () => setOpen(false))
  return (
    <div ref={containerRef} className="relative">
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-9 w-full items-center justify-between gap-2 rounded-md border border-[#d8dde6] bg-white px-3 text-left transition-colors hover:border-[#a8b0bd] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
      >
        <span className="min-w-0 flex-1 truncate text-[13px] leading-5 text-teams-text-primary">
          {value}
        </span>
        <ChevronDown16Regular aria-hidden className="size-4 shrink-0 text-teams-text-secondary" />
      </button>
      {open ? (
        <ul
          role="listbox"
          aria-label="Subject"
          className="absolute left-0 right-0 top-[calc(100%+4px)] z-40 overflow-hidden rounded-md border border-[#d8dde6] bg-white py-1 shadow-[0_8px_24px_rgb(0_0_0/0.18)]"
        >
          {SUBJECT_OPTIONS.map((option) => {
            const isCurrent = option === value
            return (
              <li key={option}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isCurrent}
                  onClick={() => {
                    setOpen(false)
                    onChange(option)
                  }}
                  className={`flex w-full items-center px-4 py-2 text-left text-[13px] leading-5 transition-colors hover:bg-[#dceefe] focus-visible:bg-[#dceefe] focus-visible:outline-none ${
                    isCurrent ? 'bg-[#dceefe] text-teams-text-primary' : 'text-teams-text-primary'
                  }`}
                >
                  {option}
                </button>
              </li>
            )
          })}
        </ul>
      ) : null}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Due Date picker                                                            */
/* -------------------------------------------------------------------------- */

function DueDatePicker({
  value,
  onChange,
  id,
}: {
  /** ISO yyyy-mm-dd; empty string treated as no date. */
  value: string
  onChange: (next: string) => void
  id?: string
}) {
  /*
   * Click-to-open picker — matches the side-panel FieldRow's
   * Edit Close Date affordance.  The trigger shows the
   * canonical "Mmm d, yyyy" date string with a leading
   * calendar glyph; clicking it mounts the shared
   * `CalendarPopover` (portal-mounted, viewport-clamped,
   * flips above the trigger when there isn't enough room
   * below).
   */
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  useDismissOnOutsideClick(open, containerRef, () => setOpen(false))
  return (
    <div ref={containerRef} className="relative">
      <button
        id={id}
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-9 w-full items-center gap-2 rounded-md border border-[#d8dde6] bg-white px-3 text-left transition-colors hover:border-[#a8b0bd] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
      >
        <Calendar16Regular aria-hidden className="size-4 shrink-0 text-[#0070d2]" />
        <span className="min-w-0 flex-1 truncate text-[13px] leading-5 text-teams-text-primary">
          {value ? isoToDisplayDate(value) : 'Select a date…'}
        </span>
      </button>
      {open ? (
        <CalendarPopover
          selected={value}
          anchorRef={triggerRef}
          onCommit={(iso) => {
            onChange(iso)
            setOpen(false)
          }}
        />
      ) : null}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Subject Name + Notes fields (Subject = "Other" only)                       */
/* -------------------------------------------------------------------------- */

/**
 * Shared auto-typing controller — schedules a 22ms-per-char
 * canned-typing animation on first focus while the field is
 * empty, cancels on manual edit or unmount, and never replays.
 * Returns the `focusHandler` / `changeHandler` to splat onto a
 * controlled input.  Hoisted out of `NotesAutotypeField` so the
 * single-line "Subject Name" variant doesn't have to duplicate
 * the bookkeeping.
 */
function useAutotype(
  value: string,
  onChange: (next: string) => void,
  autotypeText: string,
) {
  const hasAutotypedRef = useRef(false)
  const timerRef = useRef<number | null>(null)

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  useEffect(() => clearTimer, [clearTimer])

  const handleFocus = useCallback(() => {
    if (hasAutotypedRef.current) return
    if (value !== '') return
    hasAutotypedRef.current = true
    let i = 0
    const tick = () => {
      i += 1
      onChange(autotypeText.slice(0, i))
      if (i < autotypeText.length) {
        timerRef.current = window.setTimeout(tick, 22)
      } else {
        timerRef.current = null
      }
    }
    timerRef.current = window.setTimeout(tick, 120)
  }, [autotypeText, onChange, value])

  const handleChange = useCallback(
    (next: string) => {
      if (timerRef.current !== null) clearTimer()
      hasAutotypedRef.current = true
      onChange(next)
    },
    [clearTimer, onChange],
  )

  return { handleFocus, handleChange }
}

/**
 * Single-line text input that auto-types its canned string
 * on first focus.  Used by the Subject Name field that
 * appears under the Subject picklist when the seller picks
 * "Other" — the typed string drives the activity-feed item's
 * title so the task reads as the seller-named string instead
 * of the literal "Other" picklist value.
 */
function AutotypeTextField({
  id,
  value,
  onChange,
  autotypeText,
  placeholder,
}: {
  id?: string
  value: string
  onChange: (next: string) => void
  autotypeText: string
  placeholder?: string
}) {
  const { handleFocus, handleChange } = useAutotype(value, onChange, autotypeText)
  return (
    <input
      id={id}
      type="text"
      value={value}
      onFocus={handleFocus}
      onChange={(event) => handleChange(event.target.value)}
      placeholder={placeholder}
      className="block h-9 w-full rounded-md border border-[#d8dde6] bg-white px-3 text-[13px] leading-5 text-teams-text-primary transition-colors placeholder:text-teams-text-secondary hover:border-[#a8b0bd] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
    />
  )
}

/**
 * Free-text Notes input that auto-replays a canned paragraph
 * the first time the seller focuses it after picking
 * Subject = "Other".  Surfaces as a multi-line textarea with
 * the same chrome the other lookup-style inputs use (rounded
 * border + hover border bump + brand focus ring).
 *
 * Auto-typing semantics:
 * - The first focus while the field is empty fires the
 *   character-by-character typing animation (~22ms / char).
 * - Mid-animation focus loss / blur cancels the timer and
 *   keeps whatever portion was already typed.
 * - Manual edits during the animation cancel the timer and
 *   never resume — once the seller has typed anything we treat
 *   the field as user-owned.
 * - Re-entering the field after it has any value just lands
 *   the caret (no re-trigger), so accidental refocus doesn't
 *   stomp the seller's edits.
 *
 * The host owns the canonical `value` string; the autotype
 * timer drives that string via `onChange` so the parent's
 * Save handler sees the final text without needing to read
 * the DOM.
 */
function NotesAutotypeField({
  id,
  value,
  onChange,
  autotypeText,
}: {
  id?: string
  value: string
  onChange: (next: string) => void
  autotypeText: string
}) {
  const { handleFocus, handleChange } = useAutotype(value, onChange, autotypeText)
  return (
    <textarea
      id={id}
      value={value}
      onFocus={handleFocus}
      onChange={(event) => handleChange(event.target.value)}
      rows={3}
      placeholder="Add notes…"
      className="block w-full resize-y rounded-md border border-[#d8dde6] bg-white px-3 py-2 text-[13px] leading-5 text-teams-text-primary transition-colors placeholder:text-teams-text-secondary hover:border-[#a8b0bd] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
    />
  )
}

/* -------------------------------------------------------------------------- */
/* Assigned To lookup                                                          */
/* -------------------------------------------------------------------------- */

/**
 * Lookup chip for the Assigned To row.  Renders the active
 * user as a removable chip (avatar bubble + name + ✕).  When
 * cleared, the trigger collapses to a select-style affordance
 * the seller can re-open to pick a different teammate from
 * the stub roster.  Clicking the chevron also opens the
 * roster — both affordances surface the same menu.
 */
function AssignedToLookup({
  value,
  onChange,
}: {
  value: string | null
  onChange: (next: string | null) => void
}) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)
  useDismissOnOutsideClick(open, containerRef, () => setOpen(false))
  return (
    <div ref={containerRef} className="relative">
      {value ? (
        <div className="flex h-9 w-full items-center gap-2 rounded-md border border-[#d8dde6] bg-white px-2">
          <span
            aria-hidden
            className="grid size-6 shrink-0 place-items-center rounded-full bg-[#1589ee] text-[11px] font-semibold leading-4 text-white"
          >
            {initialsFor(value)}
          </span>
          <span className="min-w-0 flex-1 truncate text-[13px] leading-5 text-teams-text-primary">
            {value}
          </span>
          <button
            type="button"
            aria-label="Open Assigned To menu"
            onClick={() => setOpen((prev) => !prev)}
            className="grid size-6 shrink-0 place-items-center rounded text-teams-text-secondary transition-colors hover:bg-black/[0.05] hover:text-teams-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
          >
            <ChevronDown16Regular className="size-3.5" />
          </button>
          <button
            type="button"
            aria-label={`Remove ${value}`}
            onClick={() => onChange(null)}
            className="grid size-6 shrink-0 place-items-center rounded text-teams-text-secondary transition-colors hover:bg-black/[0.05] hover:text-teams-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
          >
            <Dismiss16Regular className="size-3.5" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
          className="flex h-9 w-full items-center justify-between gap-2 rounded-md border border-[#d8dde6] bg-white px-3 text-left text-[13px] leading-5 text-teams-text-secondary transition-colors hover:border-[#a8b0bd] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
        >
          <span className="min-w-0 flex-1 truncate">Search People...</span>
          <Search16Regular aria-hidden className="size-4 shrink-0 text-teams-text-secondary" />
        </button>
      )}
      {open ? (
        <ul
          role="listbox"
          aria-label="Assigned To"
          className="absolute left-0 right-0 top-[calc(100%+4px)] z-40 overflow-hidden rounded-md border border-[#d8dde6] bg-white py-1 shadow-[0_8px_24px_rgb(0_0_0/0.18)]"
        >
          {ASSIGNED_TO_OPTIONS.map((option) => {
            const isCurrent = option === value
            return (
              <li key={option}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isCurrent}
                  onClick={() => {
                    setOpen(false)
                    onChange(option)
                  }}
                  className={`flex w-full items-center gap-2 px-3 py-2 text-left text-[13px] leading-5 transition-colors hover:bg-[#dceefe] focus-visible:bg-[#dceefe] focus-visible:outline-none ${
                    isCurrent ? 'bg-[#dceefe] text-teams-text-primary' : 'text-teams-text-primary'
                  }`}
                >
                  <span
                    aria-hidden
                    className="grid size-6 shrink-0 place-items-center rounded-full bg-[#1589ee] text-[11px] font-semibold leading-4 text-white"
                  >
                    {initialsFor(option)}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{option}</span>
                </button>
              </li>
            )
          })}
        </ul>
      ) : null}
    </div>
  )
}

function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length === 0) return ''
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase()
  return (parts[0]![0]! + parts[parts.length - 1]![0]!).toUpperCase()
}

/* -------------------------------------------------------------------------- */
/* Compound lookup (Name)                                                     */
/* -------------------------------------------------------------------------- */

/**
 * Salesforce compound-lookup widget — object-type switcher on
 * the left, search input on the right.  The switcher dropdown
 * lets the seller toggle between record types (Contacts /
 * Leads on Name; Opportunities / Accounts on Related To) and
 * the search field is a prototype stub (no real lookup wired
 * up yet).  Both the trigger and the search input share the
 * same outer 1px border so the compound reads as a single
 * field.
 */
function CompoundLookup<T extends string>({
  inputId,
  objectType,
  onObjectTypeChange,
  objectOptions,
  searchValue,
  onSearchChange,
  placeholder,
  leadingGlyph,
  objectGlyphFor,
}: {
  inputId?: string
  objectType: T
  onObjectTypeChange: (next: T) => void
  objectOptions: readonly T[]
  searchValue: string
  onSearchChange: (next: string) => void
  placeholder: string
  leadingGlyph: ReactNode
  objectGlyphFor: (option: T) => ReactNode
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)
  useDismissOnOutsideClick(menuOpen, containerRef, () => setMenuOpen(false))
  return (
    <div ref={containerRef} className="relative">
      <div className="flex h-9 w-full items-stretch overflow-hidden rounded-md border border-[#d8dde6] bg-white">
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={menuOpen}
          aria-label={`Lookup object type (current: ${objectType})`}
          onClick={() => setMenuOpen((prev) => !prev)}
          className="flex items-center gap-1 border-r border-[#d8dde6] px-2 transition-colors hover:bg-[#f4f6f9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-1px] focus-visible:outline-teams-brand"
        >
          {leadingGlyph}
          <ChevronDown16Regular aria-hidden className="size-3.5 text-teams-text-secondary" />
        </button>
        <div className="relative flex-1">
          <input
            id={inputId}
            type="text"
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={placeholder}
            className="h-full w-full rounded-r-md bg-white px-3 pr-9 text-[13px] leading-5 text-teams-text-primary placeholder:text-teams-text-secondary focus:outline-none"
          />
          <Search16Regular
            aria-hidden
            className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-teams-text-secondary"
          />
        </div>
      </div>
      {menuOpen ? (
        <ul
          role="listbox"
          aria-label="Lookup object type"
          className="absolute left-0 top-[calc(100%+4px)] z-40 min-w-[180px] overflow-hidden rounded-md border border-[#d8dde6] bg-white py-1 shadow-[0_8px_24px_rgb(0_0_0/0.18)]"
        >
          {objectOptions.map((option) => {
            const isCurrent = option === objectType
            return (
              <li key={option}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isCurrent}
                  onClick={() => {
                    setMenuOpen(false)
                    onObjectTypeChange(option)
                  }}
                  className={`flex w-full items-center gap-2 px-3 py-2 text-left text-[13px] leading-5 transition-colors hover:bg-[#dceefe] focus-visible:bg-[#dceefe] focus-visible:outline-none ${
                    isCurrent ? 'bg-[#dceefe] font-semibold text-teams-text-primary' : 'text-teams-text-primary'
                  }`}
                >
                  {objectGlyphFor(option)}
                  <span className="min-w-0 flex-1 truncate">{option}</span>
                </button>
              </li>
            )
          })}
        </ul>
      ) : null}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Related To lookup                                                           */
/* -------------------------------------------------------------------------- */

/**
 * Related To compound lookup — same chrome as the Name lookup,
 * but the trigger holds the prefilled Opportunity chip
 * (icon + name + ✕) instead of a free-form search input.
 * Clearing the chip flips to the search-input affordance so
 * the seller can pick a different record (no real picker
 * wired up — the prototype just lets them re-add the
 * Opportunity).
 *
 * Object switcher is a prototype stub set to "Opportunities";
 * the chrome includes the dropdown trigger for visual
 * consistency with Name but the dropdown itself has a single
 * "Opportunities" option (matches the modal's prefilled
 * scope).
 */
function RelatedToLookup({
  inputId,
  opportunity,
  value,
  onClear,
  onReselect,
}: {
  inputId?: string
  opportunity: SalesforceOpportunityCard
  value: { id: string; label: string } | null
  onClear: () => void
  onReselect: () => void
}) {
  const [search, setSearch] = useState('')
  /*
   * Stable dropdown ref + ContactCard-style stub menu.  The
   * Related To switcher only carries the Opportunities object
   * type today; the chevron + menu is here purely so the
   * compound reads as the same shape as the Name lookup
   * sibling above.
   */
  return (
    <div className="relative">
      <div className="flex h-9 w-full items-stretch overflow-hidden rounded-md border border-[#d8dde6] bg-white">
        <button
          type="button"
          aria-haspopup="listbox"
          aria-label="Lookup object type (current: Opportunities)"
          className="flex items-center gap-1 border-r border-[#d8dde6] px-2 transition-colors hover:bg-[#f4f6f9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-1px] focus-visible:outline-teams-brand"
        >
          <img
            src={opportunityIconUrl}
            alt=""
            aria-hidden
            draggable={false}
            className="size-6 shrink-0 select-none rounded"
          />
          <ChevronDown16Regular aria-hidden className="size-3.5 text-teams-text-secondary" />
        </button>
        {value ? (
          <div className="flex flex-1 items-center gap-2 px-2">
            <span className="inline-flex max-w-full items-center gap-1.5 rounded bg-[#e0f2fe] px-2 py-0.5 text-[13px] font-medium leading-5 text-[#075985]">
              <img
                src={opportunityIconUrl}
                alt=""
                aria-hidden
                draggable={false}
                className="size-3.5 shrink-0 select-none"
              />
              <span className="min-w-0 truncate">{value.label}</span>
              <button
                type="button"
                aria-label={`Remove ${value.label}`}
                onClick={onClear}
                className="ml-0.5 grid size-4 shrink-0 place-items-center rounded text-[#075985] transition-colors hover:bg-[#075985]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-1px] focus-visible:outline-teams-brand"
              >
                <Dismiss16Regular className="size-3" />
              </button>
            </span>
          </div>
        ) : (
          <div className="relative flex-1">
            <input
              id={inputId}
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onFocus={() => onReselect()}
              placeholder={`Search ${opportunity.name}...`}
              className="h-full w-full rounded-r-md bg-white px-3 pr-9 text-[13px] leading-5 text-teams-text-primary placeholder:text-teams-text-secondary focus:outline-none"
            />
            <Search16Regular
              aria-hidden
              className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-teams-text-secondary"
            />
          </div>
        )}
      </div>
    </div>
  )
}
