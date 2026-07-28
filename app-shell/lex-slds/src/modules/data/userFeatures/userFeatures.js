/**
 * User-created feature store — the stakeholder builder.
 *
 * The Salesforce Go landing normally renders a fixed FEATURES catalog
 * defined in data/features/features.js.  Those cards are the reference
 * / template set stakeholders study to understand the framework — they
 * are not editable through the UI.
 *
 * This module lets stakeholders (designers, PMs) add their own feature
 * cards on top of that reference set from a slide-in "Create feature"
 * builder.  Their cards behave exactly like a real feature card — they
 * live under the section they were assigned to, they navigate to the
 * standard sfg-feature page on click, they participate in the cloud
 * filter, they carry state — but they carry an extra `_userCreated:
 * true` flag so the UI can:
 *
 *   • render a small settings gear on the card
 *   • render a settings gear on the corresponding feature-page header
 *   • surface Edit / Delete affordances in the builder
 *
 * ## Persistence
 *
 * `localStorage` under the `sfg-user-features` key.  Per-browser
 * sandbox — each stakeholder builds their own set on their own
 * machine, no server, no cross-user sharing yet (Phase 4).  An
 * in-memory shadow keeps reads working when `localStorage` is
 * unavailable (Safari private mode, SSR, quota errors).
 *
 * ## Reactivity
 *
 * A simple pub/sub — components that render user features call
 * `subscribeUserFeatures(cb)` in `connectedCallback` and unsubscribe
 * in `disconnectedCallback`.  Every save / delete broadcasts, and
 * components bump their own `_stateRevision` reactive counter to
 * force LWC to re-run getters.
 *
 * ## Consumers
 *
 * data/features/features.js merges these records into every list
 * exported from that module (`getFeatures`, `getFeature`,
 * `getFeaturesInSection`, `getFeaturesBySection`).  That way every
 * downstream surface — landing grid, section filter, cloud filter,
 * feature-page route resolver, breadcrumb builder — picks user
 * features up for free without needing per-surface plumbing.
 */

const STORAGE_KEY = 'sfg-user-features';

/**
 * In-memory shadow. Written on every save/delete so reads within a
 * single session are cheap and don't need to JSON.parse localStorage
 * on every getter call, and so we degrade gracefully when
 * localStorage throws (Safari private mode, quota).
 * Initialized lazily on the first read.
 */
let _shadow = null;

/** @type {Set<() => void>} */
const _listeners = new Set();

function _canUseLocalStorage() {
    try {
        return typeof window !== 'undefined' && !!window.localStorage;
    } catch (_) {
        return false;
    }
}

function _readFromStorage() {
    if (!_canUseLocalStorage()) return [];
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
        return [];
    }
}

function _writeToStorage(features) {
    _shadow = Array.isArray(features) ? features : [];
    if (!_canUseLocalStorage()) return;
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(_shadow));
    } catch (_) {
        // non-fatal — in-memory shadow still serves reads this session
    }
}

function _ensureShadow() {
    if (_shadow === null) {
        _shadow = _readFromStorage();
    }
    return _shadow;
}

function _emit() {
    for (const cb of _listeners) {
        try {
            cb();
        } catch (_) {
            // listener failure shouldn't cascade — the next one still
            // gets its notification and the store stays consistent.
        }
    }
}

/**
 * Generate a stable, sufficiently-unique id for a new user feature.
 * `user-` prefix keeps it clearly distinguishable from the hardcoded
 * catalog's slugs (`agentforce-sales`, `partner-connect`, etc.), and
 * lets feature-page routing / lookups skip the hardcoded FEATURES
 * scan when the id starts with `user-`.
 */
export function generateUserFeatureId() {
    const time = Date.now().toString(36);
    const rand = Math.random().toString(36).slice(2, 8);
    return `user-${time}-${rand}`;
}

/**
 * Read all user features.  Returns a fresh array of shallow clones so
 * callers can safely mutate the results without corrupting the shadow.
 * Every record carries `_userCreated: true`.
 */
export function getUserFeatures() {
    return _ensureShadow().map((f) => ({ ...f, _userCreated: true }));
}

/**
 * Look up a single user feature by id.  Returns undefined if the id
 * doesn't belong to the user store (caller should then fall back to
 * the hardcoded FEATURES catalog).
 */
export function getUserFeature(id) {
    if (!id) return undefined;
    const found = _ensureShadow().find((f) => f.id === id);
    return found ? { ...found, _userCreated: true } : undefined;
}

/**
 * Upsert a user feature.  If the record has no id, one is generated
 * and assigned in-place on the returned copy so the caller can e.g.
 * navigate to `/setup/salesforce-go/feature/<id>` immediately after.
 *
 * Semantics: the builder-owned fields on the incoming payload
 * (title / description / cloud / state) are replace-by-id, but the
 * Setup-panel-owned `setup` subtree is *preserved* from the existing
 * record when the caller doesn't provide one.
 *
 * Why the split: the builder form and the Setup panel author
 * disjoint field sets and have their own persistence entry points
 * (this function and saveFeatureSetup respectively).  A naive full-
 * replace here meant a builder Save with no `setup` in the payload
 * would silently drop hours of authored PEC / Turn On config — the
 * classic "two writers, one shared record, one loses" data-loss
 * pattern.  Preserving setup here is the field-level merge that
 * matches how the two forms actually behave; if a caller ever needs
 * to explicitly wipe setup, it can pass `setup: {}`.
 */
export function saveUserFeature(feature) {
    if (!feature || typeof feature !== 'object') return null;
    const now = new Date().toISOString();
    const shadow = _ensureShadow();
    const id = feature.id || generateUserFeatureId();
    const existing = shadow.find((f) => f.id === id);
    // Preserve the Setup-panel-authored subtree unless the caller
    // explicitly provides one.  Guards against the builder's
    // minimal-payload save wiping PEC steps / Turn On config /
    // asset links that were authored via saveFeatureSetup.
    const preservedSetup = feature.setup !== undefined
        ? feature.setup
        : existing?.setup;
    const record = {
        ...feature,
        id,
        _createdAt: existing?._createdAt || feature._createdAt || now,
        _updatedAt: now,
    };
    if (preservedSetup !== undefined) {
        record.setup = preservedSetup;
    }
    // Strip the runtime-only reactivity flag before persisting so it
    // doesn't leak into localStorage; the getter re-adds it on read.
    delete record._userCreated;
    const next = existing
        ? shadow.map((f) => (f.id === id ? record : f))
        : [...shadow, record];
    _writeToStorage(next);
    _emit();
    return { ...record, _userCreated: true };
}

/**
 * Remove a user feature.  No-op if the id doesn't match any record.
 * Returns true when a record was actually removed so the caller can
 * decide whether to navigate away / show confirmation feedback.
 */
export function deleteUserFeature(id) {
    if (!id) return false;
    const shadow = _ensureShadow();
    const next = shadow.filter((f) => f.id !== id);
    if (next.length === shadow.length) return false;
    _writeToStorage(next);
    _emit();
    return true;
}

/**
 * Wipe every user-created feature.  Used by the builder's "clear all"
 * affordance (Phase 2) and by manual testing.
 */
export function clearAllUserFeatures() {
    _writeToStorage([]);
    _emit();
}

/**
 * Subscribe to user-feature store changes.  Callback fires after
 * every save / delete / clear.  Returns an unsubscribe function.
 *
 * Components rendering user features should subscribe in
 * connectedCallback and unsubscribe in disconnectedCallback, and
 * bump their own reactive counter (e.g. `_stateRevision`) from the
 * callback so LWC re-runs the getters.
 */
export function subscribeUserFeatures(callback) {
    if (typeof callback !== 'function') return () => {};
    _listeners.add(callback);
    return () => {
        _listeners.delete(callback);
    };
}

/**
 * Cheap "does the id look like it belongs to the user store" check.
 * Handy for the feature-page route resolver so it can pick the right
 * data source without hitting the shadow at all.
 */
export function isUserFeatureId(id) {
    return typeof id === 'string' && id.startsWith('user-');
}

// ─── Feature-page body configuration ──────────────────────────────
//
// A user feature's body is authored via the Setup slide-in panel on
// the feature page.  The panel has four tabs — Pre-Requisites,
// Turn On, Required Steps, Optional Steps — each of which builds up
// a list of step records that the feature page renders into the
// corresponding sfg-section.
//
// Stored inline on the feature record under a `setup` object so the
// entire feature (card metadata + body config) round-trips as one
// blob in localStorage.  Keys mirror the four sfg-section slots on
// the feature page so downstream helpers (getFeatureSteps etc.) can
// look them up positionally without a translation table.
//
//   setup: {
//       pec:      [ { id, title, description?, type: 'manual' | 'system' } ],
//       turnOn:   [ { id, title, description? } ],
//       required: [ { id, title, description?, type: 'manual' | 'system' } ],
//       advanced: [ { id, title, description?, type: 'manual' | 'system' } ],
//   }
//
// Kept intentionally minimal for now — the Setup panel today only
// captures title + description per step (the ergonomic MVP).  Phase
// 2 will layer richer step attributes (state, action type, nested
// substeps, tooltips) without changing this shape's key layout.

/** Canonical section slots. Exported so the Setup panel and the
 *  feature page share one source of truth for the four tab ids. */
export const SETUP_SECTION_KEYS = ['pec', 'turnOn', 'required', 'advanced'];

/** Freshly-shaped empty setup, safe to spread into a new feature.
 *  Boolean opt-out flags default to false — a fresh feature has
 *  every section available until the stakeholder ticks it off. */
function _emptySetup() {
    return {
        pec: [],
        turnOn: [],
        required: [],
        advanced: [],
        noPec: false,
        // Which control the Turn On section renders on the feature
        // page:  'toggle' when the feature is reversible (users can
        // turn it back off), 'button' when it's a one-way commit
        // (once activated, no path back).  Defaults to 'toggle' to
        // match the standard-feature default in feature.js.  See
        // the Turn On tab in sfg-setup-panel for the author-time UI.
        turnOnControl: 'toggle',
        // Author-time asset links for the Turn On section header row
        // (up to 3, min 1 enforced by the panel UI).  Shape matches
        // sfg-section.assets: [{ label, href }].  Empty array is the
        // "not authored yet" signal — feature.js's turnOnAssets
        // getter drops empty labels so the section just renders
        // without an asset row if nothing meaningful is stored.
        turnOnAssets: [],
        // Author-time subtitle for the Turn On section.  Rendered
        // as the section's description on the feature page (the
        // grey line under the section title).  Required by the
        // panel UI — feature.js falls back to a hardcoded default
        // if a stale record ever leaks through with an empty
        // string, but new features can't be saved with it blank.
        turnOnDescription: '',
        // Whether the Turn On section carries an embedded automation-
        // step timeline (the vertical stack of provisioning steps
        // that runs when the toggle flips).  When false the section
        // renders as just a header + control; when true the
        // stakeholder can author automation steps in the Turn On
        // tab of the Setup panel (the step editor is gated on this
        // flag — see setupPanel.js#showStepEditor).
        turnOnHasAutomation: false,
    };
}

/** Sanitize a raw asset-link value into the canonical `{label, href}`
 *  shape.  Trims whitespace + coerces missing keys to empty strings
 *  so a mistyped storage entry never lands on the feature page as
 *  `undefined` text or a broken anchor. */
function _sanitizeAssetLink(link) {
    if (!link || typeof link !== 'object') return { label: '', href: '' };
    const label = typeof link.label === 'string' ? link.label.trim() : '';
    const href = typeof link.href === 'string' ? link.href.trim() : '';
    return { label, href };
}

/** Normalize an incoming asset-links array to the storage shape:
 *  array of `{label, href}` objects, capped at 3 (matches the
 *  Setup panel UI + sfg-section's own 3-link cap), rows with
 *  neither a label nor an href dropped so blank draft rows don't
 *  end up persisted as ghost links. */
function _sanitizeAssetLinks(raw) {
    if (!Array.isArray(raw)) return [];
    return raw
        .map(_sanitizeAssetLink)
        .filter((l) => l.label !== '' || l.href !== '')
        .slice(0, 3);
}

/**
 * Read the setup config for a user feature.  Always returns a fully
 * populated shape (all four step arrays + the known boolean flags)
 * so callers can iterate without null-checking each slot.  For non-
 * user ids returns the empty shape — the caller should use the
 * hardcoded feature record's own step arrays in that case.
 */
export function getFeatureSetup(id) {
    if (!isUserFeatureId(id)) return _emptySetup();
    const found = _ensureShadow().find((f) => f.id === id);
    const raw = (found && found.setup) || {};
    return {
        pec: Array.isArray(raw.pec) ? raw.pec.slice() : [],
        turnOn: Array.isArray(raw.turnOn) ? raw.turnOn.slice() : [],
        required: Array.isArray(raw.required) ? raw.required.slice() : [],
        advanced: Array.isArray(raw.advanced) ? raw.advanced.slice() : [],
        noPec: raw.noPec === true,
        // Coerce unknown / missing values to the 'toggle' default so
        // downstream readers never have to distinguish "not set" from
        // "author picked toggle".  Only the string 'button' flips the
        // choice — any other value (including undefined) resolves to
        // 'toggle'.
        turnOnControl: raw.turnOnControl === 'button' ? 'button' : 'toggle',
        turnOnAssets: _sanitizeAssetLinks(raw.turnOnAssets),
        turnOnDescription:
            typeof raw.turnOnDescription === 'string'
                ? raw.turnOnDescription
                : '',
        turnOnHasAutomation: raw.turnOnHasAutomation === true,
    };
}

/**
 * Persist the setup config for a user feature.  Merges into the
 * existing record (never replaces the whole thing) so builder-form
 * fields like title / description / cloud stay intact when the
 * setup panel saves.  No-ops for non-user ids and for missing
 * records so a stale panel can't accidentally create a ghost
 * feature.  Bumps `_updatedAt` and emits the standard listener
 * notification so subscribers re-render.
 *
 * The four step arrays are always written (even when the panel
 * sends undefined for one, we normalize to an empty array so a
 * downstream reader never has to null-check).  Boolean flags are
 * normalized to strict booleans for the same reason.
 */
export function saveFeatureSetup(id, setup) {
    if (!isUserFeatureId(id)) return false;
    const shadow = _ensureShadow();
    const idx = shadow.findIndex((f) => f.id === id);
    if (idx < 0) return false;
    const nextSetup = {
        pec: Array.isArray(setup?.pec) ? setup.pec : [],
        turnOn: Array.isArray(setup?.turnOn) ? setup.turnOn : [],
        required: Array.isArray(setup?.required) ? setup.required : [],
        advanced: Array.isArray(setup?.advanced) ? setup.advanced : [],
        noPec: setup?.noPec === true,
        // Same coercion as the reader — only 'button' flips off the
        // default so bad values can't get past this boundary and
        // land on the feature page.
        turnOnControl:
            setup?.turnOnControl === 'button' ? 'button' : 'toggle',
        turnOnAssets: _sanitizeAssetLinks(setup?.turnOnAssets),
        turnOnDescription:
            typeof setup?.turnOnDescription === 'string'
                ? setup.turnOnDescription.trim()
                : '',
        turnOnHasAutomation: setup?.turnOnHasAutomation === true,
    };
    const next = shadow.slice();
    next[idx] = {
        ...shadow[idx],
        setup: nextSetup,
        _updatedAt: new Date().toISOString(),
    };
    _writeToStorage(next);
    _emit();
    return true;
}

/** Generate a stable id for a newly-added step inside the Setup
 *  panel.  Prefixed with `step-` (not `user-`) so isUserFeatureId
 *  and other feature-id checks don't accidentally match step ids. */
export function generateSetupStepId() {
    const time = Date.now().toString(36);
    const rand = Math.random().toString(36).slice(2, 6);
    return `step-${time}-${rand}`;
}
