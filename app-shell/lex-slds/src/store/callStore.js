/**
 * Pub/sub store for the Service Rep softphone call.
 *
 * Holds a single "call" and its UI state (position, minimized, mute/hold/record).
 * Persisted to localStorage AND synced across every open tab/window of the
 * prototype via BroadcastChannel, so the softphone appears in the same state in
 * any tab (and in the popped-out window). A storage event fallback covers
 * browsers without BroadcastChannel.
 */

const STORAGE_KEY = 'majji-call';
const CHANNEL_NAME = 'majji-call';
const RING_SECONDS = 10;

// Simulated outbound "placing the call" delay before it connects (ringing the
// far end / hitting voicemail). Randomized within this range for realism.
const CONNECT_MIN_MS = 2500;
const CONNECT_MAX_MS = 3500;

/**
 * Presence/availability options for the softphone status pill. `dotClass` maps to
 * a colored dot in the UI (green = available, amber = away, red = busy, grey = offline).
 */
export const PRESENCE_OPTIONS = [
    { value: 'available', label: 'Available', dotClass: 'sp-dot--green' },
    { value: 'available_messaging', label: 'Available for Messaging', dotClass: 'sp-dot--green' },
    { value: 'available_voice', label: 'Available for Voice', dotClass: 'sp-dot--green' },
    { value: 'available_email', label: 'Available for Email', dotClass: 'sp-dot--green' },
    { value: 'away', label: 'Away', dotClass: 'sp-dot--amber' },
    { value: 'busy', label: 'Busy', dotClass: 'sp-dot--red' },
    { value: 'offline', label: 'Offline', dotClass: 'sp-dot--grey' },
];

/** Fictitious inbound caller (Best West Auto Care customer). */
export const DEMO_CUSTOMER = {
    name: 'Marcus Delgado',
    number: '+1 (415) 555-0182',
    company: 'Best West Auto Care',
    reason: 'Brake service follow-up',
    summary:
        'Marcus booked a brake inspection last week (Case #00043821). Technician flagged worn front pads; a quote for $340 was sent but not yet approved. He is calling about scheduling the replacement before the weekend road trip.',
};

function defaultState() {
    return {
        phase: 'idle', // idle | incoming | active | wrapup | missed
        direction: null, // 'inbound' | 'outbound' for the current call
        connecting: false, // true while an outbound call is being placed (before it connects)
        autoPopout: false, // when on, dial/accept auto-open the floating pop-out window
        panelOpen: false, // whether the draggable Softphone panel is showing
        status: 'available', // presence status (see PRESENCE_OPTIONS)
        minimized: false,
        popped: false,
        position: null, // {x, y} for the draggable popover; null = default anchor
        customer: null,
        muted: false,
        held: false,
        flagged: false,
        recording: true,
        consult: null, // second call leg { name, number, company } during a warm transfer
        consultActive: false, // true when the consult leg is live and the primary is held
        merged: false, // true once the two legs are conferenced together
        participantMutes: { primary: false, consult: false }, // per-participant mute in a conference
        transferredTo: null, // { name, number, type } after a cold/blind transfer, shown in wrap-up
        startedAt: null, // epoch ms when the call was accepted
        ringStartedAt: null, // epoch ms when ringing began
        rev: 0, // bump so cross-tab writers can dedupe
    };
}

function load() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : null;
        const loaded = parsed && typeof parsed === 'object' ? { ...defaultState(), ...parsed } : defaultState();

        // Clear any active/incoming/wrapup calls on page load - don't persist calls across refreshes
        // Only keep settings like status, autoPopout, etc.
        if (loaded.phase !== 'idle') {
            return {
                ...defaultState(),
                status: loaded.status,
                autoPopout: loaded.autoPopout,
            };
        }

        return loaded;
    } catch {
        return defaultState();
    }
}

let state = load();
const listeners = new Set();

let channel = null;
try {
    channel = 'BroadcastChannel' in window ? new BroadcastChannel(CHANNEL_NAME) : null;
} catch {
    channel = null;
}

function emit() {
    for (const listener of listeners) {
        try {
            listener({ ...state });
        } catch {
            /* a misbehaving listener must not break the others */
        }
    }
}

function persist() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
        /* storage unavailable; non-fatal */
    }
}

/**
 * Apply a patch locally, persist, notify local listeners, and (unless the
 * change originated from another tab) broadcast it so other tabs stay in sync.
 */
function commit(patch, { fromRemote = false } = {}) {
    state = { ...state, ...patch, rev: (state.rev ?? 0) + 1 };
    persist();
    emit();
    if (!fromRemote && channel) {
        try {
            channel.postMessage(state);
        } catch {
            /* ignore */
        }
    }
}

/** Adopt a full state snapshot coming from another tab/window. */
function adoptRemote(next) {
    if (!next || typeof next !== 'object') return;
    if ((next.rev ?? 0) === (state.rev ?? 0) && next.phase === state.phase) {
        // Position-only nudges still carry a higher rev, so this mostly guards echoes.
    }
    state = { ...defaultState(), ...next };
    emit();
}

if (channel) {
    channel.onmessage = (event) => adoptRemote(event.data);
}
// Fallback for browsers/contexts without BroadcastChannel.
window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY && event.newValue) {
        try {
            adoptRemote(JSON.parse(event.newValue));
        } catch {
            /* ignore */
        }
    }
});

/* -------------------------------------------------------------------------- */
/* Outbound connect simulation                                                */
/* -------------------------------------------------------------------------- */

// Pending "call is connecting" timer, kept at module scope so a fresh dial or a
// hang-up can clear it (no leaks, no lingering connecting:true).
let _connectTimer = null;

function clearConnectTimer() {
    if (_connectTimer) {
        window.clearTimeout(_connectTimer);
        _connectTimer = null;
    }
}

/**
 * Simulate the far end picking up (or voicemail answering): after a randomized
 * delay, if the call is still an outbound call sitting in the connecting state,
 * flip to connected and start the duration clock from now.
 */
function scheduleConnect() {
    clearConnectTimer();
    const delay = CONNECT_MIN_MS + Math.random() * (CONNECT_MAX_MS - CONNECT_MIN_MS);
    _connectTimer = window.setTimeout(() => {
        _connectTimer = null;
        if (state.phase === 'active' && state.direction === 'outbound' && state.connecting) {
            commit({ connecting: false, startedAt: Date.now() });
        }
    }, delay);
}

/* -------------------------------------------------------------------------- */
/* Public API                                                                 */
/* -------------------------------------------------------------------------- */

export const RING_DURATION = RING_SECONDS;

export function getCall() {
    return { ...state };
}

/** Subscribe; fires immediately then on every change. Returns unsubscribe. */
export function subscribe(listener) {
    listeners.add(listener);
    listener({ ...state });
    return () => listeners.delete(listener);
}

/* ---- transient click-to-dial requests (not persisted, not broadcast) ------ */
// A record-page phone link can ask the docked softphone to place a call. This is
// a one-shot signal, deliberately kept out of the persisted call state so it
// never re-fires on reload.
const dialRequestListeners = new Set();

/** Listen for click-to-dial requests. Returns an unsubscribe function. */
export function onDialRequest(listener) {
    dialRequestListeners.add(listener);
    return () => dialRequestListeners.delete(listener);
}

/** Ask the docked softphone to place an outbound call to `number`. */
export function requestDial(number, name = '') {
    if (!number || state.phase === 'active') return;
    for (const listener of dialRequestListeners) {
        try {
            listener({ number, name });
        } catch {
            /* a misbehaving listener must not break the others */
        }
    }
}

/** Start ringing with the given (or demo) caller. */
export function ring(customer = DEMO_CUSTOMER) {
    if (state.phase === 'active') return; // don't interrupt a live call
    clearConnectTimer();
    commit({
        phase: 'incoming',
        direction: 'inbound',
        connecting: false,
        customer,
        minimized: false,
        muted: false,
        held: false,
        flagged: false,
        recording: true,
        transferredTo: null,
        ringStartedAt: Date.now(),
        startedAt: null,
    });
}

/**
 * Place an outbound call from the dialpad/contacts -> active. `name` is optional;
 * when omitted (e.g. a manually dialed number) the UI shows "Unknown" rather than
 * echoing the number as the caller name.
 */
// Flip the pill to "Busy" while a call is live; once there's no ongoing call
// the agent is reset to "Available".
function enterBusy() {
    return 'busy';
}

function restoredStatus() {
    return 'available';
}

export function dial(number, callerId, name = '') {
    if (state.phase === 'active') return; // don't interrupt a live call
    const customer = {
        name: name || '',
        number: callerId ? `${number}  ·  via ${callerId}` : number,
        company: '',
        reason: 'Manual dial',
        summary: 'Outbound call placed from the dialpad.',
    };
    // A fresh dial clears any prior connect timer first.
    clearConnectTimer();
    commit({
        phase: 'active',
        direction: 'outbound',
        connecting: true,
        status: enterBusy(),
        customer,
        minimized: false,
        muted: false,
        held: false,
        flagged: false,
        recording: true,
        transferredTo: null,
        // Don't start the duration clock until the call actually connects.
        startedAt: null,
        ringStartedAt: null,
    });
    // Simulate the far end answering (or voicemail) after a short delay.
    scheduleConnect();
    // dial() is invoked from a click (dialpad / contacts), so we can float now too,
    // but only when the rep has opted into auto pop-out.
    if (state.autoPopout) openPopout();
    // Work Mode Version 10's Conversation panel lives outside this store's DOM
    // tree and has no prop/event path back to ui-softphone (it only ever sees
    // ui-dialer's/shell-softphone-widget's window events — see
    // figmaWorkModeV2.js's connectedCallback). Firing the same
    // "vddialercallstart" signal ui-dialer uses lets V10's Conversation panel
    // flip into its live/transcript scenario the instant a call is placed
    // through this store (ui-softphone / ui-inbox-panel), matching the demo.
    // eslint-disable-next-line @lwc/lwc/no-window-custom-event
    window.dispatchEvent(new CustomEvent('vddialercallstart', { detail: { phone: number, name } }));
}

/** Accept the ringing call -> active. */
export function accept() {
    if (state.phase !== 'incoming') return;
    // Inbound calls connect immediately — never show the connecting state.
    clearConnectTimer();
    commit({ phase: 'active', connecting: false, status: enterBusy(), startedAt: Date.now(), ringStartedAt: null, minimized: false, transferredTo: null });
    // Accept is a user click, so we can open the compact floating window here
    // (only when the rep has opted into auto pop-out).
    if (state.autoPopout) openPopout();
}

/** Decline / miss the ringing call. */
export function decline() {
    if (state.phase !== 'incoming') return;
    commit({ phase: 'missed', customer: state.customer, ringStartedAt: null });
    // settle back to idle shortly after so the UI can flash "missed" if desired
    window.setTimeout(() => {
        if (state.phase === 'missed') commit({ phase: 'idle', customer: null });
    }, 1200);
}

/**
 * Hang up an active call and move into after-call wrap-up. The customer is
 * retained so the rep can log a disposition; call `end()` to finish and reset.
 */
export function hangUp() {
    if (state.phase !== 'active') return;
    // Ending during connecting is a normal hang up: drop the pending connect timer
    // and clear the connecting flag so wrap-up shows as usual.
    clearConnectTimer();
    commit({ phase: 'wrapup', connecting: false, status: restoredStatus(), minimized: false, held: false, muted: false, startedAt: null, consult: null, consultActive: false, merged: false, participantMutes: { primary: false, consult: false } });
}

/** End the call entirely (from wrap-up or a hard hangup) -> idle. */
export function end() {
    clearConnectTimer();
    commit({ phase: 'idle', connecting: false, status: restoredStatus(), customer: null, startedAt: null, minimized: false, position: null, held: false, muted: false, flagged: false, consult: null, consultActive: false, merged: false, participantMutes: { primary: false, consult: false }, transferredTo: null });
}

/* ---- Warm transfer / consult call ---- */

/** Start a consult (second) leg; the primary call is put on hold. */
export function startConsult(participant) {
    commit({ consult: participant, consultActive: true });
}

/** Swap which leg is live (primary <-> consult). */
export function swapConsult() {
    commit({ consultActive: !state.consultActive });
}

/** Merge the two legs into a conference. A conference can't be held, so clear
 *  any hold state as we enter it. */
export function mergeConsult() {
    commit({ merged: true, consultActive: false, held: false });
}

/** Abandon the consult leg and return to the single primary call. */
export function cancelConsult() {
    commit({ consult: null, consultActive: false, merged: false, participantMutes: { primary: false, consult: false } });
}

/**
 * Cold / blind transfer: hand the call off to the chosen target without staying
 * on the line. Records who it went to (shown briefly in the UI and in wrap-up).
 * The caller (UI) shows a short confirmation and then invokes hangUp() to move
 * the call into wrap-up. `target` is { name, number, type }.
 */
export function blindTransfer(target) {
    commit({ transferredTo: target || null });
}

/**
 * Toggle the mute state of a single conference participant. `which` is
 * 'primary' (the original customer) or 'consult' (the added leg). Builds a new
 * object rather than mutating state in place so the shallow-merge commit works.
 */
export function toggleParticipantMute(which) {
    const current = state.participantMutes || { primary: false, consult: false };
    commit({ participantMutes: { ...current, [which]: !current[which] } });
}

export function toggleMute() {
    commit({ muted: !state.muted });
}

export function toggleHold() {
    commit({ held: !state.held });
}

export function toggleFlag() {
    commit({ flagged: !state.flagged });
}

export function toggleRecording() {
    commit({ recording: !state.recording });
}

export function minimize() {
    commit({ minimized: true });
}

export function restore() {
    commit({ minimized: false });
}

/** Presence status (Available, Away, Busy, ...). */
export function setStatus(status) {
    commit({ status });
}

/** When on, dial()/accept() automatically open the floating pop-out window. */
export function setAutoPopout(value) {
    commit({ autoPopout: !!value });
}

/** Show the Softphone panel (and un-minimize it). */
export function openPanel() {
    commit({ panelOpen: true, minimized: false });
}

export function closePanel() {
    commit({ panelOpen: false });
}

/**
 * Toggle the Softphone panel from the omni-bar phone button. Opening also
 * restores from the minimized pill so the full panel returns.
 */
export function togglePanel() {
    if (!state.panelOpen || state.minimized) {
        commit({ panelOpen: true, minimized: false });
    } else if (state.phase === 'active') {
        // Don't hide a live call—collapse the full panel to the draggable pill.
        commit({ minimized: true });
    } else {
        commit({ panelOpen: false });
    }
}

export function setPosition(position) {
    commit({ position });
}

export function markPopped(popped) {
    commit({ popped });
}

/**
 * Open (or focus) the compact floating softphone window, docked bottom-right.
 * MUST be called synchronously from a user gesture (e.g. the Accept click) or
 * the browser's popup blocker will silently reject it. Reuses the same named
 * window so repeated calls don't spawn duplicates. Returns the window or null.
 */
export function openPopout() {
    try {
        const { origin, pathname } = window.location;
        const dir = pathname.replace(/[^/]*$/, '');
        const w = 320;
        const h = 210;
        const left = Math.max(0, (window.screen.availWidth || window.innerWidth) - w - 16);
        const top = Math.max(0, (window.screen.availHeight || window.innerHeight) - h - 26);
        const win = window.open(
            `${origin}${dir}softphone/index.html`,
            'majji-softphone',
            `width=${w},height=${h},left=${left},top=${top},menubar=no,toolbar=no,location=no`,
        );
        if (win) {
            markPopped(true);
            // Keep the console tab in front; the widget just floats in the corner.
            window.setTimeout(() => {
                try {
                    window.focus();
                } catch {
                    /* ignore */
                }
            }, 0);
        }
        return win;
    } catch {
        return null;
    }
}
