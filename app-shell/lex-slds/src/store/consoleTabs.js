/**
 * Tiny pub/sub store for the Sales Console workspace tab strip.
 *
 * The console always keeps a pinned "Home" tab. Accepting a call from the inbox
 * opens a customer profile tab next to Home and makes it active. Components
 * (globalNavigation for the tab strip, serviceConsole for the page body) call
 * subscribe() to react and the action creators to mutate.
 */

const HOME_TAB = { id: 'home', label: 'Home', kind: 'home', closable: false };

let state = {
    tabs: [HOME_TAB],
    activeId: 'home',
};

const listeners = new Set();

function emit() {
    for (const listener of listeners) {
        try {
            listener({ ...state, tabs: state.tabs.map((t) => ({ ...t })) });
        } catch {
            /* a misbehaving listener must not break the others */
        }
    }
}

/** Current snapshot of the tab state. */
export function getConsoleTabs() {
    return { ...state, tabs: state.tabs.map((t) => ({ ...t })) };
}

/**
 * Subscribe to tab changes. Fires immediately with the current state, then on
 * every change. Returns an unsubscribe function.
 */
export function subscribe(listener) {
    listeners.add(listener);
    listener({ ...state, tabs: state.tabs.map((t) => ({ ...t })) });
    return () => listeners.delete(listener);
}

function slug(value) {
    return String(value || 'customer')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

/**
 * Open (or re-focus) a customer profile tab next to Home and make it active.
 * `customer` is the call-store customer shape ({ name, number, company, ... }).
 */
export function openProfileTab(customer) {
    const name = customer?.name || 'Customer';
    const id = `profile-${slug(name)}`;
    const existing = state.tabs.find((t) => t.id === id);
    if (existing) {
        existing.customer = customer;
        state = { ...state, activeId: id };
    } else {
        const tab = { id, label: name, kind: 'profile', closable: true, customer };
        state = { ...state, tabs: [...state.tabs, tab], activeId: id };
    }
    emit();
    return id;
}

/**
 * Open (or re-focus) a Voice Call record tab next to Home and make it active.
 * `customer` is the call-store customer shape; `voiceCallId` is the VC number
 * used as the tab label (e.g. "VC-00042087").
 */
export function openVoiceCallTab(customer, voiceCallId) {
    const vc = voiceCallId || 'VC-00000000';
    const id = `voicecall-${slug(vc)}`;
    const existing = state.tabs.find((t) => t.id === id);
    if (existing) {
        existing.customer = customer;
        existing.voiceCallId = vc;
        state = { ...state, activeId: id };
    } else {
        const tab = { id, label: vc, kind: 'voicecall', closable: true, customer, voiceCallId: vc };
        state = { ...state, tabs: [...state.tabs, tab], activeId: id };
    }
    emit();
    return id;
}

/** Make an existing tab active. */
export function setActiveTab(id) {
    if (!id || id === state.activeId) return;
    if (!state.tabs.some((t) => t.id === id)) return;
    state = { ...state, activeId: id };
    emit();
}

/** Close a tab. Closing the active tab falls back to Home. */
export function closeTab(id) {
    const tab = state.tabs.find((t) => t.id === id);
    if (!tab || tab.closable === false) return;
    const tabs = state.tabs.filter((t) => t.id !== id);
    const activeId = state.activeId === id ? 'home' : state.activeId;
    state = { ...state, tabs, activeId };
    emit();
}

/** Reset back to just Home (e.g. when leaving the Sales Console). */
export function resetTabs() {
    state = { tabs: [HOME_TAB], activeId: 'home' };
    emit();
}
