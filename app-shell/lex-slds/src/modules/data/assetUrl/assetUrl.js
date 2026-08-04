/**
 * assetUrl — resolve a public/ asset path against Vite's BASE_URL so it works in
 * BOTH runtime modes:
 *   - dev (history routing, base "/")   → "/images/…"  (correct at any route depth,
 *     e.g. /starter/coworker — a bare "images/…" would resolve to /starter/images/… → 404)
 *   - preview / static sub-path (base "./") → "./images/…" (correct when the app is
 *     served from a deep sub-path — a hard "/images/…" resolves to the domain root → 404)
 *
 * This is the one form correct everywhere; neither hard-absolute nor bare-relative is.
 * (A prior fix made these paths bare-relative — that fixes sub-path hosting but
 * regresses dev at deep routes. BASE_URL fixes both.) Use for any image/asset
 * referenced from LWC: templates bind a getter that calls this; data modules call
 * it directly. Pass a path WITHOUT a leading slash.
 *
 * @param {string} path  e.g. "images/salesforce.svg"
 * @returns {string} the BASE_URL-prefixed path
 */
export function assetUrl(path) {
    const clean = String(path || '').replace(/^\/+/, '');
    // import.meta.env.BASE_URL is injected by Vite ("/" in dev, "./" in preview).
    const base = (import.meta && import.meta.env && import.meta.env.BASE_URL) || '/';
    return `${base}${clean}`;
}
