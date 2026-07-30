/**
 * URLs for files that ship under `public/`.
 *
 * A bare relative path like `images/salesforce.svg` only resolves when the
 * document sits at the app root. The dev server uses history routing, so on
 * `/sales/sales-command-center` the browser asks for
 * `/sales/images/salesforce.svg` and the SPA fallback hands back `index.html`
 * instead of the file, which renders as a broken image.
 *
 * Anchoring on Vite's base fixes both environments: dev resolves the base to
 * `/`, and the preview build keeps it relative (`./`) so the app still works
 * from a subdirectory on GitHub Pages, where hash routing leaves the document
 * at the app root.
 */
const BASE = import.meta.env.BASE_URL || './';

export function publicAsset(path) {
    return `${BASE}${String(path).replace(/^\/+/, '')}`;
}
