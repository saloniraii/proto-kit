/**
 * Single-shot in-memory "how did the user arrive here?" hint. Used by the
 * feature page to tailor its breadcrumb: when the user CTAs into a feature
 * from the Salesforce Go landing we skip the "Feature Set Name (JTBD)"
 * middle crumb; when they deep-link, refresh, or hit back we show the
 * full breadcrumb.
 *
 * Module-level state is intentional. In a SPA the module is a live
 * singleton, so setNavSource() → navigate() → takeNavSource() in the next
 * component's connectedCallback works without touching the URL or
 * sessionStorage. takeNavSource() clears the value so a subsequent refresh
 * or back-button visit sees no source and shows the full breadcrumb.
 *
 * Extend the set of source ids as more entry points come online (e.g.
 * 'salesforce-go-search', 'app-launcher-recent'). Prefer stable, dashed
 * ids over free-form strings so consumers can `switch` on them safely.
 */

let _source = null;

/**
 * Record where the current navigation originated. Call this immediately
 * before router.navigate() so the destination sees it on mount.
 *
 * @param {string} source stable source id (e.g. 'salesforce-go-homepage')
 */
export function setNavSource(source) {
    _source = source || null;
}

/**
 * Read and clear the pending nav source in one shot. Returns null when
 * nothing was set (fresh load, back button, refresh, direct URL).
 */
export function takeNavSource() {
    const s = _source;
    _source = null;
    return s;
}

/** Peek without clearing. Rare — most callers should takeNavSource(). */
export function peekNavSource() {
    return _source;
}
