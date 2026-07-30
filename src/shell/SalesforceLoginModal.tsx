import { useEffect, useRef, useState } from 'react'

import salesforceLogo from '../assets/salesforce/salesforce-logo.png'

type Props = {
  /** Controls visibility; host owns the boolean. */
  open: boolean
  /** Dismiss request — Esc key, backdrop click, or the Cancel button. */
  onDismiss: () => void
  /**
   * Fires when the user completes the login flow (2nd "Log In"
   * click).  Host appends the {@link SalesforceWelcomeChatGroup}
   * `loginComplete` bubble and routes the user back to the
   * Salesforce app's Chat tab.
   */
  onComplete: () => void
  /**
   * Email auto-filled into the Username field on the 1st click
   * anywhere inside the modal body.  Lets each demo flow target
   * a different persona:
   *   - Admin Setup → `erik.smith@acme.com` (default)
   *   - User Setup  → `geeta.joshi@acme.com`
   */
  prefilledEmail?: string
}

const DEFAULT_PREFILLED_EMAIL = 'erik.smith@acme.com'
/* 12 bullets ≈ a "strong" auto-filled password; the modal masks
 * it as <input type="password"> anyway, but populating a real
 * string keeps the field non-empty for the second "Log In" click
 * and lets the masking width feel realistic. */
const DEMO_PASSWORD = '••••••••••••'

/**
 * Salesforce login modal — opened by the welcome-chat
 * {@link SalesforceWelcomeChatGroup} loginPrompt bubble's "Log
 * in to Salesforce" CTA.  Three-step click choreography matches
 * the demo spec:
 *
 *   1. Modal opens with both fields empty + the Log In button
 *      visually live.
 *   2. First click *anywhere inside the dialog body* (input,
 *      label, Log In button, surrounding whitespace, etc.)
 *      auto-fills the email + masked-password fields (read-only
 *      after the fill so the user can't mid-stream them) and
 *      *does not* submit.  The relaxed hit area lets the demoer
 *      land the fill with a casual click without having to
 *      bullseye the button.
 *   3. Second click on the Log In button (or Enter inside the
 *      form) flips into a 900ms loading state, then fires
 *      {@link Props.onComplete} and the host dismisses.
 *
 * Backdrop / Cancel / Esc still dismiss as you'd expect — those
 * paths short-circuit before the auto-fill hook is reached.
 *
 * Styling mirrors the canonical Salesforce light-theme login
 * page: Salesforce cloud logo at the top, "Log In to Salesforce"
 * heading, single-column form, primary blue submit, secondary
 * "Forgot your password?" link.
 */
export function SalesforceLoginModal({
  open,
  onDismiss,
  onComplete,
  prefilledEmail = DEFAULT_PREFILLED_EMAIL,
}: Props) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  /* Field-locking: once the auto-fill fires (after the 1st Log In
   * click) the inputs flip to read-only so the user can't edit
   * before the 2nd click submits. */
  const [filled, setFilled] = useState(false)

  /* Reset all state every time the modal closes so the next open
   * starts from the canonical "fields empty / Log In live" step. */
  useEffect(() => {
    if (!open) {
      setEmail('')
      setPassword('')
      setLoading(false)
      setFilled(false)
    }
  }, [open])

  /* Esc-to-close keyboard handler — only attaches while the modal
   * is open so we don't intercept Esc on every keystroke. */
  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onDismiss()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onDismiss])

  /* Move focus into the modal when it opens so keyboard users
   * land in the dialog rather than the underlying chrome. */
  const dialogRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    if (open && dialogRef.current) {
      dialogRef.current.focus()
    }
  }, [open])

  if (!open) return null

  /* Idempotent: fills the fields if they're empty, otherwise no-op.
   * Called both by the dialog-wide click handler (step 2 of the
   * choreography) and as the first branch of `handleLogIn` so the
   * Log In button itself still fills on the first click for users
   * who tab into it or trigger it via Enter. */
  const autoFillIfNeeded = () => {
    if (filled || loading) return
    setEmail(prefilledEmail)
    setPassword(DEMO_PASSWORD)
    setFilled(true)
  }

  const handleLogIn = () => {
    if (!filled) {
      autoFillIfNeeded()
      return
    }
    /* Step 3 — fields are filled, the user clicked Log In again:
     * flip to loading for a beat, then fire `onComplete`.  Host
     * dismisses + appends the loginComplete bubble. */
    setLoading(true)
    window.setTimeout(() => {
      onComplete()
    }, 900)
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center"
      role="dialog"
      aria-modal
      aria-labelledby="sf-login-heading"
    >
      {/* Backdrop — same scrim treatment as the install modal. */}
      <button
        type="button"
        aria-label="Dismiss Salesforce login"
        className="absolute inset-0 bg-black/50"
        onClick={onDismiss}
      />

      <div
        ref={dialogRef}
        tabIndex={-1}
        /* Dialog-wide click hook — any click that bubbles up here
           fills the credentials before reaching any nested target.
           Backdrop click never gets here (the backdrop button has
           its own onClick that fires `onDismiss` first); the X /
           Cancel button calls `onDismiss` directly, after which
           the modal unmounts and the useEffect resets state. */
        onClick={autoFillIfNeeded}
        className="relative z-10 w-full max-w-[440px] rounded-xl bg-white p-8 shadow-[0_24px_60px_rgb(0_0_0/0.32)] outline-none"
      >
        {/* Salesforce cloud lockup logo — same asset the
            SalesforceAppStage header + welcome-chat glyph row
            use, so the modal reads as part of the same brand
            surface the user just clicked into. */}
        <div className="flex flex-col items-center text-center">
          <img
            src={salesforceLogo}
            alt="Salesforce"
            draggable={false}
            className="h-10 w-auto shrink-0 select-none object-contain"
          />
          <h2
            id="sf-login-heading"
            className="mt-4 text-[18px] font-bold leading-6 text-[#1b1b1b]"
          >
            Log In to Salesforce
          </h2>
          <p className="mt-1 text-[13px] leading-5 text-[#605e5c]">
            Sign in to grant Salesforce permissions to your Microsoft account.
          </p>
        </div>

        <form
          className="mt-6 flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault()
            handleLogIn()
          }}
        >
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold leading-4 text-[#242424]">
              Username
            </span>
            <input
              type="email"
              autoComplete="off"
              value={email}
              readOnly={filled}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="rounded border border-[#c9c9c9] bg-white px-3 py-2 text-[14px] leading-5 text-[#242424] placeholder:text-[#a19f9d] focus:border-[#0070d2] focus:outline-none focus:ring-1 focus:ring-[#0070d2] read-only:bg-[#f3f3f3] read-only:text-[#3b3a39]"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold leading-4 text-[#242424]">
              Password
            </span>
            <input
              type="password"
              autoComplete="off"
              value={password}
              readOnly={filled}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="rounded border border-[#c9c9c9] bg-white px-3 py-2 text-[14px] leading-5 text-[#242424] placeholder:text-[#a19f9d] focus:border-[#0070d2] focus:outline-none focus:ring-1 focus:ring-[#0070d2] read-only:bg-[#f3f3f3] read-only:text-[#3b3a39]"
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex items-center justify-center gap-2 rounded bg-[#0070d2] px-4 py-2 text-[14px] font-semibold leading-5 text-white shadow-[0_1px_2px_rgb(0_0_0/0.12)] transition-colors hover:bg-[#005fb2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0070d2] disabled:cursor-default disabled:opacity-80"
          >
            {loading ? (
              <>
                <LoadingSpinner />
                <span>Logging in…</span>
              </>
            ) : (
              <span>Log In</span>
            )}
          </button>

          <button
            type="button"
            className="self-center text-[12px] leading-4 text-[#0070d2] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0070d2]"
            onClick={() => {
              /* eslint-disable-next-line no-console */
              console.log('Salesforce login: forgot password (prototype no-op)')
            }}
          >
            Forgot Your Password?
          </button>
        </form>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Cancel Salesforce login"
          className="absolute right-3 top-3 inline-flex size-7 items-center justify-center rounded text-[#605e5c] hover:bg-black/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
        >
          <svg viewBox="0 0 16 16" className="size-3.5" fill="none" aria-hidden>
            <path
              d="m3.5 3.5 9 9m-9 0 9-9"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    </div>
  )
}

/** Inline spinner shown inside the Log In button during the loading beat. */
function LoadingSpinner() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="size-4 shrink-0 animate-spin"
      fill="none"
      aria-hidden
    >
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="2" strokeOpacity="0.3" />
      <path
        d="M14 8a6 6 0 0 1-6 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}
