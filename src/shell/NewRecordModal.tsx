import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react'
import { Dismiss20Regular, Sparkle20Regular } from '@fluentui/react-icons'
import accountIconUrl from '../assets/salesforce/account.png'
import contactIconUrl from '../assets/salesforce/contact.png'
import leadIconUrl from '../assets/salesforce/lead.png'
import opportunityIconUrl from '../assets/salesforce/opportunity.png'

/**
 * Object types selectable in the New Record modal. Mirrors the
 * `SalesObjectId` union in `SalesforceSalesStage.tsx` so the
 * Agentforce listview "Add Lead / Add Opportunity" entries can
 * pre-select an object via this type without an extra mapping.
 */
export type NewRecordObject =
  | 'account'
  | 'contact'
  | 'lead'
  | 'opportunity'
  /*
   * `'task'` added Jun 19 for the Accenture-only "Julie Sweet's
   * Sweet Day" walkthrough Scene 1 — the Activity bell close-
   * date alert exposes a "Log a task" secondary CTA that opens
   * this modal with `defaultObject='task'`.  Fields lifted from
   * the Salesforce Lightning standard Task creation form
   * (Subject + Related To + Due Date + Priority + Status +
   * Comments); kept ≤ 6 entries to stay inside the modal's
   * 2-column grid envelope.
   */
  | 'task'

/* -------------------------------------------------------------------------- */
/* Field config                                                                */
/* -------------------------------------------------------------------------- */

type FieldKind = 'text' | 'email' | 'tel' | 'date' | 'select' | 'number'

type FieldConfig = {
  /** Unique key — used as the React key + form state map key. */
  id: string
  /** Display label above the input. */
  label: string
  /** When true, the field is required to enable the Save button. */
  required?: boolean
  /** Editor kind — defaults to `text`. */
  kind?: FieldKind
  /** Optional placeholder. */
  placeholder?: string
  /** Required when `kind === 'select'`. */
  options?: readonly string[]
  /** Span 2 columns in the 2-column form grid. */
  span?: 1 | 2
}

/* Per-object form schemas. Kept compact (≤6 fields) so the modal
 * stays inside the viewport without internal scroll on common
 * laptop heights. Required fields are picked to match Salesforce
 * Lightning's actual required-marker set for each object. */
const FIELDS: Record<NewRecordObject, readonly FieldConfig[]> = {
  account: [
    { id: 'name', label: 'Account Name', required: true, span: 2, placeholder: 'Acme, Inc.' },
    {
      id: 'type',
      label: 'Type',
      kind: 'select',
      options: ['—None—', 'Prospect', 'Customer', 'Partner'] as const,
    },
    {
      id: 'industry',
      label: 'Industry',
      kind: 'select',
      options: [
        '—None—',
        'Software & SaaS',
        'Manufacturing',
        'Financial Services',
        'Healthcare',
        'Retail',
        'Energy',
        'Other',
      ] as const,
    },
    { id: 'phone', label: 'Phone', kind: 'tel', placeholder: '(415) 555-0100' },
    { id: 'website', label: 'Website', placeholder: 'acme.com' },
  ],
  contact: [
    { id: 'firstName', label: 'First Name', placeholder: 'Alex' },
    { id: 'lastName', label: 'Last Name', required: true, placeholder: 'Smith' },
    { id: 'account', label: 'Account Name', span: 2, placeholder: 'Search Accounts…' },
    { id: 'title', label: 'Title', span: 2, placeholder: 'VP of Operations' },
    { id: 'email', label: 'Email', kind: 'email', placeholder: 'alex@example.com' },
    { id: 'phone', label: 'Phone', kind: 'tel', placeholder: '(415) 555-0100' },
  ],
  lead: [
    { id: 'firstName', label: 'First Name', placeholder: 'Alex' },
    { id: 'lastName', label: 'Last Name', required: true, placeholder: 'Smith' },
    { id: 'company', label: 'Company', required: true, span: 2, placeholder: 'Acme, Inc.' },
    { id: 'title', label: 'Title', span: 2, placeholder: 'VP of Operations' },
    { id: 'email', label: 'Email', kind: 'email', placeholder: 'alex@example.com' },
    {
      id: 'status',
      label: 'Lead Status',
      kind: 'select',
      options: ['Open', 'Contacted', 'Qualified', 'Unqualified'] as const,
    },
  ],
  opportunity: [
    {
      id: 'name',
      label: 'Opportunity Name',
      required: true,
      span: 2,
      placeholder: 'Acme — Upgrade',
    },
    { id: 'account', label: 'Account Name', span: 2, placeholder: 'Search Accounts…' },
    { id: 'closeDate', label: 'Close Date', kind: 'date', required: true },
    {
      id: 'stage',
      label: 'Stage',
      kind: 'select',
      required: true,
      options: [
        'Prospecting',
        'Qualification',
        'Needs Analysis',
        'Value Proposition',
        'Proposal',
        'Negotiation',
        'Closed Won',
        'Closed Lost',
      ] as const,
    },
    { id: 'amount', label: 'Amount (USD)', kind: 'number', placeholder: '0' },
  ],
  task: [
    {
      id: 'subject',
      label: 'Subject',
      required: true,
      span: 2,
      placeholder: 'Follow up on close-date risk',
    },
    {
      id: 'relatedTo',
      label: 'Related To',
      span: 2,
      placeholder: 'Search Salesforce records…',
    },
    { id: 'dueDate', label: 'Due Date', kind: 'date', required: true },
    {
      id: 'priority',
      label: 'Priority',
      kind: 'select',
      required: true,
      options: ['Low', 'Normal', 'High'] as const,
    },
    {
      id: 'status',
      label: 'Status',
      kind: 'select',
      required: true,
      options: [
        'Not Started',
        'In Progress',
        'Completed',
        'Waiting on someone else',
        'Deferred',
      ] as const,
    },
    {
      id: 'comments',
      label: 'Comments',
      span: 2,
      placeholder: 'Add context for the assignee…',
    },
  ],
}

const OBJECT_LABELS: Record<NewRecordObject, string> = {
  account: 'Account',
  contact: 'Contact',
  lead: 'Lead',
  opportunity: 'Opportunity',
  task: 'Task',
}

const OBJECT_ICONS: Record<NewRecordObject, string> = {
  account: accountIconUrl,
  contact: contactIconUrl,
  lead: leadIconUrl,
  opportunity: opportunityIconUrl,
  /*
   * No dedicated task asset in the bundle — reuse the generic
   * Salesforce cloud icon so the modal still renders a tile in
   * the header.  Swap in a task-specific asset later if the
   * design adds one.
   */
  task: opportunityIconUrl,
}

/* -------------------------------------------------------------------------- */
/* Component                                                                   */
/* -------------------------------------------------------------------------- */

type Props = {
  /** Open / closed state — when false the modal is unmounted. */
  open: boolean
  /**
   * Optional pre-selected object. When the modal opens with this
   * set, the object selector lands on the matching entry. Used by
   * the Agentforce listview cards' "Add Lead / Add Opportunity"
   * overflow items so the modal lands on the right form without an
   * extra click.
   */
  defaultObject?: NewRecordObject
  /** Invoked when the user closes the modal (X button, Cancel, backdrop). */
  onClose: () => void
  /**
   * Invoked when the user clicks Save. The parent is responsible
   * for surfacing the confirmation toast and dismissing the modal.
   * `label` is the user-entered primary identifier (Account Name,
   * Last Name, Company, Opportunity Name) — used in the toast copy.
   * `values` carries the full per-field form state so the host
   * can construct an upstream record (e.g. prepend a new
   * SalesListOpportunity to the Agentforce listview).
   */
  onSaved: (
    object: NewRecordObject,
    label: string,
    values: Record<string, string>,
  ) => void
}

/**
 * Demo-only autofill payload for the Opportunity form.  Surfaced by
 * the bottom-right "Fill Opportunity Fields" FAB so a presenter can
 * land a fully populated New Opportunity record with a single click
 * during a recorded demo.  Keys match the FieldConfig ids in the
 * `opportunity` schema above.  `closeDate` is the ISO `yyyy-mm-dd`
 * shape the native `<input type="date">` expects.
 */
const FILL_OPPORTUNITY_DEMO_VALUES: Record<string, string> = {
  name: 'Acme Corp - Q3 extension',
  account: 'Acme Corp',
  closeDate: '2026-07-13',
  stage: 'Needs Analysis',
  amount: '2000000',
}

export function NewRecordModal({ open, defaultObject, onClose, onSaved }: Props) {
  const [object, setObject] = useState<NewRecordObject>(defaultObject ?? 'account')
  const [values, setValues] = useState<Record<string, string>>({})
  const closeButtonRef = useRef<HTMLButtonElement | null>(null)

  /* Reset object + values whenever the modal transitions to open or
   * the caller asks for a different default object. Tracks both
   * `open` and `defaultObject` via a `prev` pair so re-renders
   * mid-edit don't wipe the user's draft. */
  const [prevOpen, setPrevOpen] = useState(open)
  const [prevDefault, setPrevDefault] = useState(defaultObject)
  if (prevOpen !== open || prevDefault !== defaultObject) {
    setPrevOpen(open)
    setPrevDefault(defaultObject)
    if (open) {
      setObject(defaultObject ?? 'account')
      setValues({})
    }
  }

  /* Focus the close button on open so keyboard users land inside
   * the modal. Layout effect (vs effect) avoids a focus flash on
   * the trigger button between mount and paint. */
  useLayoutEffect(() => {
    if (open) {
      closeButtonRef.current?.focus()
    }
  }, [open])

  /* Dismiss on Escape so the modal behaves like a native dialog. */
  useEffect(() => {
    if (!open) return
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const fields = FIELDS[object]
  const requiredFields = useMemo(() => fields.filter((f) => f.required), [fields])
  const canSave = requiredFields.every((f) => (values[f.id] ?? '').trim() !== '')

  /*
    `handleObjectChange` was removed alongside the "Select a
    Record Type" radio-card fieldset — every entry point now
    pre-selects `object` so swapping types in-modal is no
    longer needed.  `setObject` setter from `useState` is
    kept so the prop's initial value still seeds the type.
  */

  function handleChange(id: string, value: string) {
    setValues((prev) => ({ ...prev, [id]: value }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSave) return
    /* Resolve a human label for the toast — prefer the object's
     * primary name field, fall back to "Last Name" for Contact /
     * Lead, and otherwise the object label. */
    const primaryLabel =
      values['name']?.trim() ||
      values['subject']?.trim() ||
      [values['firstName']?.trim(), values['lastName']?.trim()].filter(Boolean).join(' ') ||
      values['company']?.trim() ||
      `New ${OBJECT_LABELS[object]}`
    onSaved(object, primaryLabel, values)
  }

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-label={`New ${OBJECT_LABELS[object]}`}
    >
      {/* Backdrop — click to dismiss. */}
      <button
        type="button"
        aria-label="Dismiss new record dialog"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-black/40"
      />

      <form
        onSubmit={handleSubmit}
        className="relative z-10 flex max-h-[calc(100vh-3rem)] w-full max-w-[560px] flex-col overflow-hidden rounded-lg border border-[#e0e0e0] bg-white shadow-[0_8px_32px_rgb(0_0_0/0.24)]"
      >
        {/* ── Header ── */}
        <header className="flex shrink-0 items-center gap-3 border-b border-[#e8e8e8] px-5 py-4">
          <img
            src={OBJECT_ICONS[object]}
            alt=""
            aria-hidden
            draggable={false}
            className="size-8 shrink-0 select-none"
          />
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-medium leading-4 text-teams-text-secondary">
              New Record
            </p>
            <h2 className="truncate text-[16px] font-semibold leading-5 text-teams-text-primary">
              New {OBJECT_LABELS[object]}
            </h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="grid size-8 shrink-0 place-items-center rounded-md text-teams-text-secondary transition-colors hover:bg-black/[0.05] hover:text-teams-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
          >
            <Dismiss20Regular className="size-5" />
          </button>
        </header>

        {/* ── Body ── */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          {/*
            "Select a Record Type" radio-card fieldset was removed
            — every entry point to this modal already pre-selects
            the matching record type (the per-listview "+ New X"
            CTAs flow `object` straight through to the modal), so
            the picker was a confusing extra step.  The modal now
            opens directly on the per-object form grid for the
            already-selected record type.
          */}

          {/* Per-object form grid. */}
          <div className="grid grid-cols-1 gap-x-4 gap-y-4 px-5 py-4 sm:grid-cols-2">
            {fields.map((field) => (
              <FieldControl
                key={field.id}
                field={field}
                value={values[field.id] ?? ''}
                onChange={(value) => handleChange(field.id, value)}
              />
            ))}
          </div>
        </div>

        {/* ── Footer ── */}
        <footer className="flex shrink-0 items-center justify-between gap-2 border-t border-[#e8e8e8] bg-[#fafafa] px-5 py-3">
          <p className="text-[11px] leading-4 text-teams-text-secondary">
            <span aria-hidden className="text-[#c50f1f]">*</span> Required
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-teams-border bg-white px-3 py-1.5 text-[13px] font-medium leading-5 text-teams-text-primary hover:bg-black/[0.04] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canSave}
              className="rounded-md border border-teams-brand bg-teams-brand px-3 py-1.5 text-[13px] font-semibold leading-5 text-white transition-colors hover:bg-teams-brand/90 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-teams-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
            >
              Save
            </button>
          </div>
        </footer>
      </form>

      {/*
        Demo presenter FAB — only renders on the Opportunity form so
        the autofill payload (Acme Corp — Q3 extension) doesn't
        accidentally land in a Lead / Account / Contact draft.  Sits
        bottom-right at the same position + visual rhythm as the
        Time-Lapse FAB in `TeamsChrome`, so the affordance reads as
        a consistent "presenter shortcut" pattern across the app.
        Layered above the backdrop (z-index inherited from the
        modal root) so it stays clickable while the dialog is open.
      */}
      {object === 'opportunity' ? (
        <button
          type="button"
          aria-label="Fill Opportunity fields with demo values"
          onClick={() => setValues({ ...FILL_OPPORTUNITY_DEMO_VALUES })}
          className="pointer-events-auto absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full border border-[#c7d2fe] bg-[#eef2ff] px-4 py-2.5 text-xs font-semibold text-[#4338ca] shadow-[0_4px_14px_rgb(0_0_0/0.18)] transition-colors hover:bg-[#e0e7ff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
        >
          <Sparkle20Regular className="size-3.5" aria-hidden />
          <span>Fill Opportunity Fields</span>
        </button>
      ) : null}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Subcomponents                                                               */
/* -------------------------------------------------------------------------- */

/*
 * `ObjectRadioCard` deleted with the "Select a Record Type"
 * fieldset.  Every entry point now pre-selects the record
 * type so the in-modal type picker was redundant.
 */

function FieldControl({
  field,
  value,
  onChange,
}: {
  field: FieldConfig
  value: string
  onChange: (value: string) => void
}) {
  const kind = field.kind ?? 'text'
  const spanClass = field.span === 2 ? 'sm:col-span-2' : ''
  const inputClass =
    'h-9 w-full rounded border border-teams-border bg-white px-3 text-[13px] leading-5 text-teams-text-primary placeholder:text-teams-text-secondary focus:border-teams-brand focus:outline-none focus:ring-2 focus:ring-teams-brand/30'

  let control: ReactNode
  if (kind === 'select') {
    control = (
      <select
        id={field.id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={field.required}
        className={inputClass}
      >
        <option value="" disabled hidden>
          Select…
        </option>
        {(field.options ?? []).map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    )
  } else {
    control = (
      <input
        id={field.id}
        type={kind}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={field.placeholder}
        required={field.required}
        className={inputClass}
      />
    )
  }

  return (
    <label htmlFor={field.id} className={`flex min-w-0 flex-col gap-1 ${spanClass}`}>
      <span className="text-[12px] font-semibold leading-4 text-teams-text-secondary">
        {field.label}
        {field.required ? (
          <span aria-hidden className="ml-0.5 text-[#c50f1f]">
            *
          </span>
        ) : null}
      </span>
      {control}
    </label>
  )
}
