import type { MutableRefObject } from 'react'
import type { ShellNavId } from './nav'
import { APP_RAIL_ITEMS } from './nav'
import {
  IconActivity,
  IconApps,
  IconCalendar,
  IconCalls,
  IconChat,
  IconCompliance,
  IconSalesforce,
  IconCopilot,
  IconFiles,
  IconMicrosoftCopilot,
  IconMore,
} from './FluentIcons'

type Props = {
  active: ShellNavId
  onSelect: (id: ShellNavId) => void
  /** Apps opens an external link; capture focus target before the rail button takes focus. */
  appsFocusBeforeOpenRef?: MutableRefObject<Element | null>
  /** Runtime unread counts (e.g. Activity, Salesforce). Static `item.badge` is ignored when a count is provided. */
  badgeCountByNav?: Partial<Record<ShellNavId, number>>
  /**
   * Items to hide from the rail entirely (vs simply de-emphasising
   * them).  Used by the Admin Setup demo to mimic an
   * un-installed Salesforce app — the Salesforce icon disappears
   * from the rail until the user finishes the install flow inside
   * the Apps page.  Matching ids are filtered before render so
   * spacing collapses cleanly (no empty slot left behind).
   */
  hiddenItems?: readonly ShellNavId[]
}

function RailIcon({ id, active }: { id: ShellNavId; active: boolean }) {
  switch (id) {
    case 'activity':
      return <IconActivity active={active} />
    case 'chat':
      return <IconChat active={active} />
    case 'teams':
      return <IconMicrosoftCopilot active={active} />
    case 'calendar':
      return <IconCalendar active={active} />
    case 'calls':
      return <IconCalls active={active} />
    case 'files':
      return <IconFiles active={active} />
    case 'salesforce':
      return <IconSalesforce active={active} />
    case 'compliance':
      return <IconCompliance active={active} />
    case 'moreApps':
      return <IconMore active={active} />
    case 'apps':
      return <IconApps active={active} />
    case 'copilot':
      return <IconCopilot active={active} />
  }
}

function formatRailBadgeCount(n: number): string {
  if (n <= 0) return ''
  if (n > 9) return '9+'
  return String(n)
}

export function AppRail({ active, onSelect, appsFocusBeforeOpenRef, badgeCountByNav, hiddenItems }: Props) {
  const hidden = hiddenItems ? new Set(hiddenItems) : null
  const visibleItems = hidden ? APP_RAIL_ITEMS.filter((item) => !hidden.has(item.id)) : APP_RAIL_ITEMS
  return (
    <nav
      className="relative flex w-[68px] shrink-0 flex-col items-stretch border-r border-teams-border bg-teams-chrome pt-1"
      aria-label="App"
      data-name="AppBar"
      data-node-id="2819:78652"
    >
      <div className="pointer-events-none absolute top-12 right-0 bottom-0 w-2 bg-gradient-to-l from-black/[0.06] to-transparent" />
      <div className="flex flex-col items-center gap-0.5 px-0 pb-3">
        {visibleItems.map((item) => {
          const isActive = active === item.id
          const dynamicCount = badgeCountByNav?.[item.id] ?? 0
          const staticBadge = Boolean(item.badge) && dynamicCount === 0
          const badgeLabel = dynamicCount > 0 ? formatRailBadgeCount(dynamicCount) : staticBadge ? '1' : ''
          const showBadge = badgeLabel !== ''
          return (
            <button
              key={item.id}
              type="button"
              aria-label={
                showBadge
                  ? `${item.label || item.id}, ${dynamicCount > 0 ? `${dynamicCount} unread` : 'notification'}`
                  : item.label || (item.id === 'moreApps' ? 'More apps' : undefined)
              }
              onPointerDownCapture={
                item.id === 'apps' && appsFocusBeforeOpenRef
                  ? () => {
                      appsFocusBeforeOpenRef.current = document.activeElement
                    }
                  : undefined
              }
              onClick={() => onSelect(item.id)}
              className={`relative flex h-14 w-[68px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-none px-0 text-center outline-none transition-colors hover:bg-teams-appbar-hover active:bg-teams-appbar-pressed focus-visible:ring-2 focus-visible:ring-teams-brand/40 ${
                /*
                 * Active rail button picks up the same surface as
                 * the hover state (`--color-teams-appbar-hover` →
                 * `#ffffff` light / `#2b2b2b` dark) so the selected
                 * slot reads as a lifted card alongside the
                 * leading purple accent bar, not just an icon
                 * recolor.  Matches the Tableau × Teams reference
                 * (Figma 2819:78652) where the active slot fills
                 * with the chrome background.
                 */
                isActive ? 'bg-teams-appbar-hover' : ''
              }`}
            >
              {isActive ? (
                <span
                  className="absolute top-1 left-[2px] h-12 w-0.5 rounded-full bg-teams-brand"
                  aria-hidden
                />
              ) : null}
              <RailIcon id={item.id} active={isActive} />
              {item.label ? (
                <span
                  className={`max-w-[64px] truncate px-0.5 text-[10px] leading-[12px] ${
                    isActive ? 'font-medium text-teams-brand' : 'font-normal text-teams-icon'
                  }`}
                >
                  {item.label}
                </span>
              ) : (
                <span className="h-3 shrink-0" aria-hidden />
              )}
              {showBadge ? (
                <span className="absolute top-1 right-[6px] flex min-w-[18px] items-center justify-center rounded-full border border-teams-canvas bg-teams-badge px-1 py-0.5 text-[10px] font-bold leading-none text-white">
                  {badgeLabel}
                </span>
              ) : null}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
