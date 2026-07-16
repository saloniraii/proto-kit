/**
 * Tiny external store for App.tsx routing state.
 *
 * The main App page keeps a handful of pieces of state (activeTab,
 * activePage, isSplitViewOpen, whether the detail panel is showing) as
 * plain useState — invisible to the URL. Proto-kit's comment surface
 * needs to snapshot + restore that state so navigate-to-pin lands on the
 * exact view where a pin was dropped, not just the same route.
 *
 * The pattern:
 *   • Non-React code (the adapter) reads via `getSnapshot()` and writes
 *     via `set()`.
 *   • React components call `useAppStore()`, which subscribes with
 *     `useSyncExternalStore` — a single source of truth, no context boilerplate.
 *
 * Kept intentionally trivial: no reducers, no action types, no middleware.
 * If it grows a fifth field we should reconsider, but four flat scalars
 * do not need Zustand.
 */
import { useSyncExternalStore } from 'react';

export type AppState = {
  activeTab: string;
  activePage: string;
  isSplitViewOpen: boolean;
  detailLeadOpen: boolean;   // Only "Carmen" today, so a bool is enough.
};

const INITIAL: AppState = {
  activeTab: 'home',
  activePage: 'general',
  isSplitViewOpen: false,
  detailLeadOpen: false,
};

let state: AppState = { ...INITIAL };
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

export const appStore = {
  getSnapshot(): AppState {
    return state;
  },
  set(patch: Partial<AppState>) {
    // Skip no-op writes so useSyncExternalStore doesn't re-render for
    // identical snapshots.
    let changed = false;
    for (const k in patch) {
      const key = k as keyof AppState;
      if (patch[key] !== undefined && state[key] !== patch[key]) {
        changed = true;
        break;
      }
    }
    if (!changed) return;
    state = { ...state, ...patch };
    emit();
  },
  reset() {
    state = { ...INITIAL };
    emit();
  },
  subscribe(cb: () => void) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  },
};

export function useAppStore(): AppState {
  return useSyncExternalStore(appStore.subscribe, appStore.getSnapshot, appStore.getSnapshot);
}
