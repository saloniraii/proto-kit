import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import sfConnectorAppIcon from '../assets/salesforce/sf-connector-app-icon.png'

/**
 * Microsoft Teams "Install app" modal — pixel-port of Figma
 * `node-id=59701:81685` (initial Overview) and
 * `node-id=59686:81464` (Added Successfully) for the Salesforce
 * app tile on the Admin Setup → Teams Apps page.
 *
 * Three-phase state machine, all internal to the modal:
 *
 *   overview   → initial install screen (vendor card + 4-tab strip
 *                + policy footer).  This is the entry state every
 *                time the modal re-opens.
 *   installing → user clicked "Add"; the CTA disables and swaps
 *                its label for a spinner.  Auto-advances to
 *                `added` after ~1.1s so the demo lands the success
 *                state without manual ticking.
 *   added      → success view (centered logo tile + app name +
 *                "Added successfully!" + "Open" CTA + channel
 *                picker).  Re-uses the same modal chrome (width,
 *                ×, backdrop) so the transition feels in-place.
 *
 * Interaction
 * -----------
 * - Backdrop click, top-right `×`, and Escape dismiss at any phase.
 * - "Open" in the `added` phase fires `onClose` (the host owns
 *   what "opening" means — currently a no-op tile dismissal).
 * - `onAdd` is fired on the Add click so hosts can hang telemetry
 *   off the install event; the modal does NOT self-dismiss — the
 *   phase transition replaces the close behaviour.
 */
export type TeamsAppInstallModalProps = {
  open: boolean
  onClose: () => void
  /**
   * Fired the moment the user clicks "Add" (synchronously with
   * the `installing` phase transition).  Hosts that want to flash
   * a confirmation toast can hook in here; the modal itself
   * advances to the success state regardless.
   */
  onAdd?: () => void
  /**
   * Fired when the user clicks the "Open" CTA on the success
   * (`added`) phase.  The modal will call `onClose()` immediately
   * after — hosts use this hook to drop a welcome notification on
   * the Salesforce / Activity surfaces so the post-install
   * conversation has somewhere to land.
   */
  onOpen?: () => void
  /**
   * Fired the moment the modal transitions from the `installing`
   * spinner state into the `added` success view — i.e. the
   * install is "done".  The Admin Setup demo uses this to flip
   * the Salesforce app from hidden to visible in the AppRail
   * (the install completes regardless of whether the user
   * subsequently chooses Open or dismisses the success view).
   */
  onAdded?: () => void
}

type InstallTabId = 'overview' | 'reviews' | 'permissions' | 'discover'
type InstallPhase = 'overview' | 'installing' | 'added'

const TABS: { id: InstallTabId; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'permissions', label: 'Permissions' },
  { id: 'discover', label: 'Discover more apps' },
]

const SUPPORTED_LANGUAGES = ['English (United States)', 'العربية', 'Български']

/*
 * Sample team / channel rows for the "Or choose a place to use the
 * app" picker on the success state.  Names match the Figma
 * comp (General / Agent testing / Pulse MS Teams Group) plus two
 * extras so the list scrolls naturally without padding.  All
 * teams are MSFT-branded (green M tile) to match the design.
 */
const SUCCESS_CHANNELS = [
  { id: 'general', name: 'General', team: 'MSFT' },
  { id: 'agent-testing', name: 'Agent testing', team: 'MSFT' },
  { id: 'pulse-ms-teams', name: 'Pulse MS Teams Group', team: 'MSFT' },
  { id: 'sales-updates', name: 'Sales Updates', team: 'MSFT' },
  { id: 'customer-wins', name: 'Customer Wins', team: 'MSFT' },
] as const

/*
 * Faux install latency.  Long enough to read the spinner so the
 * "Add → Added successfully!" hand-off doesn't feel instant; short
 * enough that the demo doesn't stall.
 */
const INSTALL_DELAY_MS = 1100

export function TeamsAppInstallModal({ open, onClose, onAdd, onOpen, onAdded }: TeamsAppInstallModalProps) {
  const [activeTabId, setActiveTabId] = useState<InstallTabId>('overview')
  const [phase, setPhase] = useState<InstallPhase>('overview')
  /*
   * No pre-selection — the success screen starts with every radio
   * empty so the user has to make an explicit choice (or skip the
   * picker entirely via the primary "Open" CTA).  Pre-selecting
   * `General` was confusing because the row visually read as
   * "committed" before the user touched anything.
   */
  const [selectedChannelId, setSelectedChannelId] = useState<string>('')
  const closeButtonRef = useRef<HTMLButtonElement | null>(null)
  const installTimerRef = useRef<number | null>(null)

  /*
   * Reset every internal state slice each time the modal
   * transitions to open.  Tracked via a `prev` pair (vs a
   * useEffect) so the in-render correction settles in a single
   * pass and the local `react-hooks/set-state-in-effect` lint
   * stays quiet.
   */
  const [prevOpen, setPrevOpen] = useState(open)
  if (prevOpen !== open) {
    setPrevOpen(open)
    if (open) {
      setActiveTabId('overview')
      setPhase('overview')
      setSelectedChannelId('')
    }
  }

  /* Focus the close button on open so keyboard users land inside
   * the modal.  useLayoutEffect to avoid a focus flash on the
   * trigger button between mount and paint. */
  useLayoutEffect(() => {
    if (open) closeButtonRef.current?.focus()
  }, [open])

  /* Escape dismisses — matches every other modal in the app. */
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

  /* Clean up the install timer if the modal is dismissed mid-
   * install — prevents a stale `setPhase('added')` from firing
   * after unmount (React would warn) and ensures the next open
   * starts clean. */
  useEffect(() => {
    if (open) return
    if (installTimerRef.current != null) {
      window.clearTimeout(installTimerRef.current)
      installTimerRef.current = null
    }
  }, [open])

  if (!open) return null

  function handleBackdropMouseDown(event: MouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) onClose()
  }

  function handleAddClick() {
    if (phase !== 'overview') return
    onAdd?.()
    setPhase('installing')
    installTimerRef.current = window.setTimeout(() => {
      setPhase('added')
      installTimerRef.current = null
      /*
       * Signal "install complete" once the spinner finishes — this
       * is the moment the Salesforce app conceptually flips from
       * un-installed to installed, regardless of whether the user
       * subsequently picks Open or dismisses the success view.
       */
      onAdded?.()
    }, INSTALL_DELAY_MS)
  }

  const showInstallChrome = phase === 'overview' || phase === 'installing'

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-label="Install Salesforce for Microsoft Teams"
    >
      {/*
        Backdrop button — focusable + activatable so AT users can
        dismiss without the keyboard escape, and clicking the dark
        scrim collapses the modal.  Bg matches the rest of the
        app's modal scrim (40% black).
      */}
      <button
        type="button"
        aria-label="Dismiss Install Salesforce dialog"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-black/40"
      />

      <div
        className="relative z-10 flex max-h-[calc(100vh-3rem)] w-full max-w-[800px] flex-col overflow-hidden rounded-lg bg-white shadow-[0_24px_48px_rgb(0_0_0/0.32),0_0_0_1px_rgb(0_0_0/0.08)]"
        onMouseDown={handleBackdropMouseDown}
      >
        {/* Top-right dismiss — pinned across every phase so the user
            always has an obvious escape. */}
        <button
          ref={closeButtonRef}
          type="button"
          aria-label="Close install dialog"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 inline-flex size-8 items-center justify-center rounded text-[#605e5c] hover:bg-black/[0.05] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4548a5]"
        >
          <DismissGlyph />
        </button>

        {showInstallChrome ? (
          <InstallPhaseView
            phase={phase}
            activeTabId={activeTabId}
            onSelectTab={setActiveTabId}
            onAddClick={handleAddClick}
          />
        ) : (
          <AddedPhaseView
            selectedChannelId={selectedChannelId}
            onSelectChannel={setSelectedChannelId}
            onOpen={() => {
              /*
               * Fire the host hook first so the welcome
               * notification lands before the modal unmounts —
               * keeps the Activity / Salesforce badges in lock-
               * step with the close animation.  Then dismiss.
               */
              onOpen?.()
              onClose()
            }}
          />
        )}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Install phase (overview + installing)                                      */
/* -------------------------------------------------------------------------- */

function InstallPhaseView({
  phase,
  activeTabId,
  onSelectTab,
  onAddClick,
}: {
  phase: InstallPhase
  activeTabId: InstallTabId
  onSelectTab: (id: InstallTabId) => void
  onAddClick: () => void
}) {
  const installing = phase === 'installing'
  return (
    <>
      {/* ── Header ── */}
      <header className="relative flex shrink-0 items-start gap-4 px-7 pt-6 pb-4">
        {/*
          Logo tile — the canonical SF Connector app icon
          (light-blue tile + cloud baked into a single 48×48
          PNG asset) rendered full-bleed at 96×96.  The asset
          is the source of truth for the Salesforce app's
          visual identity, so the previous composed white tile
          + inset cloud is gone — the whole tile slot is the
          SF Connector now.
        */}
        <img
          src={sfConnectorAppIcon}
          alt=""
          aria-hidden
          draggable={false}
          className="size-[96px] shrink-0 select-none rounded object-contain"
        />

        <div className="min-w-0 flex-1 pt-1">
          <h2 className="text-[15px] font-bold leading-5 text-[#181818]">Salesforce</h2>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] leading-4 text-[#797775]">
            <span className="font-semibold">Salesforce</span>
            <span aria-hidden className="text-[#c8c6c4]">·</span>
            <StarRating value={3.2} />
            <span className="font-semibold text-[#181818]">3.2</span>
            <span>(44)</span>
            <span aria-hidden className="text-[#c8c6c4]">·</span>
            <span className="font-semibold text-[#181818]">85.9K+ installs in the past month</span>
          </div>

          {/* CTA row — primary purple Add button + share icon.  No
              chevron / split-button affordance: the install action
              is a single-tap commitment, not a menu. */}
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              disabled={installing}
              aria-busy={installing || undefined}
              onClick={onAddClick}
              className="inline-flex min-w-[96px] items-center justify-center gap-2 rounded bg-[#4548a5] px-6 py-1.5 text-[14px] font-semibold leading-5 text-white shadow-[0_1px_2px_rgb(0_0_0/0.12)] transition-colors hover:bg-[#3b3e8f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4548a5] disabled:cursor-progress disabled:bg-[#4548a5]/85"
            >
              {installing ? (
                <>
                  <Spinner />
                  <span>Adding…</span>
                </>
              ) : (
                <span>Add</span>
              )}
            </button>
            <button
              type="button"
              aria-label="Share Salesforce app link"
              className="inline-flex size-8 items-center justify-center rounded text-[#605e5c] hover:bg-black/[0.05] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4548a5]"
            >
              <ShareGlyph />
            </button>
          </div>
        </div>
      </header>

      {/* ── Tab strip ── */}
      <nav
        aria-label="Install app tabs"
        className="flex shrink-0 items-end gap-6 border-b border-[#e1dfdd] px-7"
      >
        {TABS.map((t) => (
          <TabPill
            key={t.id}
            label={t.label}
            active={activeTabId === t.id}
            onClick={() => onSelectTab(t.id)}
          />
        ))}
      </nav>

      {/* ── Body ── */}
      <div className="min-h-0 flex-1 overflow-y-auto px-7 py-5 text-[14px] leading-5 text-[#797775]">
        {activeTabId === 'overview' ? <OverviewBody /> : <ComingSoonBody tabId={activeTabId} />}
      </div>

      {/* ── Footer ── */}
      <footer className="shrink-0 border-t border-[#e1dfdd] bg-white px-7 py-4 text-[13px] leading-4 text-[#797775]">
        By using Salesforce, you agree to the{' '}
        <a
          href="#"
          className="font-semibold text-[#4548a5] hover:underline"
          onClick={(e) => e.preventDefault()}
        >
          privacy policy
        </a>
        ,{' '}
        <a
          href="#"
          className="font-semibold text-[#4548a5] hover:underline"
          onClick={(e) => e.preventDefault()}
        >
          terms of use
        </a>
        , and{' '}
        <a
          href="#"
          className="font-semibold text-[#4548a5] hover:underline"
          onClick={(e) => e.preventDefault()}
        >
          permissions
        </a>
        .
      </footer>
    </>
  )
}

function OverviewBody() {
  return (
    <div className="flex flex-col gap-5">
      <section>
        <h3 className="text-[14px] font-semibold leading-5 text-[#181818]">
          Elevate Your Data Strategy with Salesforce for Microsoft Teams
        </h3>
        <p className="mt-2 text-[14px] leading-5 text-[#797775]">
          Unlock the full potential of your CRM by bringing Salesforce directly into your
          collaborative workspace. This integration eliminates the friction between insight and
          action, allowing your team to access live records, manage pipelines, and act on customer
          data without ever leaving Microsoft Teams.
        </p>
      </section>

      <hr className="border-0 border-t border-[#e1dfdd]" />

      <section>
        <h3 className="text-[14px] font-semibold leading-5 text-[#181818]">App features</h3>
        <h4 className="mt-3 text-[14px] font-semibold leading-5 text-[#181818]">Tabs</h4>
        <p className="mt-1 text-[14px] leading-5 text-[#797775]">
          Add as a tab at the top of a group chat, channel, or meeting
        </p>
      </section>

      <section className="space-y-1 text-[14px] leading-5 text-[#797775]">
        <p>
          Created by:{' '}
          <a
            href="#"
            className="font-semibold text-[#4548a5] hover:underline"
            onClick={(e) => e.preventDefault()}
          >
            Salesforce
          </a>
        </p>
        <p>Version 1.5.3</p>
        <p>Supported languages:</p>
        <ul className="ml-5 list-disc space-y-0.5">
          {SUPPORTED_LANGUAGES.map((lang) => (
            <li key={lang}>{lang}</li>
          ))}
        </ul>
        <a
          href="#"
          className="inline-block font-semibold text-[#4548a5] hover:underline"
          onClick={(e) => e.preventDefault()}
        >
          34 more
        </a>
      </section>
    </div>
  )
}

function ComingSoonBody({ tabId }: { tabId: InstallTabId }) {
  const label = TABS.find((t) => t.id === tabId)?.label ?? 'This tab'
  return (
    <div className="grid place-items-center py-10 text-center text-[13px] text-[#797775]">
      <p className="max-w-[360px]">
        <span className="font-semibold text-[#181818]">{label}</span> is not wired in the prototype
        yet — switch back to <span className="font-semibold text-[#181818]">Overview</span> to see
        the Salesforce app details.
      </p>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Added phase                                                                */
/* -------------------------------------------------------------------------- */

function AddedPhaseView({
  selectedChannelId,
  onSelectChannel,
  onOpen,
}: {
  selectedChannelId: string
  onSelectChannel: (id: string) => void
  onOpen: () => void
}) {
  /*
   * Single scroll container — the entire success body (logo + CTA +
   * channel picker) shares one vertical scroller so that on short
   * viewports the user can naturally scroll past the hero to reach
   * the picker (and back).  Previously the top half was pinned
   * `shrink-0` and the picker was the only scroller, which meant the
   * Open CTA could fall off the bottom of the viewport with no way
   * to recover.  Modal still respects the parent's
   * `max-h-[calc(100vh-3rem)]` cap, so the chrome stays the same
   * size no matter what.
   */
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="flex flex-col items-center px-7 pt-10 pb-6 text-center">
        {/*
          Centered 100×97 logo tile — same SF Connector asset
          as the install-phase header, rendered full-bleed at
          the Figma 59684:85167 dimensions.  Single-image
          source removes the composed white tile + cloud inset
          that used to live here so the success view's brand
          mark stays pixel-locked to the spec.
        */}
        <img
          src={sfConnectorAppIcon}
          alt=""
          aria-hidden
          draggable={false}
          className="h-[97px] w-[100px] select-none rounded-[12px] object-contain"
        />
        <p className="mt-3 text-[15px] font-bold leading-5 text-[#181818]">Salesforce</p>

        <h2 className="mt-6 text-[28px] font-bold leading-[34px] tracking-[-0.01em] text-[#181818]">
          Added successfully!
        </h2>
        <p className="mt-2 text-[14px] leading-5 text-[#605e5c]">
          How would you like to use this app today?
        </p>

        <button
          type="button"
          onClick={onOpen}
          className="mt-5 inline-flex min-w-[224px] items-center justify-center rounded bg-[#4548a5] px-6 py-2 text-[14px] font-semibold leading-5 text-white shadow-[0_1px_2px_rgb(0_0_0/0.12)] transition-colors hover:bg-[#3b3e8f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4548a5]"
        >
          Open
        </button>

        <p className="mt-6 text-[14px] leading-5 text-[#605e5c]">Or choose a place to use the app</p>
      </div>

      {/* Channel picker — shares the parent scroller so on short
          viewports the user just scrolls the whole success body as
          one. */}
      <div className="px-7 pb-6">
        <label className="flex h-9 items-center gap-2 rounded-md bg-[#f3f2f1] px-3 ring-1 ring-inset ring-transparent focus-within:ring-[#4548a5]/40">
          <SearchGlyph />
          <input
            type="search"
            placeholder="Search for a channel, chat or meeting"
            className="h-full min-w-0 flex-1 bg-transparent text-[13px] text-[#181818] placeholder:text-[#797775] focus:outline-none"
          />
        </label>

        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <p className="text-[14px] font-semibold leading-5 text-[#181818]">Select a channel</p>
            <span className="rounded bg-[#eef0ff] px-2 py-0.5 text-[11px] font-semibold leading-4 text-[#4548a5]">
              Recommended
            </span>
          </div>
          <button
            type="button"
            className="text-[13px] font-semibold text-[#4548a5] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4548a5]"
          >
            View more
          </button>
        </div>

        <ul role="radiogroup" aria-label="Select a channel" className="mt-2 flex flex-col">
          {SUCCESS_CHANNELS.map((channel) => (
            <ChannelRow
              key={channel.id}
              channel={channel}
              selected={selectedChannelId === channel.id}
              onSelect={() => onSelectChannel(channel.id)}
            />
          ))}
        </ul>
      </div>
    </div>
  )
}

function ChannelRow({
  channel,
  selected,
  onSelect,
}: {
  channel: { id: string; name: string; team: string }
  selected: boolean
  onSelect: () => void
}) {
  return (
    <li>
      <label
        className={`flex cursor-pointer items-center gap-3 rounded-md py-2 pr-3 pl-2 transition-colors ${
          selected ? 'bg-[#eef0ff]' : 'hover:bg-black/[0.04]'
        }`}
      >
        <input
          type="radio"
          name="install-channel"
          checked={selected}
          onChange={onSelect}
          className="size-4 shrink-0 accent-[#4548a5]"
        />
        <div className="grid size-8 shrink-0 place-items-center rounded bg-[#1e7b3a] text-[14px] font-semibold leading-4 text-white">
          M
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] font-semibold leading-5 text-[#181818]">
            {channel.name}
          </p>
          <p className="truncate text-[12px] leading-4 text-[#797775]">{channel.team}</p>
        </div>
      </label>
    </li>
  )
}

/* -------------------------------------------------------------------------- */
/* Sub-components                                                             */
/* -------------------------------------------------------------------------- */

function TabPill({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`relative -mb-px shrink-0 px-1 pb-3 pt-3 text-[14px] outline-none transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#4548a5] ${
        active
          ? 'font-semibold text-[#4548a5]'
          : 'font-normal text-[#605e5c] hover:text-[#181818]'
      }`}
    >
      {label}
      {active ? (
        <span
          aria-hidden
          className="absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-[#4548a5]"
        />
      ) : null}
    </button>
  )
}

/*
 * 5-star rating row.  `value` is the average rating (0-5); fully
 * filled stars render gold and the trailing stars render as
 * outlined gray.  Half-stars are not represented per the Figma —
 * 3.2 / 5 simply shows 3 filled + 2 outlined.
 */
function StarRating({ value }: { value: number }) {
  const filled = Math.round(value)
  return (
    <span aria-label={`${value} out of 5 stars`} className="inline-flex items-center gap-0.5">
      {Array.from({ length: 5 }, (_, i) =>
        i < filled ? <StarFilled key={i} /> : <StarOutline key={i} />,
      )}
    </span>
  )
}

function StarFilled() {
  return (
    <svg viewBox="0 0 16 16" className="size-[14px] text-[#e6a700]" fill="currentColor" aria-hidden>
      <path d="M8 1.5l2.06 4.18 4.61.67-3.34 3.25.79 4.6L8 12l-4.12 2.17.79-4.6L1.33 6.35l4.61-.67z" />
    </svg>
  )
}

function StarOutline() {
  return (
    <svg viewBox="0 0 16 16" className="size-[14px] text-[#c8c6c4]" fill="none" aria-hidden>
      <path
        d="M8 1.5l2.06 4.18 4.61.67-3.34 3.25.79 4.6L8 12l-4.12 2.17.79-4.6L1.33 6.35l4.61-.67z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Spinner() {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5 animate-spin text-white" fill="none" aria-hidden>
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.35" strokeWidth="2" />
      <path
        d="M14 8a6 6 0 0 0-6-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

function ShareGlyph() {
  return (
    <svg viewBox="0 0 20 20" className="size-[18px]" fill="none" aria-hidden>
      <path
        d="M13.5 3.5l3 3-3 3M16.5 6.5h-7a4 4 0 0 0-4 4v4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function DismissGlyph() {
  return (
    <svg viewBox="0 0 20 20" className="size-[18px]" fill="none" aria-hidden>
      <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function SearchGlyph() {
  return (
    <svg viewBox="0 0 16 16" className="size-[14px] text-[#797775]" fill="none" aria-hidden>
      <circle cx="7" cy="7" r="4.25" stroke="currentColor" strokeWidth="1.4" />
      <path d="M10.5 10.5l3 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}
