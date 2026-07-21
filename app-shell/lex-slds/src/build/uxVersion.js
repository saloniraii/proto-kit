/**
 * Reads ?ux-version=<semver> from the URL.
 * Consumers should use data/uxContext instead of importing this directly.
 *
 * When neither ?ux-version nor a hash-embedded ux-version is present, the
 * function returns DEFAULT_VERSION so the app renders the latest release
 * layout by default. Pass an explicit ?ux-version=<older> to opt into an
 * earlier release for A/B comparison.
 */

// Bump this when a new release entry is added to build/uxReleases.js and
// the app should default to that release for visitors who don't set
// ?ux-version explicitly. Keep it in sync with the last entry in RELEASES.
export const DEFAULT_VERSION = '266.9.0';

export function getActiveVersion() {
    try {
        // Check real query string first, then fall back to params embedded in the hash
        // (hash-router URLs: /path?param=val → appears in window.location.hash, not .search)
        const fromSearch = new URLSearchParams(window.location.search).get('ux-version');
        if (fromSearch) return fromSearch;
        const hashQuery = window.location.hash.includes('?')
            ? window.location.hash.slice(window.location.hash.indexOf('?') + 1)
            : '';
        return new URLSearchParams(hashQuery).get('ux-version') || DEFAULT_VERSION;
    } catch {
        return DEFAULT_VERSION;
    }
}
