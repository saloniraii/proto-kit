import { useSyncExternalStore } from 'react'

import type { RecentActivityItem } from './SalesforceRecordDetailShell'

/* -------------------------------------------------------------------------- */
/* Public types                                                               */
/* -------------------------------------------------------------------------- */

/**
 * Activity-feed item surfaced inside the tabbed
 * `OpportunityActivitySection`.  Extends the shared
 * `RecentActivityItem` (kind + title + detail + timestamp + id)
 * with a `bucket` discriminator so each item routes into the
 * matching tab.
 *
 *  - `'upcomingOverdue'` — open tasks, scheduled events that
 *    haven't fired yet, items the seller still needs to act on.
 *  - `'past'` — closed-loop activity: completed tasks, sent
 *    emails, calls already logged.  The "Log a Task" modal lands
 *    items here by default (Status defaults to `'Completed'`).
 */
export type OpportunityActivityItem = RecentActivityItem & {
  bucket: 'upcomingOverdue' | 'past'
}

/* -------------------------------------------------------------------------- */
/* Module-level store                                                          */
/* -------------------------------------------------------------------------- */

/*
 * Tasks live in a process-local Map keyed by Opportunity id so
 * surfaces that re-mount the panel (e.g. the See more modal,
 * which re-renders `SalesforceOpportunityDetailPanel` inside a
 * portal) keep reading the same list a sibling card already
 * has.  The store is intentionally NOT persisted — refreshing
 * the page resets every Opportunity to its seeded baseline,
 * matching the prototype's "no real backend" contract.
 *
 * The seed is captured the first time an Opportunity is read
 * via `useOpportunityActivity(id, seed)` so callers can keep
 * their seed payload alongside the Opportunity fixture and
 * trust the store to deduplicate on `id`.
 */
const activityByOppId = new Map<string, OpportunityActivityItem[]>()
const listeners = new Set<() => void>()

function emit(): void {
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/**
 * Append a freshly-logged task to the head of the Opportunity's
 * activity feed.  The "Log a Task" modal's Save handler routes
 * here; the new item shows up on every subscribed surface (panel
 * + See more modal + unfurl card) on the next render.
 */
export function addOpportunityTask(
  opportunityId: string,
  task: OpportunityActivityItem,
): void {
  const prev = activityByOppId.get(opportunityId) ?? []
  activityByOppId.set(opportunityId, [task, ...prev])
  emit()
}

/**
 * React hook that returns the live activity list for the given
 * Opportunity.  Seeds the store on first read so callers can
 * keep the canonical fixture next to their Opportunity payload
 * without an explicit "register" call.
 *
 * Implemented with {@link useSyncExternalStore} so every
 * subscriber re-renders in the same tear-free batch when
 * {@link addOpportunityTask} fires.  The snapshot is the raw
 * array reference from the Map — `addOpportunityTask` rewrites
 * the slot with a fresh array on every mutation so `Object.is`
 * comparisons in `useSyncExternalStore` detect the change.
 */
export function useOpportunityActivity(
  opportunityId: string,
  seed: OpportunityActivityItem[],
): OpportunityActivityItem[] {
  /*
   * Seed-on-first-read.  Synchronous so the very first
   * `getSnapshot` already returns the seeded list — without
   * this, React would observe `undefined` on mount and fall
   * back to an empty list for one frame.  Safe to call on
   * every render because the Map's `has` guard makes
   * subsequent calls no-ops once the entry exists.
   */
  if (!activityByOppId.has(opportunityId)) {
    activityByOppId.set(opportunityId, seed)
  }
  return useSyncExternalStore(
    subscribe,
    () => activityByOppId.get(opportunityId) ?? seed,
    () => activityByOppId.get(opportunityId) ?? seed,
  )
}
