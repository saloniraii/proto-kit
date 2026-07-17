/**
 * Pure page-name state for the Builder canvas.
 *
 * Extracted from the component so the persistence + fallback rules are unit
 * testable in the node-only vitest harness. The Builder LWC imports these
 * helpers rather than inlining localStorage access.
 */

export const STORAGE_KEY_PAGE_NAME = 'builder-page-name';
export const DEFAULT_PAGE_NAME = 'Untitled Page';

/** Trim a raw name; fall back to the default for empty/blank/nullish input. */
export function resolvePageName(raw) {
    const trimmed = typeof raw === 'string' ? raw.trim() : '';
    return trimmed.length > 0 ? trimmed : DEFAULT_PAGE_NAME;
}

/** Read the persisted page name, resolved through the default. Never throws. */
export function loadPageName() {
    try {
        return resolvePageName(localStorage.getItem(STORAGE_KEY_PAGE_NAME));
    } catch {
        return DEFAULT_PAGE_NAME;
    }
}

/**
 * Persist a page name (normalized through the default). Returns the resolved
 * value that was stored. Never throws if storage is unavailable.
 */
export function savePageName(raw) {
    const resolved = resolvePageName(raw);
    try {
        localStorage.setItem(STORAGE_KEY_PAGE_NAME, resolved);
    } catch {
        /* storage unavailable; non-fatal */
    }
    return resolved;
}
