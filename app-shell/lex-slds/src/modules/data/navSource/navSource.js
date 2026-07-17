/**
 * "How did the user arrive here?" hint, persisted in sessionStorage.
 *
 * Used by the feature page to tailor its breadcrumb: when the user CTAs
 * into a feature from the Salesforce Go landing (or the Section detail
 * page) we skip the middle "Feature Set Name (JTBD)" crumb; on deep
 * links and cold visits we show the full breadcrumb.
 *
 * Why sessionStorage (v2, was module-memory v1)
 * ----------------------------------------------
 * v1 kept the hint in a module-level variable and cleared it on read,
 * which meant a page refresh silently changed the breadcrumb (compact →
 * full) and looked like a bug. v2 persists to sessionStorage so refresh
 * / back-button on the same tab restores the same crumb; a brand-new
 * tab or a different entry point still starts clean (sessionStorage is
 * per-tab).
 *
 * Stale-target guard
 * ------------------
 * Each hint carries the featureId it was set for. takeNavSource()
 * ignores (and clears) the record when the caller is looking at a
 * different feature — so a stored hint for feature X can never
 * accidentally shorten the breadcrumb on feature Y if the user
 * deep-links there mid-session.
 *
 * Fallback
 * --------
 * When sessionStorage is unavailable (SSR, privacy mode, disabled
 * storage) the module falls back to an in-memory record so the
 * click-through path still works within a single navigation, matching
 * the v1 behavior for that narrow case.
 *
 * Extend the set of source ids as more entry points come online (e.g.
 * 'salesforce-go-search', 'app-launcher-recent'). Prefer stable,
 * dashed ids over free-form strings so consumers can `switch` on them
 * safely.
 */

const STORAGE_KEY = 'sfg.navSource.v1';

// In-memory shadow of the persisted record. Serves as the fallback when
// sessionStorage is unavailable and as a fast-path read otherwise.
let _fallback = null;

function _canUseStorage() {
    try {
        return typeof sessionStorage !== 'undefined' && sessionStorage !== null;
    } catch (_) {
        return false;
    }
}

function _read() {
    if (_canUseStorage()) {
        try {
            const raw = sessionStorage.getItem(STORAGE_KEY);
            if (!raw) return _fallback;
            return JSON.parse(raw);
        } catch (_) {
            return _fallback;
        }
    }
    return _fallback;
}

function _write(record) {
    _fallback = record;
    if (_canUseStorage()) {
        try {
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify(record));
        } catch (_) {
            // Non-fatal: in-memory shadow still holds the record for this
            // navigation. Refresh persistence just won't kick in.
        }
    }
}

function _clear() {
    _fallback = null;
    if (_canUseStorage()) {
        try {
            sessionStorage.removeItem(STORAGE_KEY);
        } catch (_) {
            // ignore
        }
    }
}

/**
 * Record where the current navigation originated. Call this immediately
 * before router.navigate() so the destination sees it on mount.
 *
 * @param {string} source            stable source id (e.g. 'salesforce-go-homepage')
 * @param {string} [targetFeatureId] the feature id the user is being
 *                                    routed to. Optional but strongly
 *                                    recommended — enables the stale-
 *                                    target guard in takeNavSource().
 * @param {{label:string, href:string}} [extra] optional context the
 *                                    destination page can use to render
 *                                    a custom middle breadcrumb crumb.
 *                                    Currently used by the Feature Set
 *                                    page to inject its own title +
 *                                    href into the feature-page
 *                                    breadcrumb ("Salesforce Go >
 *                                    {set title} > {feature title}").
 *                                    Ignored by pages that don't need
 *                                    it — the base source hint alone
 *                                    still drives collapse logic.
 */
export function setNavSource(source, targetFeatureId, extra) {
    if (!source) {
        _clear();
        return;
    }
    _write({
        source,
        featureId: targetFeatureId || null,
        extra: extra && extra.label ? { label: extra.label, href: extra.href || '' } : null,
    });
}

/**
 * Read the stored nav source, honoring the stale-target guard.
 *
 * Unlike v1, this does NOT clear the record on read — persistence
 * across refresh / back-button is the whole point of the storage
 * upgrade. The record is cleared later by either an explicit
 * clearNavSource(), a fresh setNavSource() overwrite, a stale-target
 * miss, or the tab closing (sessionStorage lifetime).
 *
 * @param {string} [currentFeatureId] the featureId the caller is
 *                                     rendering. When provided AND the
 *                                     stored record has a featureId
 *                                     AND they don't match, the record
 *                                     is treated as expired: it is
 *                                     cleared and null is returned.
 *                                     Omitting this bypasses the guard
 *                                     (v1 behavior, still supported).
 * @returns {string|null}
 */
export function takeNavSource(currentFeatureId) {
    const rec = _read();
    if (!rec || !rec.source) return null;
    if (
        rec.featureId &&
        currentFeatureId &&
        rec.featureId !== currentFeatureId
    ) {
        _clear();
        return null;
    }
    return rec.source;
}

/**
 * Read the extra `{ label, href }` context stored alongside the nav
 * source, honoring the same stale-target guard as takeNavSource().
 * Returns null when no extra context was set or the record is stale.
 * Non-destructive — the record is cleared through the same channels
 * as takeNavSource(): tab close, overwrite, or stale-target miss.
 *
 * @param {string} [currentFeatureId] same semantics as takeNavSource.
 * @returns {{label:string, href:string}|null}
 */
export function takeNavSourceExtra(currentFeatureId) {
    const rec = _read();
    if (!rec || !rec.source) return null;
    if (
        rec.featureId &&
        currentFeatureId &&
        rec.featureId !== currentFeatureId
    ) {
        _clear();
        return null;
    }
    return rec.extra || null;
}

/** Peek at the stored source without touching the record. Rare. */
export function peekNavSource() {
    const rec = _read();
    return rec ? rec.source || null : null;
}

/** Explicit clear. Call when navigating out of a flow where the hint
 *  should not survive (e.g. exiting Salesforce Go entirely). */
export function clearNavSource() {
    _clear();
}
