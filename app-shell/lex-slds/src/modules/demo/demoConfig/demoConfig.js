/**
 * demoConfig — single source of truth for the three-demo presentation build.
 *
 * Everything a presenter might want to tune lives here:
 *   • TIMING   — how long each simulated wait lasts (all skippable)
 *   • STORAGE_KEYS / EVENTS — the localStorage keys + window events the
 *                 coworker state machine already uses, re-exported so the demo
 *                 shell (menu, signup, status pill) reads/writes the same
 *                 channel instead of duplicating string literals.
 *   • TERMS / COPY — visible product language in ONE place. Default to the PM
 *                 terms ("coworker", "Ask", "turn on AI"); keep "Data Cloud"
 *                 for provisioning copy. Aligns the old "AI"/"Agentforce"
 *                 inconsistency between coworker.js and agentforceLanding.js.
 *   • DEMOS    — metadata for the three title-screen cards.
 *   • startSkippableWait / requestSkip — the compress-and-skip primitive every
 *                 wait uses so a live demo never blocks on a real timer.
 *
 * NOTE ON MODULE PATH: LWC resolves `demo/demoConfig` to
 * src/modules/demo/demoConfig/demoConfig.js (namespace/name/name.js), matching
 * the existing `data/*` helper modules. Import as:  import { TIMING } from 'demo/demoConfig';
 */

// ─── Timing ─────────────────────────────────────────────────────────────────
//
// Real zero-touch provisioning takes ~3–5 minutes; a live demo cannot wait that
// long, so every duration here is compressed AND skippable (see requestSkip).

export const TIMING = {
    /**
     * Demo 1 — background provisioning after sign-up ("Setting up AI…").
     * Stands in for the real 3–5 min Data Cloud + AI turn-on. Compressed to a
     * short, demo-friendly wait so the on-by-default Ask reveal lands quickly.
     */
    provisioningWaitMs: 5000,

    /**
     * Demo 2 — manual turn-on "AI is on the way!" → "AI is ready!" transition.
     * Replaces the hardcoded 5000ms that used to live in both coworker.js and
     * agentforceLanding.js (_startWaitingSequence).
     */
    turnOnWaitMs: 5000,

    /** Small stagger before the "on by default" Ask button animates in. */
    revealDelayMs: 500,

    /** Demo 1 — how long the Ask coachmark/pulse lingers after reveal. */
    revealCoachmarkMs: 6000,
};

/** Keyboard key that skips any active demo wait (guarded against form focus). */
export const SKIP_KEY = 's';

// ─── Shared state channel ────────────────────────────────────────────────────
//
// These MIRROR the constants already defined inside coworker.js /
// agentforceLanding.js / iaOptionsPanel.js (same string values). The NEW
// demo-shell components (page-demoMenu, page-signup, ui-setupStatusPill) import
// from here so they read/write the exact same localStorage keys + window events
// as the existing state machine, without duplicating literals. The existing
// components keep their own local constants unchanged — the values are kept in
// lockstep here by hand.

export const STORAGE_KEYS = {
    /** 'true' once AI is enabled for the org (drives coworker home vs. turn-on). */
    aiEnabled: 'proto-kit-ai-enabled',
    /** Panel state machine: 'turnon' | 'ontheway' | 'ready' | 'chat'. */
    panelState: 'proto-kit-panel-agentforce-state',
    /** Simulated monthly message usage (0–50). */
    usage: 'proto-kit-agentforce-usage',
    /** Persona for the turn-on screen: 'admin' | 'enduser'. */
    access: 'proto-kit-coworker-access',
    /** Mock signed-in user profile: { firstName, lastName, fullName, ... }. */
    userProfile: 'proto-kit-user-profile',
    /** Getting-Started nudge treatment (iaOptionsPanel). */
    gsNudge: 'proto-kit-gs-nudge',

    // ── New for the demo shell ──
    /** Demo 1 provisioning phase: 'setting-up' | 'ready' (absent = idle). */
    provisioning: 'proto-kit-provisioning',
    /**
     * Demo 1 Ask-reveal style — which turn-on experience plays after the
     * background wait. Two options a presenter can switch between live:
     *   'plain'     → Option 1 (default): no "Setting up AI…" pill, no coachmark
     *                 popover. The Ask button is simply absent, then appears
     *                 after the wait. No-frills, per PM direction.
     *   'coachmark' → Option 2: the original choreography — the "Setting up AI…"
     *                 pill runs in the header, then the Ask button animates in
     *                 with the "Coworker is ready" coachmark popover.
     */
    demo1Reveal: 'proto-kit-demo1-reveal',
    /**
     * Demo 2 turn-on style — which setup experience is shown:
     *   'fullscreen' → Option 1 (default): full-screen turn-on + panel experience.
     *                  Ask button visible, clicking opens full-screen or panel setup.
     *   'panel-only' → Option 2: only panel setup. Ask button hidden until AI is
     *                  turned on via the side panel. No full-screen setup.
     */
    demo2Setup: 'proto-kit-demo2-setup',
    /** Which demo is running: '1' | '2' | '3' (absent = none / free roam). */
    activeDemo: 'proto-kit-active-demo',
    /**
     * IA layout mode — shared with iaOptionsPanel + home.js + app.js. Demo 3
     * seeds this (see COWORKER_IA_MODE) so the coworker renders full-screen with
     * the left-nav item relabeled "Coworker". Listing it here means
     * resetAllDemoState() clears it, so Demos 1 & 2 never inherit Demo 3's rail.
     */
    iaMode: 'proto-kit-ia-mode',
};

export const EVENTS = {
    /** detail: { state, source } — coworker/panel state machine sync. */
    stateChange: 'agentforce-state-change',
    /** detail: { messagesUsed, hitLimitInConversation, source }. */
    usageChange: 'agentforce-usage-change',
    /** detail: { mode: 'admin'|'enduser' }. */
    accessChange: 'coworker-access-change',
    /** detail: { style }. */
    gsNudgeChange: 'gs-nudge-change',

    // ── New for the demo shell ──
    /** detail: { phase: 'setting-up'|'ready' } — provisioning progress. */
    provisioningChange: 'proto-kit-provisioning-change',
    /** detail: { style: 'plain'|'coachmark' } — Demo 1 reveal style switched. */
    demo1RevealChange: 'proto-kit-demo1-reveal-change',
    /** detail: { style: 'fullscreen'|'panel-only' } — Demo 2 setup style switched. */
    demo2SetupChange: 'proto-kit-demo2-setup-change',
    /** No detail — any active skippable wait finishes immediately. */
    demoSkip: 'demo-skip-wait',
    /**
     * detail: { defaultTab, showHome, appName } | null — IA layout mode.
     * MIRRORS iaOptionsPanel's IA_MODE_EVENT so seeding Demo 3 relabels the
     * left-nav rail and renders coworker full-screen without opening the panel.
     */
    iaModeChange: 'ia-mode-change',
};

// ─── Product language (single source of truth) ───────────────────────────────

export const TERMS = {
    coworker: 'Coworker',
    ask: 'Ask',
    ai: 'AI',
    agentforce: 'Agentforce',
    dataCloud: 'Data Cloud',
};

export const COPY = {
    // Title screen. No subtitle by design — the three story cards speak for
    // themselves, so the menu stays a clean presentation cover. The kicker
    // names the specific session this cover is presented at.
    menuKicker: 'August Planning',
    menuTitle: 'Coworker for SMB',

    // Turn-on (aligned to the PM term "turn on AI")
    turnOnHeading: `Turn on ${TERMS.ai}`,

    // Demo 1 — provisioning / on-by-default reveal
    provisioningPillLabel: `Setting up ${TERMS.ai}…`,
    provisioningPillHint: 'This usually takes a few minutes',
    provisioningReadyCoachmark: `${TERMS.coworker} is ready - try it out!`,

    // Data Cloud stays as-is in provisioning copy
    provisioningDetail: `Provisioning ${TERMS.dataCloud} and turning on ${TERMS.ai} in the background.`,
};

// ─── Title-screen demos ──────────────────────────────────────────────────────
//
// `startPath` is a LOGICAL path; navigate() prepends the active app prefix, so
// '/' lands on the starter suite home and '/signup' on the chromeless sign-up.
// Demos are organized into sections (V1, V2, Future):
//   • V1 has two demos: New Customers and Existing Customers
//   • V2 is its own section with future work
//   • Future section for long-term explorations
// Each section can have a `sectionTitle` and contains `items` array of demos.

export const DEMOS = [
    {
        id: 'v1',
        badge: '1',
        title: 'V1',
        description: 'Onboarding experiences for new and existing customers.',
        hasSubItems: true,
        subItems: [
            {
                id: 'zero-touch',
                title: 'New',
                description: 'Sign up for a new org. Data Cloud provisions and AI turns on in the background.',
                startPath: '/signup',
            },
            {
                id: 'manual-enablement',
                title: 'Existing',
                description: 'Drive turn-on from the Ask button, and see the admin vs. end-user experience side by side.',
                startPath: '/',
            },
        ],
    },
    {
        id: 'v2-preview',
        badge: '2',
        title: 'V2',
        description: 'Exploring next-generation capabilities and enhanced AI workflows.',
        hasSubItems: true,
        subItems: [
            {
                id: 'v2-preview',
                title: 'Launch V2',
                startPath: '/',
            },
        ],
    },
    {
        id: 'daily',
        badge: '3',
        title: 'Future',
        description: 'Coworker earns a permanent home in the left nav — a persistent place you return to every day.',
        hasSubItems: true,
        subItems: [
            {
                id: 'daily',
                title: 'Launch Future',
                startPath: '/',
            },
        ],
    },
];

/** Sample signed-in identity used when a demo needs a name before sign-up. */
export const DEMO_USER = {
    firstName: 'Alex',
    lastName: 'Rivera',
    fullName: 'Alex Rivera',
};

/**
 * IA-mode payload for V2. Inject Coworker nav at top, show tabs on Home.
 */
export const V2_IA_MODE = {
    mode: 'v2-inject-coworker',
    defaultNav: 'coworker',
    injectCoworker: {
        page: 'coworker',
        label: 'Coworker',
        icon: 'utility:sparkles',
    },
    showHomeTabs: true,
};

/**
 * IA-mode payload for Demo 3 ("living in it"). Matches the shape iaOptionsPanel
 * writes: coworker is the default (and only non-Home) tab, the Home tab is
 * hidden, and the app/rail is branded "Coworker". home.js + app.js already react
 * to this via the `ia-mode-change` event, rendering <page-coworker> full-screen
 * and relabeling the rail's Home item to "Coworker" (utility:sparkles).
 */
export const COWORKER_IA_MODE = {
    defaultTab: 'coworker',
    showHome: false,
    appName: 'coworker',
    navIcon: 'utility:sparkles',
};

// ─── Demo 1 reveal style ──────────────────────────────────────────────────────
//
// Two turn-on experiences for Demo 1, switchable live from the product view:
//   • 'plain'     — Option 1 (DEFAULT). No-frills: no "Setting up AI…" pill and
//                   no "Coworker is ready" coachmark popover. After the wait, the
//                   Ask button just appears.
//   • 'coachmark' — Option 2. The original choreography: header pill runs, then
//                   the Ask button animates in with the coachmark popover.
// Per PM direction the loading pill + popover are de-prioritized, so 'plain' is
// the default and 'coachmark' is preserved behind an in-product toggle.

export const DEMO1_REVEAL_DEFAULT = 'plain';

/** Read the active Demo 1 reveal style, defaulting to 'plain'. */
export function getDemo1Reveal() {
    try {
        return localStorage.getItem(STORAGE_KEYS.demo1Reveal) || DEMO1_REVEAL_DEFAULT;
    } catch (e) {
        return DEMO1_REVEAL_DEFAULT;
    }
}

/** Persist the Demo 1 reveal style and announce the change. */
export function setDemo1Reveal(style) {
    const next = style === 'coachmark' ? 'coachmark' : 'plain';
    setKey(STORAGE_KEYS.demo1Reveal, next);
    dispatch(EVENTS.demo1RevealChange, { style: next });
    return next;
}

// ─── Demo 2 setup style ───────────────────────────────────────────────────────
//
// Two turn-on experiences for Demo 2, switchable live from the product view:
//   • 'fullscreen' — Option 1 (DEFAULT). Full-screen turn-on + panel experience.
//                    Ask button is visible; clicking it opens full setup or panel.
//   • 'panel-only' — Option 2. Only panel setup. Ask button hidden until AI is
//                    turned on from the side panel. No full-screen setup.

export const DEMO2_SETUP_DEFAULT = 'fullscreen';

/** Read the active Demo 2 setup style, defaulting to 'fullscreen'. */
export function getDemo2Setup() {
    try {
        return localStorage.getItem(STORAGE_KEYS.demo2Setup) || DEMO2_SETUP_DEFAULT;
    } catch (e) {
        return DEMO2_SETUP_DEFAULT;
    }
}

/** Persist the Demo 2 setup style and announce the change. */
export function setDemo2Setup(style) {
    const next = style === 'panel-only' ? 'panel-only' : 'fullscreen';
    setKey(STORAGE_KEYS.demo2Setup, next);
    dispatch(EVENTS.demo2SetupChange, { style: next });
    return next;
}

// ─── State seeding / reset ───────────────────────────────────────────────────

/** Clear every demo-owned key. Mirrors coworker.handleRestart(), but complete. */
export function resetAllDemoState() {
    Object.values(STORAGE_KEYS).forEach((key) => {
        try {
            localStorage.removeItem(key);
        } catch (e) {
            /* storage unavailable; non-fatal in a prototype */
        }
    });
}

/**
 * Put localStorage into the clean starting state for a demo, then the caller
 * navigates to the demo's startPath.
 *
 *   zero-touch        → nothing enabled; signup will provision.
 *   manual-enablement → nothing enabled; coworker shows "Turn on AI" (admin).
 *   v2-preview        → exact copy of manual-enablement (V1 Existing) for now.
 *   daily             → AI already on + a named profile + IA-mode so the
 *                       coworker is the full-screen left-nav app.
 *
 * resetAllDemoState() clears every key first (including iaMode), so seeding one
 * demo never leaks state into another — e.g. Demo 3's "Coworker" rail is gone
 * the moment you start Demo 1 or 2.
 */
export function seedDemo(demoId) {
    resetAllDemoState();

    if (demoId === 'zero-touch') {
        setKey(STORAGE_KEYS.activeDemo, '1');
        // Default to the no-frills 'plain' reveal (Option 1). The coachmark
        // choreography (Option 2) stays available via the in-product toggle.
        setKey(STORAGE_KEYS.demo1Reveal, DEMO1_REVEAL_DEFAULT);
    } else if (demoId === 'manual-enablement') {
        setKey(STORAGE_KEYS.activeDemo, '2');
        setKey(STORAGE_KEYS.access, 'admin');
        // Default to fullscreen setup (Option 1). Panel-only (Option 2) stays
        // available via the in-product toggle.
        setKey(STORAGE_KEYS.demo2Setup, DEMO2_SETUP_DEFAULT);
    } else if (demoId === 'v2-preview') {
        // V2: Same as Future but with sparkle icon
        setKey(STORAGE_KEYS.activeDemo, '2.5');
        setKey(STORAGE_KEYS.aiEnabled, 'true');
        setKey(STORAGE_KEYS.userProfile, JSON.stringify(DEMO_USER));
        setKey(STORAGE_KEYS.iaMode, JSON.stringify(V2_IA_MODE));
    } else if (demoId === 'daily') {
        setKey(STORAGE_KEYS.activeDemo, '3');
        setKey(STORAGE_KEYS.aiEnabled, 'true');
        setKey(STORAGE_KEYS.userProfile, JSON.stringify(DEMO_USER));
        setKey(STORAGE_KEYS.iaMode, JSON.stringify(COWORKER_IA_MODE));
    }

    // The shell (app.js) persists across in-app navigation, so it won't re-read
    // localStorage on its own. Fire ia-mode-change to push the new rail/app
    // branding live: V2 → "Coworker" with sparkle; Demo 3 → "Coworker" with Einstein;
    // every other demo → null (reset).
    let iaDetail = null;
    if (demoId === 'v2-preview') {
        iaDetail = V2_IA_MODE;
    } else if (demoId === 'daily') {
        iaDetail = COWORKER_IA_MODE;
    }
    dispatch(EVENTS.iaModeChange, iaDetail);
}

/** Which demo is active ('1'|'2'|'3'), or null when free-roaming. */
export function getActiveDemo() {
    try {
        return localStorage.getItem(STORAGE_KEYS.activeDemo);
    } catch (e) {
        return null;
    }
}

/**
 * Persist the signed-in identity the way coworker.js reads it: it does
 * `JSON.parse(localStorage['proto-kit-user-profile']).firstName`. Writing at
 * least { firstName } here is what makes the coworker greeting say "Hi, <name>"
 * at the end of Demo 1 — the deliberate name-continuity payoff.
 */
export function saveUserProfile(profile) {
    setKey(STORAGE_KEYS.userProfile, JSON.stringify(profile || {}));
}

/**
 * Begin Demo 1 background provisioning: mark the phase 'setting-up' and announce
 * it. ui-setupStatusPill (Increment 3) listens for provisioningChange, shows
 * "Setting up AI…", runs the compressible wait, then flips to 'ready' and
 * reveals the on-by-default Ask button.
 */
export function startProvisioning() {
    setKey(STORAGE_KEYS.provisioning, 'setting-up');
    dispatch(EVENTS.provisioningChange, { phase: 'setting-up' });
}

/**
 * Finish Demo 1 provisioning: AI is now genuinely ON for the org, "on by
 * default". This is the state the revealed Ask button opens into — an already-
 * enabled coworker, with no turn-on/consent/Refresh step:
 *   • aiEnabled='true'  → coworker.js renders the enabled Ask home on mount;
 *   • panelState='chat' → the docked agentforce panel is past setup too;
 *   • provisioning='ready' → the pill hides; the header reveals the Ask button.
 *
 * ui-setupStatusPill calls this when its compressible wait elapses (or is
 * skipped). The 'ready' provisioningChange event it also dispatches is what the
 * global header listens for to run the reveal choreography.
 */
export function completeProvisioning() {
    setKey(STORAGE_KEYS.provisioning, 'ready');
    setKey(STORAGE_KEYS.aiEnabled, 'true');
    setKey(STORAGE_KEYS.panelState, 'chat');
    dispatch(EVENTS.provisioningChange, { phase: 'ready' });
    // Keep the coworker twins in lockstep: both react to agentforce-state-change
    // with source:'demo' (neither treats 'demo' as its own echo, so both apply).
    dispatch(EVENTS.stateChange, { state: 'chat', source: 'demo' });
}

function setKey(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch (e) {
        /* non-fatal */
    }
}

/** Fire a window CustomEvent; `detail` optional. Guarded for non-DOM contexts. */
function dispatch(eventName, detail) {
    try {
        window.dispatchEvent(new CustomEvent(eventName, { detail }));
    } catch (e) {
        /* non-fatal */
    }
}

// ─── Compress-and-skip primitive ─────────────────────────────────────────────

/**
 * Run a wait that a presenter can cut short. Returns a handle:
 *   .skip()   — finish now (fires onComplete)
 *   .cancel() — abandon without firing onComplete (use in disconnectedCallback)
 *
 * Any active wait also finishes when `requestSkip()` fires the demo-skip event,
 * so a single visible "Skip" button or keyboard shortcut resolves it.
 */
export function startSkippableWait(durationMs, onComplete) {
    let done = false;
    let timerId = null;

    const finish = () => {
        if (done) return;
        done = true;
        if (timerId) {
            clearTimeout(timerId);
            timerId = null;
        }
        window.removeEventListener(EVENTS.demoSkip, finish);
        onComplete();
    };

    // eslint-disable-next-line @lwc/lwc/no-async-operation
    timerId = setTimeout(finish, durationMs);
    window.addEventListener(EVENTS.demoSkip, finish);

    return {
        skip: finish,
        cancel() {
            if (done) return;
            done = true;
            if (timerId) {
                clearTimeout(timerId);
                timerId = null;
            }
            window.removeEventListener(EVENTS.demoSkip, finish);
        },
    };
}

/** Ask every active skippable wait to finish immediately. */
export function requestSkip() {
    dispatch(EVENTS.demoSkip);
}
