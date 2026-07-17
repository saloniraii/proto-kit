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

// ─── Feature-set builder (URL-agnostic pure function) ───────────────────────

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

function _pickActiveRelease(versionStr) {
    if (!versionStr) return null;
    const active = parseSemver(versionStr);
    if (!active) return null;
    let best = null;
    for (const release of RELEASES) {
        const rv = parseSemver(release.version);
        if (rv && semverLte(rv, active)) best = release;
    }
    return best;
}

function _pickHiddenVersions(versionStr) {
    if (!versionStr) return [];
    const active = parseSemver(versionStr);
    if (!active) return [];
    return RELEASES
        .filter((r) => {
            const rv = parseSemver(r.version);
            return rv && !semverLte(rv, active);
        })
        .map((r) => r.version);
}

function _pickHighlightReleases(highlightParam) {
    if (!highlightParam) return [];
    if (highlightParam === 'all') return RELEASES.filter((r) => r.color);
    return RELEASES.filter((r) => r.version === highlightParam && r.color);
}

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

// ─── Live snapshot (recomputes from the URL every call) ──────────────────────

/**
 * Read the current URL and return a fresh version context. Unlike the
 * module-level exports below (which snapshot at first import), this
 * recomputes on every call so URL changes made after page load
 * (address-bar edits, hashchange nav) resolve correctly. Consumers
 * that run on `hashchange` / `popstate` should call this and re-apply
 * their side effects instead of reading the cached exports.
 */
export function computeVersionContext() {
    const version = getActiveVersion();
    const features = buildFeatureSet(version);
    const highlightParam = getHighlightParam();
    const highlight = _pickHighlightReleases(highlightParam);
    return {
        activeVersion: version,
        activeRelease: _pickActiveRelease(version),
        hiddenVersions: _pickHiddenVersions(version),
        highlightReleases: highlight,
        isHighlightMode: highlight.length > 0,
        hasFeature: (key) => features.has(key)
    };
}

// ─── Module-load-time snapshot (backwards-compat exports) ────────────────────
//
// The following constants capture the URL state at first module import.
// They remain for existing consumers that read them at module load
// (e.g. a component whose behaviour is fixed at boot). Consumers that
// need to react to URL changes at runtime should call
// `computeVersionContext()` instead.

const _version = getActiveVersion();
const _features = buildFeatureSet(_version);
const _highlightParam = getHighlightParam();

/** The raw version string from ?ux-version at initial page load, or null. */
export const activeVersion = _version;

/** The latest release entry whose version <= activeVersion at initial load. */
export const activeRelease = _pickActiveRelease(_version);

/**
 * Returns true if the given feature key was active at initial page load.
 * For a URL-change-aware check use `computeVersionContext().hasFeature(key)`.
 */
export function hasFeature(key) {
    return _features.has(key);
}

/**
 * Releases to visually highlight at initial page load.
 * - ?ux-highlight=all         → every release in RELEASES
 * - ?ux-highlight=266.7.0     → only that specific release
 * - not set                   → empty array (no highlighting)
 */
export const highlightReleases = _pickHighlightReleases(_highlightParam);

/** True when any highlight is active at initial page load. */
export const isHighlightMode = highlightReleases.length > 0;

/**
 * Versions from RELEASES that are strictly above activeVersion at initial
 * page load. The app shell injects CSS to hide [data-ux-version="X"] for
 * each of these; consumers reacting to URL changes should use
 * `computeVersionContext().hiddenVersions` instead.
 */
export const hiddenVersions = _pickHiddenVersions(_version);
