import { useEffect, type ReactNode } from 'react'
import { CheckmarkCircle20Filled, Dismiss16Regular } from '@fluentui/react-icons'

/**
 * Bottom-center confirmation toast surfaced after a record save in
 * the New Record modal. Auto-dismisses after `durationMs` (default
 * 3500ms) so the user doesn't have to acknowledge it manually,
 * while still leaving a manual `×` button for quick dismissal.
 *
 * The default "light" tone mirrors the Microsoft Teams "MessageBar"
 * success surface (green check icon + neutral surface + subtle
 * shadow); the "dark" tone (introduced for the Log a Task save
 * flow) flips the surface to the Salesforce-canonical dark chip
 * (`#252423`) so the toast reads as a Salesforce inline-confirm
 * instead of a Teams system toast, takes a custom `leadIcon`
 * (purple Tasks square in the canonical use), and omits the
 * dismiss `×` because the design reference doesn't carry one
 * (auto-dismiss only).
 */
export type SaveToastState = {
  /** Discriminator key — also seeds the toast's React `key` so each
   * new toast restarts the auto-dismiss timer cleanly. */
  id: number
  /** Bold lead line ("Lead saved", "Send Quote", …). */
  title: ReactNode
  /** Optional secondary line — typically the saved record's name. */
  description?: ReactNode
}

type Props = {
  toast: SaveToastState | null
  onDismiss: () => void
  /** Auto-dismiss delay in milliseconds. Defaults to 3500. */
  durationMs?: number
  /**
   * Visual tone.  Defaults to `'light'` (the Teams MessageBar
   * success surface).  Pass `'dark'` for the Log a Task save
   * confirmation — dark chip surface, no dismiss `×`, white
   * text.
   */
  tone?: 'light' | 'dark'
  /**
   * Override for the leading icon slot.  Light tone defaults to
   * the green check; dark tone callers typically pass a coloured
   * object glyph (e.g. the purple Tasks square for Log a Task).
   */
  leadIcon?: ReactNode
}

export function SaveToast({
  toast,
  onDismiss,
  durationMs = 3500,
  tone = 'light',
  leadIcon,
}: Props) {
  useEffect(() => {
    if (!toast) return
    const handle = window.setTimeout(onDismiss, durationMs)
    return () => window.clearTimeout(handle)
  }, [toast, onDismiss, durationMs])

  if (!toast) return null

  const isDark = tone === 'dark'
  const surface = isDark
    ? 'border border-transparent bg-[#252423] text-white shadow-[0_12px_32px_rgb(0_0_0/0.32)]'
    : 'border border-[#e0e0e0] bg-white text-teams-text-primary shadow-[0_8px_24px_rgb(0_0_0/0.18)]'
  const descriptionTone = isDark ? 'text-[#d1d1d1]' : 'text-teams-text-secondary'

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4"
    >
      <div
        key={toast.id}
        className={`pointer-events-auto flex w-full max-w-[560px] items-start gap-3 rounded-md px-5 py-3.5 text-[13px] leading-5 ${surface}`}
      >
        {leadIcon ?? (
          <CheckmarkCircle20Filled
            className="size-5 shrink-0 text-[#107c10]"
            aria-hidden
          />
        )}
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{toast.title}</p>
          {toast.description ? (
            <p className={`mt-0.5 text-[12px] leading-4 ${descriptionTone}`}>
              {toast.description}
            </p>
          ) : null}
        </div>
        {isDark ? null : (
          <button
            type="button"
            aria-label="Dismiss"
            onClick={onDismiss}
            className="grid size-6 shrink-0 place-items-center rounded text-teams-text-secondary transition-colors hover:bg-black/[0.05] hover:text-teams-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand"
          >
            <Dismiss16Regular className="size-3.5" />
          </button>
        )}
      </div>
    </div>
  )
}
