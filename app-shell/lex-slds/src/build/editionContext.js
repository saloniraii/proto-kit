/**
 * Edition context — subscribable singleton that mirrors the current app's edition.
 *
 * Mirrors the production pattern where LWC components get edition-scoped data via
 * `@salesforce/accessCheck/<Namespace>.<checkName>` module imports that resolve at
 * platform load time. Prototype equivalent: a plain getter + subscribe hook that
 * derives edition from the currently-active app in apps.config.js.
 *
 * Consumers:
 *   import { getCurrentEdition, subscribe } from 'build/editionContext';
 *   const edition = getCurrentEdition();                // 'full' | 'starter' | 'prosuite' | 'freemium'
 *   const unsub   = subscribe((edition) => { ... });    // re-fires on app switch
 *
 * The router does NOT import this file — shell-app calls setEditionFromApp()
 * when the current app changes. That avoids a cycle between router.js and
 * apps.config.js consumers.
 */

import { getAppById, DEFAULT_APP_ID } from '../apps.config.js';

const EDITIONS = Object.freeze(['full', 'starter', 'prosuite', 'freemium']);

const listeners = new Set();
let _currentEdition = deriveEdition(DEFAULT_APP_ID);

function deriveEdition(appId) {
    const app = getAppById(appId);
    return app?.edition || 'full';
}

/** Returns the current edition. */
export function getCurrentEdition() {
    return _currentEdition;
}

/**
 * Sets the edition from an app id. Called by shell-app on route change.
 * No-op if edition is unchanged.
 */
export function setEditionFromApp(appId) {
    const next = deriveEdition(appId);
    if (next === _currentEdition) return;
    _currentEdition = next;
    listeners.forEach((cb) => cb(next));
}

/**
 * Subscribe to edition changes. Returns an unsubscribe function.
 * Fires immediately with the current edition so consumers don't need a
 * separate initial read.
 */
export function subscribe(callback) {
    listeners.add(callback);
    callback(_currentEdition);
    return () => listeners.delete(callback);
}

export { EDITIONS };
