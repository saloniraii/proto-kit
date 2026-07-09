/**
 * Reads ?ux-version=<semver> from the URL once at module load.
 * Consumers should use data/uxContext instead of importing this directly.
 */
export function getActiveVersion() {
    try {
        // Check real query string first, then fall back to params embedded in the hash
        // (hash-router URLs: /path?param=val → appears in window.location.hash, not .search)
        const fromSearch = new URLSearchParams(window.location.search).get('ux-version');
        if (fromSearch) return fromSearch;
        const hashQuery = window.location.hash.includes('?')
            ? window.location.hash.slice(window.location.hash.indexOf('?') + 1)
            : '';
        return new URLSearchParams(hashQuery).get('ux-version') || null;
    } catch {
        return null;
    }
}
