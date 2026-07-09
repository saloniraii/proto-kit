/**
 * Reads ?ux-version=<semver> from the URL once at module load.
 * Consumers should use data/uxContext instead of importing this directly.
 */
export function getActiveVersion() {
    try {
        return new URLSearchParams(window.location.search).get('ux-version') || null;
    } catch {
        return null;
    }
}
