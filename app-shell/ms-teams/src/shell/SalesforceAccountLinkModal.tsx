import { useCallback, useEffect, useRef, useState } from 'react'

import salesforceLogo from '../assets/salesforce/salesforce-logo.png'

type Props = {
  /** Controls visibility; host owns the boolean. */
  open: boolean
  /**
   * Dismiss request — fires on Esc, backdrop click, the Cancel
   * button, or the trailing dismiss affordance on the Success
   * step.  Host clears its `open` flag.
   */
  onDismiss: () => void
  /**
   * Fires when the user closes the modal *from the Success
   * step* (X / Close button / backdrop / Esc — any dismiss
   * path while `step === 'success'`).  Host uses this to
   * append a follow-up Copilot bubble confirming the link is
   * complete; Connect-step cancels don't trigger it because
   * no link was actually made.  Always fires before
   * {@link onDismiss} so the parent can observe ordering
   * (success → completed → dismiss) when needed.
   */
  onSuccessCompleted?: () => void
  /**
   * Microsoft email used inside the Connect-step body copy
   * ("Do you want to link your Microsoft Account <Email>…").
   * Defaults to the seller persona used elsewhere by the End
   * User Setup flow.
   */
  microsoftEmail?: string
  /**
   * Salesforce email used inside the Connect-step body copy
   * ("…and your Salesforce account <Email>?").
   */
  salesforceEmail?: string
}

const DEFAULT_MICROSOFT_EMAIL = 'geeta.joshi@acme.com'
const DEFAULT_SALESFORCE_EMAIL = 'geeta.joshi@acme.com.salesforce'

/**
 * Two-step Salesforce ↔ Microsoft account-linking modal — opened
 * by the "End User Setup in Teams (Option B)" Demo Links flow
 * when the seller asks Copilot's Agentforce agent to log them
 * into Salesforce.
 *
 *   Step 1 — Connect
 *   ┌────────────────────────────────────────────────────┐
 *   │             ☁ Salesforce                           │
 *   │                                                    │
 *   │       Link Your Microsoft Account                  │
 *   │                                                    │
 *   │   Do you want to link your Microsoft Account       │
 *   │   <Email Address> and your Salesforce account      │
 *   │   <Email Address>?                                 │
 *   │                                                    │
 *   │   Need help?                                       │
 *   │                                                    │
 *   │            [ Cancel ]   [ Connect ]                │
 *   └────────────────────────────────────────────────────┘
 *
 *   Step 2 — Success (after Connect)
 *   ┌────────────────────────────────────────────────────┐
 *   │                                              [✕]   │
 *   │                  ☁ salesforce                      │
 *   │                                                    │
 *   │              Accounts Linked                       │
 *   │                                                    │
 *   │   ┌────────────────────────────────────────────┐   │
 *   │   │ Your accounts were successfully linked.    │   │
 *   │   └────────────────────────────────────────────┘   │
 *   │                                                    │
 *   │                  [ Close ]                         │
 *   └────────────────────────────────────────────────────┘
 *
 * Step state is internal — Connect advances `step` to `'success'`
 * and the host keeps `open` true until the user dismisses
 * (backdrop / Esc / X / Close button).  No auto-dismiss on the
 * success step so the demoer can dwell on the "Accounts Linked"
 * confirmation as long as they want.  Resets back to `'connect'`
 * on every close → re-open so each demo run starts fresh.
 */
export function SalesforceAccountLinkModal({
  open,
  onDismiss,
  onSuccessCompleted,
  microsoftEmail = DEFAULT_MICROSOFT_EMAIL,
  salesforceEmail = DEFAULT_SALESFORCE_EMAIL,
}: Props) {
  const [step, setStep] = useState<'connect' | 'success'>('connect')

  /* Reset to the canonical first step every time the modal closes
     so the next open replays the full Connect → Success choreography
     from the top. */
  useEffect(() => {
    if (!open) setStep('connect')
  }, [open])

  /*
   * Wrap dismissal so closes from the success step fire the
   * `onSuccessCompleted` hook first (host appends the follow-up
   * "accounts are linked and good to go!" Copilot bubble).
   * Connect-step closes (Cancel) skip the hook because no link
   * was actually made.  Routed through every dismiss path —
   * Esc, backdrop click, X button, Close button — so the
   * follow-up notice is independent of which affordance the
   * user picked.
   */
  const handleDismiss = useCallback(() => {
    if (step === 'success') onSuccessCompleted?.()
    onDismiss()
  }, [step, onDismiss, onSuccessCompleted])

  /* Esc-to-close — only attached while the modal is open so we
     don't intercept keystrokes elsewhere in the chrome. */
  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.stopPropagation()
        handleDismiss()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, handleDismiss])

  /* Move focus into the dialog body when the modal opens so
     keyboard users land inside rather than on the backdrop. */
  const dialogRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    if (open && dialogRef.current) dialogRef.current.focus()
  }, [open, step])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center"
      role="dialog"
      aria-modal
      aria-labelledby="sf-account-link-heading"
    >
      {/* Backdrop scrim — same treatment as `SalesforceLoginModal`
          so this modal lands as a sibling in the same chrome
          family.  Clicking the backdrop routes through
          `handleDismiss` so success-step closes still fire the
          follow-up notice. */}
      <button
        type="button"
        aria-label="Dismiss account link"
        className="absolute inset-0 bg-black/50"
        onClick={handleDismiss}
      />

      <div
        ref={dialogRef}
        tabIndex={-1}
        className="relative z-10 w-full max-w-[420px] rounded-xl bg-white p-7 shadow-[0_24px_60px_rgb(0_0_0/0.32)] outline-none"
      >
        {step === 'connect' ? (
          <ConnectStep
            microsoftEmail={microsoftEmail}
            salesforceEmail={salesforceEmail}
            onCancel={handleDismiss}
            onConnect={() => setStep('success')}
          />
        ) : (
          <SuccessStep onDismiss={handleDismiss} />
        )}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Step 1 — Connect                                                            */
/* -------------------------------------------------------------------------- */

function ConnectStep({
  microsoftEmail,
  salesforceEmail,
  onCancel,
  onConnect,
}: {
  microsoftEmail: string
  salesforceEmail: string
  onCancel: () => void
  onConnect: () => void
}) {
  return (
    <>
      {/* Logo + heading.  Uses the same Salesforce cloud lockup
          the SalesforceLoginModal carries so both setup modals
          read as the same brand surface. */}
      <div className="flex flex-col items-center text-center">
        <img
          src={salesforceLogo}
          alt="Salesforce"
          draggable={false}
          className="h-9 w-auto shrink-0 select-none object-contain"
        />
        <h2
          id="sf-account-link-heading"
          className="mt-3 text-[16px] font-semibold leading-6 text-[#1b1b1b]"
        >
          Link Your Microsoft Account
        </h2>
      </div>

      {/* Body copy.  Both emails render bold so the seller can
          eyeball them at a glance — matches the spec mockup. */}
      <p className="mt-4 text-center text-[13px] leading-5 text-[#3b3a39]">
        Do you want to link your Microsoft Account{' '}
        <span className="font-semibold text-[#1b1b1b]">{microsoftEmail}</span> and
        your Salesforce account{' '}
        <span className="font-semibold text-[#1b1b1b]">{salesforceEmail}</span>?
      </p>

      <p className="mt-3 text-center text-[12px] leading-4 text-[#605e5c]">
        <a
          href="#"
          onClick={(e) => e.preventDefault()}
          className="text-teams-brand underline decoration-teams-brand underline-offset-2 hover:text-[#3b3e8f]"
        >
          Need help?
        </a>
      </p>

      <div className="mt-6 flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex h-8 items-center rounded border border-[#c9c9c9] bg-white px-4 text-[13px] font-semibold leading-5 text-[#242424] shadow-[0_1px_2px_rgb(0_0_0/0.06)] transition-colors hover:bg-[#f5f5f5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConnect}
          className="inline-flex h-8 items-center rounded bg-[#0070d2] px-4 text-[13px] font-semibold leading-5 text-white shadow-[0_1px_2px_rgb(0_0_0/0.12)] transition-colors hover:bg-[#005fb2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0070d2]"
        >
          Connect
        </button>
      </div>
    </>
  )
}

/* -------------------------------------------------------------------------- */
/* Step 2 — Success                                                            */
/* -------------------------------------------------------------------------- */

function SuccessStep({ onDismiss }: { onDismiss: () => void }) {
  /*
   * No auto-dismiss here — the user explicitly closes via the
   * upper-right X, the bottom "Close" button, the backdrop, or
   * Esc.  Lets the demoer dwell on the "Accounts Linked"
   * confirmation for as long as the conversation needs.
   */
  return (
    <>
      {/* Close X — absolutely positioned in the dialog's upper-
          right corner.  Uses the same hit target / outline as
          other modal close affordances in the prototype so
          keyboard users get the same focus ring. */}
      <button
        type="button"
        aria-label="Close"
        onClick={onDismiss}
        className="absolute right-3 top-3 flex size-7 items-center justify-center rounded text-teams-text-secondary transition-colors hover:bg-black/[0.05] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
      >
        <svg
          viewBox="0 0 16 16"
          className="size-3.5"
          fill="none"
          aria-hidden
        >
          <path
            d="m4 4 8 8M12 4l-8 8"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </button>

      <div className="flex flex-col items-center text-center">
        <img
          src={salesforceLogo}
          alt="Salesforce"
          draggable={false}
          className="h-9 w-auto shrink-0 select-none object-contain"
        />
        <h2
          id="sf-account-link-heading"
          className="mt-3 text-[16px] font-semibold leading-6 text-[#1b1b1b]"
        >
          Accounts Linked
        </h2>
      </div>

      {/* Confirmation panel — light-gray rounded card mirroring
          the spec mockup. */}
      <div className="mt-5 rounded-md border border-[#e0e0e0] bg-[#f5f5f5] px-4 py-3 text-center text-[13px] leading-5 text-[#1b1b1b]">
        Your accounts were successfully linked.
      </div>

      <div className="mt-5 flex items-center justify-center">
        <button
          type="button"
          onClick={onDismiss}
          className="inline-flex h-8 items-center rounded border border-[#c9c9c9] bg-white px-4 text-[13px] font-semibold leading-5 text-[#242424] shadow-[0_1px_2px_rgb(0_0_0/0.06)] transition-colors hover:bg-[#f5f5f5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teams-brand"
        >
          Close
        </button>
      </div>
    </>
  )
}
