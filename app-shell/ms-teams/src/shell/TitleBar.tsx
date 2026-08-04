import type { MouseEventHandler, ReactNode, Ref } from 'react'
import { Button, Tooltip } from '@fluentui/react-components'
import {
  ChevronLeft20Regular,
  ChevronRight20Regular,
  MoreHorizontal20Regular,
} from '@fluentui/react-icons'
import { TitleBarSearch } from './TitleBarSearch'
import teamsLogoUrl from '../assets/teams-logo.png'

/** Figma avatar export; initials show if the URL fails. */
const AVATAR_URL =
  'https://www.figma.com/api/mcp/asset/2f04628e-c4a5-4736-828f-fa1317e67cf0' as const

/**
 * Microsoft Teams app mark — pixel-perfect PNG asset shipped by the
 * design team. Replaces the earlier 7-slice Figma decomposition that
 * pulled images from the Figma asset CDN (those URLs expire after
 * ~7 days).
 */
function TeamsLogo24({ className }: { className?: string }) {
  return (
    <div
      className={`relative size-6 shrink-0 overflow-hidden ${className ?? ''}`}
      data-name="Teams"
      data-node-id="2819:78642"
      aria-hidden
    >
      <img
        src={teamsLogoUrl}
        alt=""
        aria-hidden
        draggable={false}
        className="pointer-events-none block size-full select-none object-contain"
      />
    </div>
  )
}

// Phase 1 — title-bar navigation glyphs use the canonical Fluent UI
// v9 chevron + more-horizontal icons imported above, so the Teams
// app-bar matches the rest of the prototype's icon vocabulary.
const IconChevronLeft = ChevronLeft20Regular
const IconChevronRight = ChevronRight20Regular
const IconMoreHorizontal = MoreHorizontal20Regular

function PresenceAvailable() {
  return (
    <span
      className="absolute bottom-0 right-0 box-border size-2.5 rounded-md border-2 border-white bg-[#6bb700] shadow-[0_0_0_0.5px_rgb(0_0_0/0.06)]"
      aria-hidden
    />
  )
}

function TitleIconButton({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <Button
      appearance="subtle"
      icon={children as React.ReactElement}
      aria-label={label}
    />
  )
}

export type TitleBarProps = {
  /**
   * Optional node rendered inside the right-hand chrome zone, just
   * before the canonical "More options" button + Account avatar.
   * Lets a host inject an extra chrome affordance in the upper-right
   * corner without colliding with the existing chrome icons.
   */
  rightSlot?: ReactNode
  /**
   * Two-letter initials rendered as the account-avatar fallback /
   * primary content.  Defaults to `'GJ'` (Geeta Joshi, the
   * canonical seller persona).  Demo Links flows can swap this to
   * `'ES'` (Erik Smith, the admin persona) during the Admin Setup
   * • In Teams flow so the chrome reads as the right user
   * throughout that journey.
   */
  userInitials?: string
  /**
   * Optional image URL layered over the initials.  Defaults to
   * the Figma asset for Geeta.  When omitted (e.g. for personas
   * we don't have a photo for like Erik Smith), the avatar
   * renders the initials only.
   */
  userAvatarUrl?: string | null
  /**
   * Display name surfaced as the avatar button's accessible
   * label AND the Fluent UI tooltip content rendered on
   * hover / focus of the avatar.  Defaults to `'Account'`.
   */
  userDisplayName?: string
  /**
   * Ref forwarded to the title bar's right-side cluster
   * (`Parent / .Base3` — the rightSlot + More options + Avatar
   * column).  Exposed so the host can geometry-check whether
   * an incoming `mouseenter` originated inside the cluster
   * (used by {@link TeamsChrome}'s garage-door hover wiring
   * to skip opening the door when the cursor lands directly
   * on the avatar / More options buttons).
   */
  rightClusterRef?: Ref<HTMLDivElement>
  /**
   * Fires when the cursor enters the right-side cluster.
   * {@link TeamsChrome} uses this to dismiss the garage-door
   * panel so the avatar's own hover affordances (Fluent
   * Tooltip with the seller's display name) stay readable
   * without the demo affordance sliding over the top.
   */
  onRightClusterMouseEnter?: MouseEventHandler<HTMLDivElement>
  /**
   * Companion to {@link onRightClusterMouseEnter}.  Fires when
   * the cursor leaves the right-side cluster — the host uses
   * `event.relatedTarget` to decide whether to re-open the
   * garage door (cursor moved back into the rest of the title
   * bar) or let the wrapper's own mouseleave handle the close
   * (cursor exited the title bar entirely).
   */
  onRightClusterMouseLeave?: MouseEventHandler<HTMLDivElement>
}

export function TitleBar({
  rightSlot,
  userInitials = 'GJ',
  userAvatarUrl = AVATAR_URL,
  userDisplayName = 'Account',
  rightClusterRef,
  onRightClusterMouseEnter,
  onRightClusterMouseLeave,
}: TitleBarProps = {}) {
  return (
    <header
      className="relative z-30 grid h-12 w-full shrink-0 grid-cols-[1fr_minmax(0,auto)_1fr] items-center gap-2 overflow-visible border-b border-black/[0.05] bg-teams-chrome px-2"
      data-name="TitleBar"
    >
      <div className="flex min-w-0 items-center gap-3 pl-3" data-name="Parent / .Base1">
        <TeamsLogo24 />
      </div>

      <div
        className="flex min-w-0 max-w-[min(540px,calc(100vw-22rem))] shrink items-center gap-4 overflow-visible"
        data-name="Parent / .Base2"
      >
        <div className="flex shrink-0 items-center gap-1" data-name="Buttons-stack">
          <TitleIconButton label="Back">
            <IconChevronLeft className="size-5" />
          </TitleIconButton>
          <TitleIconButton label="Forward">
            <IconChevronRight className="size-5" />
          </TitleIconButton>
        </div>
        <TitleBarSearch />
      </div>

      <div
        ref={rightClusterRef}
        onMouseEnter={onRightClusterMouseEnter}
        onMouseLeave={onRightClusterMouseLeave}
        className="flex min-w-0 items-center justify-end gap-2 pr-1"
        data-name="Parent / .Base3"
      >
        {rightSlot}
        <TitleIconButton label="More options">
          <IconMoreHorizontal className="size-5" />
        </TitleIconButton>
        {/*
          Avatar tooltip — Fluent's <Tooltip> with `relationship='label'`
          surfaces `userDisplayName` on hover / focus AND wires the
          tooltip text up as the button's accessible name (so we can
          drop the now-redundant `aria-label` on the inner button).
          The host's garage-door wrapper has the avatar zone carved
          out of its hover trigger (see `onRightClusterMouseEnter` /
          `onRightClusterMouseLeave` plumbing in `TeamsChrome.tsx`),
          so this tooltip can render unobscured by the demo
          affordance sliding down.
        */}
        <Tooltip content={userDisplayName} relationship="label" withArrow>
          <button
            type="button"
            className="relative size-7 shrink-0 overflow-hidden rounded-full ring-1 ring-black/[0.08]"
          >
            <span className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#7B83EB] to-[#464EB8] text-[10px] font-semibold text-white">
              {userInitials}
            </span>
            {userAvatarUrl ? (
              <img
                alt=""
                className="relative z-[1] size-full object-cover"
                src={userAvatarUrl}
                width={28}
                height={28}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.visibility = 'hidden'
                }}
              />
            ) : null}
            <PresenceAvailable />
          </button>
        </Tooltip>
      </div>
    </header>
  )
}
