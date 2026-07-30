/**
 * Pub/sub store for the rep's voicemail library: greetings the caller hears and
 * the pre-recorded "drop" messages the rep leaves on outbound calls.
 *
 * Two ordered lists (greetings, drops), each with exactly one default. The order
 * is the rep's priority order (top = highest). Persisted to localStorage so the
 * library survives reloads. Audio blobs (recorded/uploaded) are kept as in-memory
 * object URLs; only metadata is meaningfully persisted across a full refresh.
 *
 * This store is the single source of truth for both the Voicemail Manager modal
 * and the in-call VM-drop picker in the softphone.
 */

const STORAGE_KEY = 'majji-voicemail-v2';

/** Seed greetings (what callers hear when they reach voicemail). */
function seedGreetings() {
    return [
        { id: 'g-default', label: 'Default greeting', duration: '0:08', isDefault: true, source: 'builtin' },
        { id: 'g-holiday', label: 'Holiday hours', duration: '0:14', isDefault: false, source: 'builtin' },
    ];
}

/** Seed drop messages (pre-recorded messages the rep drops on outbound calls). */
function seedDrops() {
    return [
        { id: 'callback', label: 'Callback request', duration: '0:18', isDefault: true, source: 'builtin' },
        { id: 'appointment', label: 'Appointment reminder', duration: '0:22', isDefault: false, source: 'builtin' },
        { id: 'promo', label: 'Promo offer', duration: '0:15', isDefault: false, source: 'builtin' },
        { id: 'followup', label: 'General follow-up', duration: '0:12', isDefault: false, source: 'builtin' },
    ];
}

function defaultState() {
    return { greetings: seedGreetings(), drops: seedDrops() };
}

function load() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : null;
        if (parsed && Array.isArray(parsed.greetings) && Array.isArray(parsed.drops)) {
            return { greetings: parsed.greetings, drops: parsed.drops };
        }
    } catch {
        /* fall through to defaults */
    }
    return defaultState();
}

let state = load();
const listeners = new Set();

function persist() {
    try {
        // Strip transient object URLs; they can't be replayed after a reload.
        const clean = {
            greetings: state.greetings.map(({ audioUrl, ...rest }) => rest),
            drops: state.drops.map(({ audioUrl, ...rest }) => rest),
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch {
        /* storage unavailable; non-fatal */
    }
}

function emit() {
    for (const listener of listeners) {
        try {
            listener(snapshot());
        } catch {
            /* a misbehaving listener must not break the others */
        }
    }
}

function snapshot() {
    return {
        greetings: state.greetings.map((i) => ({ ...i })),
        drops: state.drops.map((i) => ({ ...i })),
    };
}

function commit(next) {
    state = next;
    persist();
    emit();
}

function genId() {
    return `vm-${Date.now()}-${Math.floor(Math.random() * 1e4)}`;
}

function listKey(list) {
    return list === 'greetings' ? 'greetings' : 'drops';
}

/* -------------------------------------------------------------------------- */
/* Public API                                                                 */
/* -------------------------------------------------------------------------- */

/** Subscribe; fires immediately then on every change. Returns unsubscribe. */
export function subscribe(listener) {
    listeners.add(listener);
    listener(snapshot());
    return () => listeners.delete(listener);
}

export function getVoicemail() {
    return snapshot();
}

/**
 * Add an item to a list. `source` is 'recorded' | 'uploaded' | 'builtin'.
 * A newly added item is never the default unless the list was empty.
 */
export function addItem(list, item) {
    const key = listKey(list);
    const items = [...state[key]];
    const entry = {
        id: genId(),
        label: item.label || 'Untitled',
        duration: item.duration || '0:00',
        isDefault: items.length === 0,
        source: item.source || 'recorded',
        ...(item.audioUrl ? { audioUrl: item.audioUrl } : {}),
    };
    items.push(entry);
    commit({ ...state, [key]: items });
    return entry.id;
}

export function recordItem(list, item) {
    return addItem(list, { ...item, source: 'recorded' });
}

export function uploadItem(list, item) {
    return addItem(list, { ...item, source: 'uploaded' });
}

/** Remove an item. If the default was removed, the first remaining item becomes default. */
export function removeItem(list, id) {
    const key = listKey(list);
    const removed = state[key].find((i) => i.id === id);
    let items = state[key].filter((i) => i.id !== id);
    if (removed?.isDefault && items.length) {
        items = items.map((i, idx) => ({ ...i, isDefault: idx === 0 }));
    }
    commit({ ...state, [key]: items });
}

/** Move an item up (dir=-1) or down (dir=+1) in its list to reorder priority. */
export function reorderItem(list, id, dir) {
    const key = listKey(list);
    const items = [...state[key]];
    const idx = items.findIndex((i) => i.id === id);
    if (idx < 0) return;
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    [items[idx], items[target]] = [items[target], items[idx]];
    commit({ ...state, [key]: items });
}

/**
 * Reorder by drag-and-drop: move `fromId` so it lands at the position of `toId`.
 * Keeps the rest of the list order intact.
 */
export function moveItem(list, fromId, toId) {
    if (fromId === toId) return;
    const key = listKey(list);
    const items = [...state[key]];
    const from = items.findIndex((i) => i.id === fromId);
    const to = items.findIndex((i) => i.id === toId);
    if (from < 0 || to < 0) return;
    const [moved] = items.splice(from, 1);
    items.splice(to, 0, moved);
    commit({ ...state, [key]: items });
}

/** Mark one item as the default for its list (clears the flag on the others). */
export function setDefault(list, id) {
    const key = listKey(list);
    const items = state[key].map((i) => ({ ...i, isDefault: i.id === id }));
    commit({ ...state, [key]: items });
}
