import { useMemo, useState } from 'react'

import {
  CollapsibleSection,
  RecentActivityIcon,
} from './SalesforceRecordDetailShell'
import type { OpportunityActivityItem } from './opportunityActivityStore'

type Tab = 'upcomingOverdue' | 'past'

const TAB_LABELS: Record<Tab, string> = {
  upcomingOverdue: 'Upcoming + Overdue',
  past: 'Past',
}

const TAB_ORDER: Tab[] = ['upcomingOverdue', 'past']

/**
 * Tabbed Opportunity activity feed — surfaces between Record
 * details and Related lists, replacing the Opportunity panel's
 * old single-list `RecentActivitySection`.  Two tabs:
 *
 *   - "Upcoming + Overdue" — open tasks + scheduled events the
 *     seller still needs to act on.
 *   - "Past" — closed-loop activity (completed tasks, sent
 *     emails, calls already logged).  Items the "Log a Task"
 *     modal saves with Status === 'Completed' land here.
 *
 * Active tab is internal state — defaults to "Upcoming + Overdue"
 * because that's the actionable list the seller usually wants
 * to see first.  Each tab carries its own "See all (N)
 * activities" / "See less" toggle, scoped to that tab's item
 * count (so flipping tabs doesn't carry over the other tab's
 * expansion state).
 *
 * Mounted inside the shared {@link CollapsibleSection} so the
 * whole section participates in the panel-wide Collapse all /
 * Expand all toggle alongside Record details / Recent activity /
 * Opportunity team / Related lists.
 */
export function OpportunityActivitySection({
  items,
  compactCount = 3,
}: {
  items: OpportunityActivityItem[]
  /** How many rows to show per tab in the collapsed view. Defaults to 3. */
  compactCount?: number
}) {
  const [activeTab, setActiveTab] = useState<Tab>('upcomingOverdue')
  const [expanded, setExpanded] = useState<Record<Tab, boolean>>({
    upcomingOverdue: false,
    past: false,
  })

  /* Pre-bucket once per render so the tab swap is a cheap
     lookup rather than a fresh filter. */
  const bucketed = useMemo(() => {
    const upcoming: OpportunityActivityItem[] = []
    const past: OpportunityActivityItem[] = []
    for (const item of items) {
      if (item.bucket === 'upcomingOverdue') upcoming.push(item)
      else past.push(item)
    }
    return { upcomingOverdue: upcoming, past }
  }, [items])

  const activeItems = bucketed[activeTab]
  const isExpanded = expanded[activeTab]
  const showToggle = activeItems.length > compactCount
  const visibleItems = showToggle && !isExpanded ? activeItems.slice(0, compactCount) : activeItems

  return (
    <CollapsibleSection title="Activity">
      <article className="overflow-hidden rounded-md border border-[#c8cadf] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.06)]">
        {/* Tab strip lives at the top of the card so the tabs
            read as part of the activity article rather than as a
            floating eyebrow above it.  Salesforce-style underline
            tabs: active gets the brand-purple underline +
            semibold weight; inactive uses the secondary text
            colour. */}
        <div
          role="tablist"
          aria-label="Activity"
          className="flex items-center gap-4 border-b border-teams-border-subtle px-4"
        >
          {TAB_ORDER.map((tab) => {
            const isActive = tab === activeTab
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab)}
                className={`-mb-px flex h-9 items-center border-b-2 px-1 text-[13px] leading-4 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teams-brand ${
                  isActive
                    ? 'border-teams-brand font-semibold text-teams-brand'
                    : 'border-transparent font-medium text-teams-text-secondary hover:text-teams-text-primary'
                }`}
              >
                {TAB_LABELS[tab]}
              </button>
            )
          })}
        </div>
        {activeItems.length === 0 ? (
          <p className="px-4 py-6 text-center text-[13px] leading-5 text-teams-text-secondary">
            No activities yet
          </p>
        ) : (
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
        )}
        {showToggle ? (
          <>
            <div className="border-t border-teams-border-subtle" />
            <button
              type="button"
              onClick={() =>
                setExpanded((prev) => ({ ...prev, [activeTab]: !prev[activeTab] }))
              }
              className="w-full px-4 py-2.5 text-center text-[13px] font-medium leading-5 text-teams-brand transition-colors hover:bg-teams-brand-tint/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-1px] focus-visible:outline-teams-brand"
              aria-expanded={isExpanded}
            >
              {isExpanded ? 'See less' : `See all (${activeItems.length}) activities`}
            </button>
          </>
        ) : null}
      </article>
    </CollapsibleSection>
  )
}
