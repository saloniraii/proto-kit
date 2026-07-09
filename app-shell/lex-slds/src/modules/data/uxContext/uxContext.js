/**
 * UX versioning context — the single API all components use.
 *
 * URL PARAMS
 * ──────────
 * ?ux-version=266.7.0          Activate features up to and including this release.
 * ?ux-highlight=266.7.0        Highlight only elements tagged data-ux-version="266.7.0".
 * ?ux-highlight=all            Highlight every tagged element, each release in its own color.
 *
 * USAGE IN COMPONENTS
 * ───────────────────
 * import { hasFeature } from 'data/uxContext';
 *
 * get showCampaignPerformance() {
 *     return hasFeature('scc.overview.campaign-performance');
 * }
 *
 * TAGGING ELEMENTS FOR HIGHLIGHT
 * ───────────────────────────────
 * Add data-ux-version="266.7.0" to any HTML element introduced in that release.
 * No JS logic needed — the app shell injects CSS rules that do the visual work.
 *
 * ADDING A NEW RELEASE
 * ────────────────────
 * Only edit src/build/uxReleases.js. Zero component changes needed unless
 * you are introducing a brand-new feature key.
 */

import { getActiveVersion } from '../../../build/uxVersion';
import { RELEASES } from '../../../build/uxReleases';

// ─── Semver helpers ───────────────────────────────────────────────────────────

function parseSemver(v) {
    if (!v) return null;
    const parts = String(v).split('.').map(Number);
    if (parts.some(isNaN)) return null;
    return parts;
}

function semverLte(a, b) {
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
        const av = a[i] ?? 0;
        const bv = b[i] ?? 0;
        if (av < bv) return true;
        if (av > bv) return false;
    }
    return true;
}

// ─── Active version / feature set ────────────────────────────────────────────

const _version = getActiveVersion();

function buildFeatureSet(versionStr) {
    const active = parseSemver(versionStr);
    if (!active) return new Set();
    const features = new Set();
    for (const release of RELEASES) {
        const rv = parseSemver(release.version);
        if (rv && semverLte(rv, active)) {
            for (const f of release.features) features.add(f);
        }
    }
    return features;
}

const _features = buildFeatureSet(_version);

/** The raw version string from ?ux-version, or null if not set. */
export const activeVersion = _version;

/** The latest release entry whose version <= activeVersion, or null. */
export const activeRelease = (() => {
    if (!_version) return null;
    const active = parseSemver(_version);
    let best = null;
    for (const release of RELEASES) {
        const rv = parseSemver(release.version);
        if (rv && semverLte(rv, active)) best = release;
    }
    return best;
})();

/**
 * Returns true if the given feature key is active in the current version.
 * Always false when no ?ux-version is set.
 */
export function hasFeature(key) {
    return _features.has(key);
}

// ─── Highlight mode ───────────────────────────────────────────────────────────

function getHashQuery() {
    const hash = window.location.hash;
    return hash.includes('?') ? hash.slice(hash.indexOf('?') + 1) : '';
}

function getHighlightParam() {
    try {
        const fromSearch = new URLSearchParams(window.location.search).get('ux-highlight');
        if (fromSearch) return fromSearch;
        return new URLSearchParams(getHashQuery()).get('ux-highlight') || null;
    } catch {
        return null;
    }
}

const _highlightParam = getHighlightParam();

/**
 * The releases to visually highlight, each with { version, label, color }.
 * - ?ux-highlight=all         → every release in RELEASES
 * - ?ux-highlight=266.7.0     → only that specific release
 * - not set                   → empty array (no highlighting)
 */
export const highlightReleases = (() => {
    if (!_highlightParam) return [];
    if (_highlightParam === 'all') return RELEASES.filter((r) => r.color);
    return RELEASES.filter((r) => r.version === _highlightParam && r.color);
})();

/** True when any highlight is active — used by the app shell to inject styles. */
export const isHighlightMode = highlightReleases.length > 0;

/**
 * Versions from RELEASES that are strictly above activeVersion.
 * The app shell injects CSS to hide [data-ux-version="X"] for each of these,
 * so elements tagged with a future release are invisible when running an older version.
 */
export const hiddenVersions = (() => {
    // No ?ux-version param → show everything, including all data-ux-version elements.
    if (!_version) return [];
    const active = parseSemver(_version);
    if (!active) return [];
    return RELEASES
        .filter((r) => {
            const rv = parseSemver(r.version);
            return rv && !semverLte(rv, active);
        })
        .map((r) => r.version);
})();
