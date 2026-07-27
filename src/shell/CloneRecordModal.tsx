import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
} from 'react'
import { Copy20Regular, Dismiss20Regular } from '@fluentui/react-icons'

/**
 * Generic "Clone Record" modal — surfaced when a user clicks the
 * "Clone record" entry in any record overflow menu (the per-card
 * kebab in `HeaderMoreMenu` and the Agentforce listview cards). The
 * modal is intentionally lightweight: it shows a copy-glyph eyebrow
 * + the source record's name, lets the user edit the cloned name
 * (defaulted to `Copy of {sourceName}`), shows a read-only summary
 * of the cloned-from fields, and surfaces Cancel / Save buttons.
 * Save fires {@link Props.onSave} with the resolved name so the
 * caller can show its own confirmation toast.
 *
 * No actual record creation is wired through — this is a prototype
 * demo flow only. The toast and follow-on UI side-effects belong to
 * the caller.
 */
export type CloneRecordSummary = {
  /** Display label for the summary row (e.g. "Account", "Stage"). */
  label: string
  /** Value rendered to the right of the label (read-only). */
  value: string
}

export type CloneRecordSource = {
  /**
   * Object type label rendered in the modal's eyebrow + header (e.g.
   * "Lead", "Account", "Close Plan"). Used to keep the
   * modal copy specific to whatever the user clicked clone on.
   */
  recordTypeLabel: string
  /** Source record's display name. The modal defaults the cloned
   * name to `Copy of ${sourceName}`. */
  sourceName: string
  /**
   * Optional read-only summary rows rendered beneath the editable
   * name input. Lets the user preview what's being cloned without
   * mirroring the entire source record's chrome. Skipped when empty.
   */
  summary?: readonly CloneRecordSummary[]
  /**
   * Optional icon URL surfaced as the modal header's glyph. Defaults
   * to a generic copy icon when not provided.
   */
  iconUrl?: string
}

type Props = {
  open: boolean
  source: CloneRecordSource | null
  onClose: () => void
  /** Fired when the user clicks Save. Receives the resolved name. */
  onSave: (clonedName: string) => void
}

export function CloneRecordModal({ open, source, onClose, onSave }: Props) {
  const [name, setName] = useState('')
  const closeButtonRef = useRef<HTMLButtonElement | null>(null)

  /* Reset the editable name whenever the modal opens against a new
   * source — otherwise the previous record's "Copy of …" value
   * would leak into the next clone session. */
  useEffect(() => {
    if (!open || !source) return
    setName(`Copy of ${source.sourceName}`)
  }, [open, source])

  useLayoutEffect(() => {
    if (!open) return
    /* Focus the close button on mount so the modal is keyboard-
     * dismissible without a click. Matches `NewRecordModal`. */
    closeButtonRef.current?.focus()
  }, [open])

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

  if (!open || !source) return null

  const trimmedName = name.trim()
  const canSave = trimmedName.length > 0

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSave) return
    onSave(trimmedName)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Clone ${source.recordTypeLabel}`}
    >
      {/* Backdrop — click to dismiss. */}
      <button
        type="button"
        aria-label="Dismiss clone dialog"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-black/40"
      />

      <form
        onSubmit={handleSubmit}
        className="relative z-10 flex max-h-[calc(100vh-3rem)] w-full max-w-[480px] flex-col overflow-hidden rounded-lg border border-[#e0e0e0] bg-white shadow-[0_8px_32px_rgb(0_0_0/0.24)]"
      >
        {/* ── Header ── */}
        <header className="flex shrink-0 items-center gap-3 border-b border-[#e8e8e8] px-5 py-4">
          {source.iconUrl ? (
            <img
              src={source.iconUrl}
              alt=""
              aria-hidden
              draggable={false}
              className="size-8 shrink-0 select-none"
            />
          ) : (
            <div
              aria-hidden
              className="grid size-8 shrink-0 place-items-center rounded-md bg-teams-brand-tint text-teams-brand"
            >
              <Copy20Regular className="size-5" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-medium leading-4 text-teams-text-secondary">
              Clone Record
            </p>
            <h2 className="truncate text-[16px] font-semibold leading-5 text-teams-text-primary">
              Clone {source.recordTypeLabel}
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
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-4 pb-5">
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold leading-4 text-teams-text-secondary">
              Name<span aria-hidden className="text-[#c50f1f]">*</span>
            </span>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoFocus
              required
              className="rounded-md border border-teams-border bg-white px-3 py-2 text-[14px] leading-5 text-teams-text-primary placeholder:text-teams-text-secondary focus:border-teams-brand focus:outline-none focus-visible:ring-1 focus-visible:ring-teams-brand"
            />
          </label>
          {source.summary && source.summary.length > 0 ? (
            <div className="mt-5 rounded-md border border-[#e8e8e8] bg-[#fafafa]">
              <p className="border-b border-[#e8e8e8] px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-teams-text-secondary">
                Cloned from
              </p>
              <dl className="divide-y divide-[#ececec]">
                {source.summary.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-[120px_minmax(0,1fr)] items-baseline gap-3 px-3 py-2 text-[12px] leading-4"
                  >
                    <dt className="font-semibold text-teams-text-secondary">{row.label}</dt>
                    <dd className="min-w-0 break-words text-teams-text-primary">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}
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
    </div>
  )
}
