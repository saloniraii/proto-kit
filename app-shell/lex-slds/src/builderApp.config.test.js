import { describe, it, expect } from 'vitest';
import {
    apps,
    getAppById,
    getAppForPath,
    stripAppPrefix,
    withAppPrefix,
} from './apps.config.js';
import { routes } from './routes.config.js';

/**
 * Mirror of router.js matchRoute()'s core resolution: strip the owning app's
 * prefix, then find the first route whose (param-normalized) path matches the
 * stripped sub-path. Kept in the test because matchRoute is module-private and
 * router.js touches window/history (not loadable in the node harness).
 */
function resolveComponent(fullPath) {
    const app = getAppForPath(fullPath);
    if (!app) return null;
    const subPath = stripAppPrefix(fullPath, app);
    for (const route of routes) {
        const pattern = route.path.replace(/:([^/]+)/g, '([^/]+)');
        if (new RegExp(`^${pattern}$`).test(subPath)) {
            return { component: route.component, app: app.id };
        }
    }
    return null;
}

/**
 * T1 — Builder app config wiring (pure-JS, TDD).
 *
 * The upstream Builder (85fa9cc) squatted logical path "/" with a static
 * app:'builder' route field, which forced an edit to router.js. lex-slds
 * instead registers the Builder as a normal prefixed app ("/builder"), so the
 * existing longest-prefix matcher in getAppForPath resolves it with ZERO
 * router.js changes. These tests encode that architectural decision.
 */
describe('builder app registration', () => {
    it('registers a builder app with a builder shell', () => {
        const builder = getAppById('builder');
        expect(builder).not.toBeNull();
        expect(builder.shell).toBe('builder');
    });

    it('scopes the builder app under the /builder path prefix', () => {
        const builder = getAppById('builder');
        expect(builder.pathPrefix).toBe('/builder');
        // defaultPath lands on the canvas sub-path (not the bare prefix) so it
        // resolves to page-builder rather than colliding with the home route.
        expect(builder.defaultPath).toBe('/builder/canvas');
    });

    it('resolves /builder to the builder app via longest-prefix matching', () => {
        expect(getAppForPath('/builder')).toBe(getAppById('builder'));
    });

    it('does not let the builder prefix hijack other apps or the bare root', () => {
        // Bare root belongs to no app (matches prior behavior); /app stays Standard.
        expect(getAppForPath('/')).toBeNull();
        expect(getAppForPath('/app')?.id).toBe('standard');
    });

    it('strips and re-adds the /builder prefix symmetrically', () => {
        const builder = getAppById('builder');
        expect(stripAppPrefix('/builder', builder)).toBe('/');
        expect(withAppPrefix('/', builder)).toBe('/builder');
    });

    it('keeps the builder out of the primary nav (no surfaced pages)', () => {
        // Builder is chrome-less: it should not inject nav tabs into other apps.
        const builder = getAppById('builder');
        expect(builder.pages).toEqual([]);
    });
});

describe('builder route resolution (matchRoute parity)', () => {
    it('resolves the builder default path to the page-builder component, not page-home', () => {
        // Regression: a builder route with path '/builder' strips to sub-path '/'
        // inside the builder app, which collides with the home route (path '/').
        // The builder must own a distinct logical sub-path so it resolves uniquely.
        const builder = getAppById('builder');
        const resolved = resolveComponent(builder.defaultPath);
        expect(resolved).not.toBeNull();
        expect(resolved.app).toBe('builder');
        expect(resolved.component).toBe('page-builder');
    });

    it('does not let the builder default path fall through to page-home', () => {
        const builder = getAppById('builder');
        expect(resolveComponent(builder.defaultPath)?.component).not.toBe(
            'page-home'
        );
    });
});
