/**
 * UX versioning context — the single API all components use.
 *
 * USAGE
 * ─────
 * import { hasFeature, activeVersion, activeRelease } from 'data/uxContext';
 *
 * // Gate a feature in JS:
 * if (hasFeature('scc.overview.campaign-performance')) { ... }
 *
 * // Gate in a getter (for use in HTML templates):
 * get showCampaignPerformance() {
 *     return hasFeature('scc.overview.campaign-performance');
 * }
 *
 * RULES
 * ─────
 * - Components always call hasFeature('key'), never check version numbers.
 * - Feature keys live in src/build/uxReleases.js — add keys there for new work.
 * - Semver inheritance is automatic: activating 266.7.0 also activates all
 *   features from every earlier release on the same surface.
 * - Without ?ux-version in the URL, all features are inactive (baseline UI).
 */

import { getActiveVersion } from '../../../build/uxVersion';
import { RELEASES } from '../../../build/uxReleases';

function parseSemver(v) {
    if (!v) return null;
    const parts = String(v).split('.').map(Number);
    if (parts.some(isNaN)) return null;
    return parts;
}

function semverLte(a, b) {
    // returns true if semver array a <= semver array b
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
        const av = a[i] ?? 0;
        const bv = b[i] ?? 0;
        if (av < bv) return true;
        if (av > bv) return false;
    }
    return true;
}

function buildFeatureSet(versionStr) {
    const active = parseSemver(versionStr);
    if (!active) return new Set();

    const features = new Set();
    for (const release of RELEASES) {
        const rv = parseSemver(release.version);
        if (!rv) continue;
        if (semverLte(rv, active)) {
            for (const f of release.features) {
                features.add(f);
            }
        }
    }
    return features;
}

const _version = getActiveVersion();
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
        if (rv && semverLte(rv, active)) {
            best = release;
        }
    }
    return best;
})();

/**
 * Returns true if the given feature key is included in the active version
 * (or any earlier release). Always returns false when no ?ux-version is set.
 */
export function hasFeature(key) {
    return _features.has(key);
}
