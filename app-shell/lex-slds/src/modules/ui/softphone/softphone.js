import { LightningElement, api } from 'lwc';
import {
    subscribe,
    end,
    hangUp,
    dial,
    toggleMute,
    toggleHold,
    toggleRecording,
    minimize,
    restore,
    setPosition,
    setStatus,
    setAutoPopout,
    closePanel,
    openPopout,
    startConsult,
    swapConsult,
    mergeConsult,
    cancelConsult,
    blindTransfer,
    toggleParticipantMute,
    PRESENCE_OPTIONS,
} from '../../../store/callStore';
import { subscribe as subscribeVoicemail } from '../../../store/voicemailStore';
import VoicemailManagerModal from '../voicemailManagerModal/voicemailManagerModal';

const DISPOSITIONS = [
    { value: 'resolved', label: 'Resolved' },
    { value: 'follow_up', label: 'Follow-up needed' },
    { value: 'escalated', label: 'Escalated' },
    { value: 'no_answer', label: 'No answer / left voicemail' },
    { value: 'wrong_number', label: 'Wrong number' },
];

// Cap the dialpad number so the display never overflows (extra digits truncated).
const MAX_DIAL_LEN = 14;

// Region selector options for the Phone settings tab (informational only).
const REGION_OPTIONS = [
    { value: 'US', label: 'US (Americas)' },
    { value: 'EU', label: 'EU (Europe)' },
    { value: 'APAC', label: 'APAC (Asia-Pacific)' },
];

// Static reference of the dialpad keyboard shortcuts already implemented in
// _handleGlobalKey. Surfaced (read-only) by the "Configure shortcuts" panel.
const KEYBOARD_SHORTCUTS = [
    { keys: '0-9 * # +', action: 'Enter digits on the dialpad' },
    { keys: 'Enter', action: 'Place the call' },
    { keys: 'Backspace', action: 'Delete the last digit' },
];

// After-call wrap-up (ACW) auto-timeout: a 2-minute countdown the rep can extend
// in 30s steps. The ring geometry is driven by an SVG circle of this radius.
const WRAP_SECONDS = 120;
const WRAP_EXTEND_SECONDS = 30;
const WRAP_MAX_EXTENDS = 2;
const WRAP_RING_RADIUS = 42;
const WRAP_RING_CIRCUMFERENCE = 2 * Math.PI * WRAP_RING_RADIUS;

// Modern UI theme preference, kept at module scope so it survives softphone
// re-mounts (e.g. closing/reopening the docked Omni panel). Defaults off (the
// darker classic theme); the rep can switch to the light "Modern UI" liquid-glass
// theme from settings, and it resets to this default on a full browser refresh.
let modernUiSession = false;

const DIAL_KEYS = [
    { d: '1' }, { d: '2' }, { d: '3' },
    { d: '4' }, { d: '5' }, { d: '6' },
    { d: '7' }, { d: '8' }, { d: '9' },
    { d: '*' }, { d: '0' }, { d: '#' },
];

/** Full-panel in-call keypad keys, with the classic phone letters beneath each digit. */
const KEYPAD_KEYS = [
    { d: '1', letters: '' },
    { d: '2', letters: 'ABC' },
    { d: '3', letters: 'DEF' },
    { d: '4', letters: 'GHI' },
    { d: '5', letters: 'JKL' },
    { d: '6', letters: 'MNO' },
    { d: '7', letters: 'PQRS' },
    { d: '8', letters: 'TUV' },
    { d: '9', letters: 'WXYZ' },
    { d: '*', letters: '+', long: '+', title: 'Long press for +' },
    { d: '0', letters: '+' },
    { d: '#', letters: '' },
];

const CALLER_NUMBERS = [
    { number: '+1 (415) 555-0100', label: 'Best West Auto Care', claimed: true },
    { number: '+1 (628) 555-0142', label: 'Service Center', claimed: true },
    { number: '+1 (800) 555-0199', label: 'Toll-free', claimed: true },
    { number: '+1 (415) 555-0177', label: 'Sales Hotline', claimed: false },
    { number: '+1 (510) 555-0130', label: 'North Bay Office', claimed: false },
    { number: '+44 (20) 555-0148', label: 'London Support', claimed: false },
];

/** Country dialing code from a formatted number, e.g. "+1 (415) 555-0100" -> "+1". */
function countryCodeOf(number) {
    const m = String(number).match(/^\+(\d+)/);
    return m ? `+${m[1]}` : '';
}

/** Area code from a formatted number, e.g. "+1 (415) 555-0100" -> "415". */
function areaCodeOf(number) {
    const m = String(number).match(/\((\d+)\)/);
    return m ? m[1] : '';
}

const FEATURE_DEFS = [
    { key: 'contacts', label: 'Contacts tab', hint: 'Search and dial saved contacts' },
    { key: 'recent', label: 'Recent calls tab', hint: 'Show recent call history' },
    { key: 'voicemail', label: 'Voicemail tab', hint: 'Listen to and manage voicemails' },
    { key: 'emergency', label: 'Emergency call button', hint: 'Quick-dial emergency services' },
    { key: 'callContext', label: 'Call context', hint: 'Customer context during a call' },
    { key: 'quality', label: 'Connection quality', hint: 'Show live connection indicator' },
];

const CONTACTS = [
    { id: 'c1', name: 'Marcus Delgado', number: '+1 (415) 555-0182' },
    { id: 'c2', name: 'Priya Nadella', number: '+1 (415) 555-0143' },
    { id: 'c3', name: 'Devon Carter', number: '+1 (628) 555-0117' },
    { id: 'c4', name: 'Sofia Alvarez', number: '+1 (510) 555-0164' },
    { id: 'c5', name: 'Best West Auto Care', number: '+1 (800) 555-0199' },
    { id: 'c6', name: 'Liam O’Connor', number: '+1 (415) 555-0128' },
    { id: 'c7', name: 'Hannah Weber', number: '+1 (925) 555-0176' },
];

/** Transfer targets: routing queues (mock). */
const QUEUES = [
    { id: 'q1', name: 'Billing Support', number: 'Queue \u00b7 4 waiting' },
    { id: 'q2', name: 'Technical Support', number: 'Queue \u00b7 2 waiting' },
    { id: 'q3', name: 'Sales', number: 'Queue \u00b7 0 waiting' },
    { id: 'q4', name: 'Roadside Assistance', number: 'Queue \u00b7 1 waiting' },
];

/** Transfer targets: automated flows / IVRs (mock). */
const FLOWS = [
    { id: 'f1', name: 'After-hours voicemail', number: 'Flow' },
    { id: 'f2', name: 'Appointment booking', number: 'Flow' },
    { id: 'f3', name: 'Callback request', number: 'Flow' },
    { id: 'f4', name: 'Post-call survey', number: 'Flow' },
];

/** Type filters shown in the transfer picker. */
const TRANSFER_TYPES = [
    { key: 'individual', label: 'Individual' },
    { key: 'queue', label: 'Queue' },
    { key: 'flow', label: 'Flow' },
    { key: 'number', label: 'Number' },
];

const RECENT_CALLS = [
    { id: 'r1', name: 'Marcus Delgado', dialName: 'Marcus Delgado', number: '+1 (415) 555-0182', dir: 'Incoming', icon: 'utility:incoming_call', time: '9:12 AM' },
    { id: 'r2', name: 'Priya Nadella', dialName: 'Priya Nadella', number: '+1 (415) 555-0143', dir: 'Outgoing', icon: 'utility:outbound_call', time: 'Yesterday' },
    { id: 'r3', name: 'Unknown', dialName: '', number: '+1 (628) 555-0117', dir: 'Missed', icon: 'utility:missed_call', time: 'Yesterday' },
    { id: 'r4', name: 'Best West Auto Care', dialName: 'Best West Auto Care', number: '+1 (800) 555-0199', dir: 'Outgoing', icon: 'utility:outbound_call', time: 'Mon' },
    { id: 'r5', name: 'Sofia Alvarez', dialName: 'Sofia Alvarez', number: '+1 (510) 555-0164', dir: 'Incoming', icon: 'utility:incoming_call', time: 'Mon' },
];

const VOICEMAILS = [
    { id: 'v1', name: 'Sofia Alvarez', dialName: 'Sofia Alvarez', number: '+1 (510) 555-0164', duration: '0:42', time: '8:05 AM', transcript: 'Hi, following up on the invoice for last week\u2019s service. Please call me back.' },
    { id: 'v2', name: 'Unknown', dialName: '', number: '+1 (628) 555-0117', duration: '1:16', time: 'Yesterday', transcript: 'Calling about a warranty question on the brake work. Thanks.' },
    { id: 'v3', name: 'Liam O\u2019Connor', dialName: 'Liam O\u2019Connor', number: '+1 (415) 555-0128', duration: '0:23', time: 'Mon', transcript: 'Wanted to confirm my appointment time for Thursday morning.' },
];

function initialsOf(name) {
    return (name || '?')
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase();
}

/**
 * The one Softphone surface: a single draggable panel that owns Dialpad, Contacts,
 * Ongoing call, Recent and Voicemails, plus a presence status pill. During an
 * active call, minimizing collapses it to a draggable pill. The standalone pop-out
 * mirrors the ongoing-call view.
 */
export default class Softphone extends LightningElement {
    static renderMode = 'light';

    // Renders the panel as a docked column (fills its parent, no floating chrome)
    // instead of the default fixed bottom-right widget. Used by the Omni rail.
    @api docked = false;

    // Visual variant. '' = classic/modern (driven by modernUi); '262' applies the
    // Inbox-first light theme + card call view used by the 262 version.
    @api theme = '';

    // When embedded in an outer shell (e.g. the 262 Inbox panel), the softphone
    // hides its own header/status chrome so the shell provides them.
    @api embedded = false;

    // Hides the softphone tab strip (used by the 262 GA version). Views still
    // switch programmatically (dialpad at rest, ongoing during a call).
    @api hideTabs = false;

    // Active design version. '262ga' switches the New Call / Transfer picker to
    // the streamlined list + keypad layout.
    @api version;

    // Click-to-dial request from a record page ({ number, name, token }). When a
    // new token arrives, briefly show the number on the dialpad, then place the
    // call so the active-phase handler flips to the Ongoing (call log) view.
    @api
    get pendingDial() {
        return this._pendingDial;
    }
    set pendingDial(value) {
        this._pendingDial = value;
        if (value && value.token !== this._dialToken) {
            this._dialToken = value.token;
            this._previewDial(value.number, value.name);
        }
    }
    _pendingDial = null;
    _dialToken = null;
    _previewDialTimer = null;

    _previewDial(number, name = '') {
        if (this.phase === 'active') return;
        this.activeTab = 'dialpad';
        this.dialed = number;
        window.clearTimeout(this._previewDialTimer);
        this._previewDialTimer = window.setTimeout(() => {
            this._previewDialTimer = null;
            this.dialed = '';
            dial(number, this.callerId, name);
        }, 600);
    }

    phase = 'idle';
    direction = null;
    connecting = false;
    panelOpen = false;
    status = 'available';
    minimized = false;
    popped = false;
    customer = null;
    muted = false;
    held = false;
    recording = true;
    position = null;
    elapsed = '00:00';

    activeTab = 'dialpad';
    statusMenuOpen = false;
    moreMenuOpen = false;
    contextMenuOpen = false;
    contextCollapsed = false;
    contextRemoved = false;

    // In-call DTMF keypad
    showKeypad = false;
    dtmfSent = '';
    keypadKeys = KEYPAD_KEYS;

    // Voicemail-drop popover (outbound only). The list is sourced from the
    // voicemail store so the Voicemail Manager modal and this picker stay in sync.
    vmDropOpen = false;
    vmDrops = [];
    vmGreetings = [];

    // Transient scoped notification (e.g. "Successfully sent voicemail").
    notice = null;
    _noticeTimer = null;

    // Supervisor flag (inbound). Raising a flag opens a supervisor chat that
    // replaces the call-context panel; lowering it restores the previous state.
    flagRaised = false;
    supervisorMsgs = [];
    flagInput = '';
    _flagTimer = null;

    // Warm transfer / consult call
    consult = null;
    consultActive = false;
    merged = false;
    participantMutes = { primary: false, consult: false };
    // Simulated "who is talking" state per conference leg (no real audio here).
    // Reassigned as a whole object on each update so LWC reactivity fires.
    _speaking = { primary: false, consult: false };
    consultPickerOpen = false;
    consultFilter = '';
    // Transfer picker: 'warm' (consult) vs 'cold' (blind handoff), and the
    // selected target type tab. `transferNumber` backs the free-dial entry.
    transferMode = 'warm';
    transferTargetType = 'individual';
    transferNumber = '';
    // Non-null while a cold transfer shows its "Transferred to …" confirmation.
    transferConfirm = null;

    // Hold timer (tracked locally from when hold toggles on)
    _heldAt = null;
    holdElapsed = '00:00';
    _consultHeldAt = null;
    consultHeldElapsed = '00:00';

    // After-call wrap-up
    dispositions = DISPOSITIONS;
    disposition = '';
    wrapNotes = '';
    // AI-suggested notes (Einstein sparkle).
    notesLoading = false;
    notesAiSuggested = false;
    _noteTimer = null;

    // ACW auto-timeout countdown. `wrapTotal` grows when the rep extends so the
    // ring fill stays proportional (remaining / total). Reassigned each tick.
    wrapTotal = WRAP_SECONDS;
    wrapRemaining = WRAP_SECONDS;
    wrapExtends = 0; // how many times the rep has extended (capped at WRAP_MAX_EXTENDS)
    _wrapTimer = null;

    dialKeys = DIAL_KEYS;
    callerNumbers = CALLER_NUMBERS.map((n) => ({ ...n }));
    callerId = CALLER_NUMBERS.find((n) => n.claimed)?.number || '';
    dialed = '';
    contactFilter = '';

    voicemails = VOICEMAILS.map((v) => ({ ...v }));

    // Voicemail playback (simulated). `_activeVmId` is the voicemail loaded in
    // the scrubber (may be paused); `playingId` is set only while it advances.
    playingId = null;
    _activeVmId = null;
    vmProgress = 0;

    // Settings modal
    settingsOpen = false;
    settingsTab = 'features';
    cidCountryFilter = '';
    cidAreaFilter = '';
    features = {
        contacts: true,
        recent: true,
        voicemail: true,
        emergency: true,
        callContext: true,
        quality: true,
    };

    // Appearance: opt-in "Modern UI" liquid-glass theme. Seeded from the module
    // session preference so the choice is remembered across re-mounts.
    modernUi = modernUiSession;

    // When on, dial/accept auto-open the floating pop-out window (mirrored from store).
    autoPopout = false;

    // Phone (audio/device) settings tab state.
    browserNotify = true;
    region = 'US';
    audioConnState = 'idle'; // 'idle' | 'testing' | 'good' | 'poor'
    outputDevices = [];
    inputDevices = [];
    outputDeviceId = '';
    inputDeviceId = '';
    outputLevel = 0;
    inputLevel = 0;
    micTesting = false;
    shortcutsOpen = false;

    // Idle-state device tester (shown on the Ongoing tab when there's no call).
    testDevice = 'microphone'; // 'microphone' | 'speakers' | 'connection'
    testState = 'idle'; // 'idle' | 'testing' | 'good' | 'problem'
    testErrorCode = '';
    testCopied = false;

    // Non-reactive audio/device refs (not part of the reactive template surface).
    _audioCtx = null;
    _micStream = null;
    _analyser = null;
    _meterRaf = null;
    _outputAnim = null;
    _testAudioEl = null;
    _deviceChangeHandler = null;

    _startedAt = null;
    _prevPhase = 'idle';

    // Polite screen-reader announcements for call-phase changes. Kept off the
    // per-second timers so we don't flood the live region.
    _liveMsg = '';
    _liveToggle = false;

    // Overlay focus management (keypad / transfer picker / settings dialog).
    _returnFocusEl = null;
    _overlayOpenKey = null;

    connectedCallback() {
        this._unsub = subscribe((call) => {
            const prevHeld = this.held;
            const prevConsult = this.consult;
            const prevConsultActive = this.consultActive;
            const prevMerged = this.merged;
            const prevConnecting = this.connecting;
            this.phase = call.phase;
            this.direction = call.direction;
            this.connecting = call.connecting;
            this.autoPopout = call.autoPopout;
            this.panelOpen = call.panelOpen;
            this.status = call.status;
            this.minimized = call.minimized;
            this.popped = call.popped;
            this.customer = call.customer;
            this.muted = call.muted;
            this.held = call.held;
            this.recording = call.recording;
            this.consult = call.consult;
            this.consultActive = call.consultActive;
            this.merged = call.merged;
            this.participantMutes = call.participantMutes;
            this.position = call.position;
            this._startedAt = call.startedAt;

            // Jump to the Ongoing tab when a call becomes active; fall back to the
            // Dialpad only once the call is fully done (idle) so wrap-up stays visible.
            if (call.phase === 'active' && this._prevPhase !== 'active') {
                this.activeTab = 'ongoing';
                this.contextRemoved = false;
                this.contextCollapsed = false;
                this.showKeypad = false;
                this.dtmfSent = '';
                this.vmDropOpen = false;
                this.consultPickerOpen = false;
                this.consultFilter = '';
                this.transferConfirm = null;
                this.disposition = '';
                this.wrapNotes = '';
                this.notesAiSuggested = false;
                this.notesLoading = false;
                window.clearTimeout(this._noteTimer);
                this._confExtras = [];
                this._resetFlag();
            } else if (call.phase === 'idle' && this._prevPhase !== 'idle' && this.activeTab === 'ongoing') {
                this.activeTab = 'dialpad';
                this.showKeypad = false;
                this.dtmfSent = '';
                this.vmDropOpen = false;
                this.consultPickerOpen = false;
                this.consultFilter = '';
                this.transferConfirm = null;
                this._confExtras = [];
                this._resetFlag();
            }

            // Start the ACW countdown on entry to wrap-up; stop + clear on exit.
            if (call.phase === 'wrapup' && this._prevPhase !== 'wrapup') {
                if (this.isGa262) {
                    // 262 GA has no wrap-up screen: end immediately so the panel
                    // returns to the dialpad once the call finishes.
                    Promise.resolve().then(() => end());
                } else {
                    this._startWrapCountdown();
                }
            } else if (call.phase !== 'wrapup' && this._prevPhase === 'wrapup') {
                this._stopWrapCountdown();
            }

            // Announce phase transitions to assistive tech (the wrap-up start is
            // announced from _startWrapCountdown, and connecting has its own live
            // region, so both are omitted here to avoid double-speaking).
            if (call.phase !== this._prevPhase) {
                if (call.phase === 'incoming') {
                    this._announce(`Incoming call from ${this.customerName}`);
                } else if (call.phase === 'active' && !call.connecting) {
                    this._announce('Call connected');
                } else if (call.phase === 'missed') {
                    this._announce('Call missed');
                } else if (call.phase === 'idle' && this._prevPhase === 'active') {
                    this._announce('Call ended');
                }
            } else if (prevConnecting && !call.connecting && call.phase === 'active') {
                // Outbound call finished connecting.
                this._announce('Call connected');
            }
            this._prevPhase = call.phase;

            // Track how long the call has been on hold.
            if (this.held && !prevHeld) {
                this._heldAt = Date.now();
                if (call.phase === 'active') this._announce('Call on hold');
            } else if (!this.held) {
                if (prevHeld && call.phase === 'active') this._announce('Call resumed');
                this._heldAt = null;
            }
            this._syncHoldTimer();

            // Track how long the consult-held participant has been on hold.
            // Reset when a consult begins and on each swap (the held party changes).
            const consulting = this.consult && !this.merged;
            const wasConsulting = prevConsult && !prevMerged;
            if (consulting && (!wasConsulting || this.consultActive !== prevConsultActive)) {
                this._consultHeldAt = Date.now();
            } else if (!consulting) {
                this._consultHeldAt = null;
            }
            this._syncConsultHoldTimer();

            this._syncTimer();
            this._syncSpeakingTimer();
        });

        // Voicemail library (greetings + drop messages), shared with the modal.
        this._unsubVm = subscribeVoicemail((vm) => {
            this.vmGreetings = vm.greetings;
            this.vmDrops = vm.drops;
        });

        this._onDocClick = (e) => {
            // Work Mode Version 10 docks ui-softphone/ui-inbox-panel (light DOM)
            // inside ui-todo-list-strip, which is a regular (shadow DOM) LWC
            // component. Because this listener sits on `document`, outside the
            // shadow boundary, LWC's synthetic shadow retargets e.target to the
            // shadow host whenever the click originated inside that boundary —
            // so e.target.closest('[data-menu]') can never find the menu's own
            // [data-menu] ancestor, and a just-opened menu gets closed again in
            // the same tick. composedPath() exposes the real (un-retargeted)
            // path through open shadow trees, matching the same pattern
            // figmaWorkModeV2.js already uses for its own outside-click check.
            const path = typeof e.composedPath === 'function' ? e.composedPath() : [e.target];
            const insideMenu = path.some(
                (node) => node && node.nodeType === 1 && typeof node.matches === 'function' && node.matches('[data-menu]'),
            );
            if (!insideMenu) {
                this.statusMenuOpen = false;
                this.moreMenuOpen = false;
                this.contextMenuOpen = false;
                this.vmDropOpen = false;
                this.gaTypeOpen = false;
            }
        };
        document.addEventListener('click', this._onDocClick);

        this._onKeyDown = (e) => this._handleGlobalKey(e);
        document.addEventListener('keydown', this._onKeyDown);

        // Escape-to-close + Tab focus-trap for the open overlay. Registered in the
        // capture phase so it runs even when focus is inside an overlay input.
        this._onOverlayKey = (e) => this._handleOverlayKey(e);
        document.addEventListener('keydown', this._onOverlayKey, true);
    }

    disconnectedCallback() {
        this._unsub?.();
        this._unsubVm?.();
        window.clearTimeout(this._transferTimer);
        window.clearTimeout(this._flagTimer);
        window.clearTimeout(this._previewDialTimer);
        document.removeEventListener('click', this._onDocClick);
        document.removeEventListener('keydown', this._onKeyDown);
        document.removeEventListener('keydown', this._onOverlayKey, true);
        window.clearInterval(this._timer);
        window.clearInterval(this._holdTimer);
        window.clearInterval(this._consultHoldTimer);
        window.clearTimeout(this._speakingTimer);
        window.clearInterval(this._vmTimer);
        window.clearInterval(this._wrapTimer);
        window.removeEventListener('pointermove', this._onMove);
        window.removeEventListener('pointerup', this._onUp);
        this._stopAudioProbes();
    }

    /* ---- surface visibility ---- */
    get showPanel() {
        // Embedded in an outer shell (262 Inbox panel): the shell controls
        // visibility, so always render the panel body.
        return this.embedded || (this.panelOpen && !this.minimized);
    }

    get showPill() {
        return this.minimized && this.phase === 'active';
    }

    /* ---- appearance (Modern UI theme) ---- */
    get is262() {
        return this.theme === '262';
    }

    /** 262 GA uses the streamlined New Call / Transfer picker (list + keypad). */
    get isGa262() {
        return this.version === '262ga';
    }

    /** GA (262ga) drops the caller-ID selector; every other version keeps it. */
    get showCallerId() {
        return !this.isGa262;
    }

    /** Hide the softphone's own header/status when an outer shell provides them. */
    get showChrome() {
        return !this.embedded;
    }

    get panelClass() {
        // 262 layers on top of the Modern light theme so shared surfaces
        // (search, contacts, recent, voicemail) stay legible on the white panel.
        const light = this.modernUi || this.is262;
        return `sp-panel${light ? ' sp-panel--modern' : ''}${this.is262 ? ' sp-panel--262' : ''}${this.docked ? ' sp-panel--docked' : ''}${this.embedded ? ' sp-panel--embedded' : ''}`;
    }
    get pillClass() {
        return `sp-pill${this.modernUi ? ' sp-pill--modern' : ''}`;
    }
    get settingsModalClass() {
        return `sp-modal${this.modernUi ? ' sp-modal--modern' : ''}${this.docked ? ' sp-modal--docked' : ''}`;
    }
    get modernSwitchClass() {
        return `sp-switch${this.modernUi ? ' sp-switch--on' : ''}`;
    }
    get autoPopoutSwitchClass() {
        return `sp-switch${this.autoPopout ? ' sp-switch--on' : ''}`;
    }

    /* ================= 262 version helpers ================= */

    // Custom caller-ID dropdown (replaces the native <select> for 262).
    cid262Open = false;
    gaTypeOpen = false;

    get callerId262Label() {
        const sel = this.callerNumbers.find((n) => n.number === this.callerId);
        return sel ? `My Caller ID: ${sel.number} | ${sel.label}` : 'My Caller ID';
    }
    get callerId262Options() {
        const def = this.callerNumbers.find((n) => n.claimed)?.number;
        return this.callerNumbers
            .filter((n) => n.claimed)
            .map((n) => ({
                value: n.number,
                label: `${n.number} | ${n.label}`,
                isDefault: n.number === def,
                selected: n.number === this.callerId,
                itemClass: `sp-262cid__item${n.number === this.callerId ? ' is-selected' : ''}`,
            }));
    }
    toggleCid262() {
        this.cid262Open = !this.cid262Open;
    }
    handleSelectCid262(e) {
        const v = e.currentTarget.dataset.value;
        if (v) this.callerId = v;
        this.cid262Open = false;
    }
    handleManageCallerIds() {
        this.cid262Open = false;
        // Embedded in the 262 inbox panel: open that panel's settings modal on the
        // Caller ID tab instead of the softphone's own (dark) settings modal.
        if (this.embedded) {
            this.dispatchEvent(
                new CustomEvent('opencallsettings', {
                    detail: { tab: 'callerid' },
                    bubbles: true,
                    composed: true,
                }),
            );
            return;
        }
        this.handleOpenSettings();
        this.settingsTab = 'callerid';
    }

    // 262 dialpad keys carry the classic phone letters beneath each digit.
    get dialKeys262() {
        return KEYPAD_KEYS;
    }

    // 262 Ongoing card view (active + optional held card).
    get show262HeldCard() {
        return this.isConsulting;
    }
    get card262ActiveName() {
        return this.activeParticipant?.name || 'Unknown';
    }
    get card262ActiveDir() {
        if (this.isConsulting) return 'Outbound';
        return this.isOutbound ? 'Outbound' : 'Inbound';
    }
    get card262ActiveMeta() {
        // Show "Connecting…" in place of the timer until the far end connects.
        const tail = this.isConnecting ? 'Connecting\u2026' : this.elapsed;
        return `Phone \u00b7 ${this.card262ActiveDir} \u00b7 ${tail}`;
    }
    get card262ActiveOnHold() {
        return this.held && !this.isConsulting;
    }
    get card262HoldClass() {
        return `sp-262cardctrl${this.card262ActiveOnHold ? ' is-on' : ''}`;
    }
    get card262HeldName() {
        return this.heldName;
    }
    get card262HeldMeta() {
        const dir = this.isOutbound ? 'Outbound' : 'Inbound';
        return `Phone \u00b7 ${dir} \u00b7 ${this.consultHeldElapsed}`;
    }

    /* ---- 262 conference / call group view ---- */
    _group262Collapsed = false;
    // Additional legs merged into the conference beyond the primary + first
    // consult (which the store tracks). Keeps the call group scalable to N.
    _confExtras = [];
    get card262GroupCount() {
        // Everyone on the bridge: the agent + each remote participant.
        return this.conferenceParticipants.length + this._confExtras.length + 1;
    }
    get card262GroupTitle() {
        return `Call Group (${this.card262GroupCount})`;
    }
    get group262Collapsed() {
        return this._group262Collapsed;
    }
    get group262Expanded() {
        return !this._group262Collapsed;
    }
    get group262ToggleIcon() {
        return this._group262Collapsed ? 'utility:chevronright' : 'utility:chevrondown';
    }
    get group262ToggleLabel() {
        return this._group262Collapsed ? 'Expand participants' : 'Collapse participants';
    }
    get conference262Participants() {
        const dir = this.isOutbound ? 'Outbound' : 'Inbound';
        const timers = { primary: this.elapsed, consult: this.consultHeldElapsed };
        const base = this.conferenceParticipants.map((p) => ({
            ...p,
            meta: `${timers[p.key] || this.elapsed} \u00b7 ${dir}`,
        }));
        const extras = this._confExtras.map((p) => ({
            key: p.key,
            name: p.name,
            muted: p.muted,
            muteLabel: p.muted ? 'Muted' : 'Mute',
            meta: `00:00 \u00b7 ${dir}`,
        }));
        const inbound = !this.isOutbound;
        return [...base, ...extras].map((p) => {
            const isCustomer = p.key === 'primary';
            const isConsult = p.key === 'consult';
            // On an inbound customer call the agent can't mute or remove the
            // customer, and the consult leg can only be muted (not removed).
            const canMute = !(inbound && isCustomer);
            const canRemove = !(inbound && (isCustomer || isConsult));
            return {
                ...p,
                removeLabel: `Remove ${p.name}`,
                ctrlMuteClass: `sp-262party__btn sp-262party__btn--mute${p.muted ? ' is-on' : ''}`,
                canMute,
                canRemove,
                showCtrl: canMute || canRemove,
            };
        });
    }
    handleToggleGroup262() {
        this._group262Collapsed = !this._group262Collapsed;
    }
    /** 262 conference: mute a leg (store-tracked or a locally-added extra). */
    handleConfMute262(e) {
        const key = e.currentTarget.dataset.key;
        if (key.startsWith('extra-')) {
            this._confExtras = this._confExtras.map((p) =>
                p.key === key ? { ...p, muted: !p.muted } : p,
            );
        } else {
            toggleParticipantMute(key);
        }
    }
    /** 262 conference: drop a single leg. Extras are removed locally; the
     *  consult leg reverts to a 1:1 call; the primary leg ends the call. */
    handleRemoveParticipant(e) {
        const key = e.currentTarget.dataset.key;
        if (key.startsWith('extra-')) {
            this._confExtras = this._confExtras.filter((p) => p.key !== key);
        } else if (key === 'consult') {
            cancelConsult();
        } else {
            hangUp();
        }
    }

    // 262 bottom action grid.
    get merge262Disabled() {
        return !this.isConsulting;
    }
    get mute262Class() {
        return `slds-button slds-button_neutral sp-262act${this.muted ? ' sp-262act--on' : ''}`;
    }

    // 262 split End button shows the voicemail-drop caret only for outbound calls.
    get show262EndSplit() {
        return this.isOutbound && !this.isMerged;
    }

    /** Ordered list of currently visible tab keys (drives the sliding indicator). */
    get visibleTabKeys() {
        const keys = ['dialpad'];
        if (this.showContactsTab) keys.push('contacts');
        keys.push('ongoing');
        if (this.showRecentTab) keys.push('recent');
        if (this.showVoicemailTab) keys.push('voicemails');
        return keys;
    }

    /** CSS vars for the liquid sliding tab indicator (Modern UI only). */
    get tabSliderStyle() {
        const keys = this.visibleTabKeys;
        const idx = Math.max(0, keys.indexOf(this.activeTab));
        return `--sp-tab-count:${keys.length}; --sp-tab-index:${idx};`;
    }

    /* ---- presence status ---- */
    get currentStatus() {
        return PRESENCE_OPTIONS.find((o) => o.value === this.status) || PRESENCE_OPTIONS[0];
    }

    get statusLabel() {
        return this.currentStatus.label;
    }

    get statusDotClass() {
        return `sp-dot ${this.currentStatus.dotClass}`;
    }

    get presenceOptions() {
        return PRESENCE_OPTIONS.map((o) => ({
            value: o.value,
            label: o.label,
            cls: `sp-dot ${o.dotClass}`,
            itemCls: `sp-status__item${o.value === this.status ? ' sp-status__item--active' : ''}`,
        }));
    }

    /* ---- tabs ---- */
    get showTabs() {
        return !this.hideTabs;
    }
    get isDialpadTab() {
        return this.activeTab === 'dialpad';
    }
    get isContactsTab() {
        return this.activeTab === 'contacts';
    }
    get isOngoingTab() {
        return this.activeTab === 'ongoing';
    }
    get isRecentTab() {
        return this.activeTab === 'recent';
    }
    get isVoicemailsTab() {
        return this.activeTab === 'voicemails';
    }

    /** Live badge on the Ongoing tab while a call runs and the rep is elsewhere. */
    get showOngoingBadge() {
        return this.phase === 'active' && this.activeTab !== 'ongoing';
    }

    /* ---- feature-gated tab visibility ---- */
    get showContactsTab() {
        return this.features.contacts;
    }
    get showRecentTab() {
        return this.features.recent;
    }
    get showVoicemailTab() {
        return this.features.voicemail;
    }
    get showEmergency() {
        return this.features.emergency && !this.isGa262;
    }
    get showQuality() {
        return this.features.quality && !this.isConnecting;
    }

    get dialpadTabClass() {
        return this._tabClass('dialpad');
    }
    get contactsTabClass() {
        return this._tabClass('contacts');
    }
    get ongoingTabClass() {
        return this._tabClass('ongoing');
    }
    get recentTabClass() {
        return this._tabClass('recent');
    }
    get voicemailsTabClass() {
        return this._tabClass('voicemails');
    }

    _tabClass(id) {
        return `sp-tab${this.activeTab === id ? ' sp-tab--active' : ''}`;
    }

    /** id of the currently-selected tab button (for aria-labelledby on the panel). */
    get activeTabId() {
        return `sp-tab-${this.activeTab}`;
    }

    // Roving tabindex: only the selected tab is in the tab order (0); the rest are
    // reachable via arrow keys (-1), per the WAI-ARIA tabs pattern.
    get dialpadTabIndex() {
        return this.isDialpadTab ? '0' : '-1';
    }
    get contactsTabIndex() {
        return this.isContactsTab ? '0' : '-1';
    }
    get ongoingTabIndex() {
        return this.isOngoingTab ? '0' : '-1';
    }
    get recentTabIndex() {
        return this.isRecentTab ? '0' : '-1';
    }
    get voicemailsTabIndex() {
        return this.isVoicemailsTab ? '0' : '-1';
    }

    /** Visible tabs, in DOM order — drives arrow-key navigation. */
    get _visibleTabs() {
        const tabs = ['dialpad'];
        if (this.showContactsTab) tabs.push('contacts');
        tabs.push('ongoing');
        if (this.showRecentTab) tabs.push('recent');
        if (this.showVoicemailTab) tabs.push('voicemails');
        return tabs;
    }

    handleTab(e) {
        this.activeTab = e.currentTarget.dataset.tab;
    }

    /** 262 "New Call": open the contact picker (like warm transfer) to dial a new leg. */
    handleNewCall262() {
        this._openTransferPicker('newcall');
    }

    /** Left/Right/Home/End move + activate the tab (selection follows focus). */
    handleTabKeydown(e) {
        const nav = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
        if (!nav.includes(e.key)) return;
        e.preventDefault();
        const order = this._visibleTabs;
        let idx = order.indexOf(e.currentTarget.dataset.tab);
        if (idx === -1) return;
        if (e.key === 'ArrowLeft') idx = (idx - 1 + order.length) % order.length;
        else if (e.key === 'ArrowRight') idx = (idx + 1) % order.length;
        else if (e.key === 'Home') idx = 0;
        else idx = order.length - 1;
        const next = order[idx];
        this.activeTab = next;
        requestAnimationFrame(() => {
            this.querySelector(`.sp-tabs [data-tab="${next}"]`)?.focus();
        });
    }

    get liveMessage() {
        return this._liveMsg;
    }

    /**
     * Push a message to the polite live region. A trailing zero-width space is
     * toggled so that repeating the same phrase still re-announces.
     */
    _announce(msg) {
        this._liveToggle = !this._liveToggle;
        this._liveMsg = this._liveToggle ? msg : `${msg}\u200B`;
    }

    /* ---- Overlay focus management (keypad / transfer picker / settings) ---- */

    /**
     * The currently-open modal-like overlay, if any. Settings is a true dialog
     * and takes precedence; the transfer picker and in-call keypad are panel
     * overlays. Returns the container selector and a close callback.
     */
    get _openOverlay() {
        if (this.settingsOpen) return { key: 'settings', sel: '.sp-modal__dialog', close: () => this.handleCloseSettings() };
        if (this.consultPickerOpen) return { key: 'transfer', sel: '.sp-consult', close: () => this.handleCancelConsult() };
        if (this.showKeypad) return { key: 'keypad', sel: '.sp-keypad-full', close: () => this.handleCloseKeypad() };
        return null;
    }

    _focusables(container) {
        if (!container) return [];
        const sel = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
        return Array.from(container.querySelectorAll(sel)).filter((el) => el.getClientRects().length > 0);
    }

    /**
     * Move focus into an overlay when it opens and restore it to the trigger when
     * it closes. Guarded on the open-key transition so ordinary re-renders (e.g.
     * the per-second timer) never steal focus.
     */
    renderedCallback() {
        const open = this._openOverlay;
        const key = open ? open.key : null;
        if (key === this._overlayOpenKey) return;

        if (key) {
            if (!this._overlayOpenKey) this._returnFocusEl = document.activeElement;
            this._overlayOpenKey = key;
            const container = this.querySelector(open.sel);
            const focusables = this._focusables(container);
            (focusables[0] || container)?.focus?.();
        } else {
            this._overlayOpenKey = null;
            const el = this._returnFocusEl;
            this._returnFocusEl = null;
            if (el && document.contains(el)) el.focus?.();
        }
    }

    _handleOverlayKey(e) {
        const open = this._openOverlay;
        if (!open) return;
        if (e.key === 'Escape') {
            e.preventDefault();
            open.close();
            return;
        }
        if (e.key !== 'Tab') return;
        const container = this.querySelector(open.sel);
        const focusables = this._focusables(container);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        if (!container.contains(active)) {
            e.preventDefault();
            first.focus();
        } else if (e.shiftKey && active === first) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && active === last) {
            e.preventDefault();
            first.focus();
        }
    }

    /* ---- dialpad ---- */
    get dialedDisplay() {
        return this.dialed || 'Enter a number';
    }

    get dialedPlaceholder() {
        return this.dialed ? 'sp-dialpad__number' : 'sp-dialpad__number sp-dialpad__number--empty';
    }

    get canCall() {
        return this.dialed.trim().length > 0;
    }

    get callBtnClass() {
        return `sp-dialpad__call${this.canCall ? '' : ' sp-dialpad__call--disabled'}`;
    }

    get callDisabled() {
        return !this.canCall;
    }

    handlePressKey(e) {
        // Long-press already inserted the alternate symbol (e.g. * -> +); skip the tap.
        if (this._longPressFired) {
            this._longPressFired = false;
            return;
        }
        if (this.dialed.length >= MAX_DIAL_LEN) return;
        this.dialed += e.currentTarget.dataset.key;
    }

    /** Start the long-press timer for keys with a `data-long` alternate symbol. */
    handleKeyPointerDown(e) {
        this._longPressFired = false;
        const alt = e.currentTarget.dataset.long;
        if (!alt) return;
        window.clearTimeout(this._longPressTimer);
        this._longPressTimer = window.setTimeout(() => {
            this._longPressFired = true;
            if (this.dialed.length < MAX_DIAL_LEN) this.dialed += alt;
        }, 450);
    }

    /** Cancel a pending long-press when the key is released or the pointer leaves. */
    handleKeyPointerUp() {
        window.clearTimeout(this._longPressTimer);
        this._longPressTimer = null;
    }

    handleDeleteKey() {
        this.dialed = this.dialed.slice(0, -1);
    }

    /** Only digits and the keypad symbols are valid phone input (no letters). */
    _sanitizeDial(value) {
        return (value || '').replace(/[^0-9*#+]/g, '');
    }

    handleDialedInput(e) {
        const clean = this._sanitizeDial(e.target.value).slice(0, MAX_DIAL_LEN);
        this.dialed = clean;
        if (e.target.value !== clean) e.target.value = clean;
    }

    handleDtmfInput(e) {
        const clean = this._sanitizeDial(e.target.value);
        this.dtmfSent = clean;
        if (e.target.value !== clean) e.target.value = clean;
    }

    /**
     * Map the physical keyboard onto whichever pad is visible: the in-call DTMF
     * keypad when it's open, otherwise the Dialpad tab. Typing inside any text
     * field (search, notes, or the editable displays themselves) is left alone.
     */
    _handleGlobalKey(e) {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        if (e.target.closest && e.target.closest('input, textarea, select')) return;

        let target = null;
        if (this.showKeypad) target = 'dtmf';
        else if (this.showPanel && this.activeTab === 'dialpad') target = 'dial';
        if (!target) return;

        const k = e.key;
        if (k === 'Backspace') {
            if (target === 'dtmf') this.dtmfSent = this.dtmfSent.slice(0, -1);
            else this.dialed = this.dialed.slice(0, -1);
            e.preventDefault();
            return;
        }
        if (target === 'dial' && k === 'Enter') {
            if (this.canCall) this.handlePlaceCall();
            e.preventDefault();
            return;
        }
        if (/^[0-9*#+]$/.test(k)) {
            if (target === 'dtmf') this.dtmfSent += k;
            else if (this.dialed.length < MAX_DIAL_LEN) this.dialed += k;
            e.preventDefault();
        }
    }

    /** Claimed numbers, shown in the dialpad caller-ID dropdown as "Caller ID: <number>". */
    get callerIdOptions() {
        return this.callerNumbers
            .filter((n) => n.claimed)
            .map((n) => ({ value: n.number, label: `Caller ID: ${n.number}` }));
    }

    handleSelectCallerId(e) {
        this.callerId = e.target.value;
    }

    handlePlaceCall() {
        if (!this.canCall) return;
        dial(this.dialed, this.callerId);
        this.dialed = '';
    }

    handleEmergency() {
        dial('911', this.callerId);
    }

    /* ---- contacts ---- */
    get contacts() {
        return CONTACTS.map((c) => ({ ...c, initials: initialsOf(c.name) }));
    }

    get filteredContacts() {
        const q = this.contactFilter.trim().toLowerCase();
        const list = q
            ? this.contacts.filter((c) => c.name.toLowerCase().includes(q) || c.number.includes(q))
            : this.contacts;
        return list.map((c) => ({ ...c, callLabel: `Call ${c.name}` }));
    }

    handleFilter(e) {
        this.contactFilter = e.target.value;
    }

    handleCallContact(e) {
        const { number, name } = e.currentTarget.dataset;
        dial(number, this.callerId, name);
    }

    /* ---- recent + voicemails ---- */
    get recentCalls() {
        return RECENT_CALLS.map((r) => ({ ...r, callbackLabel: `Call back ${r.name}` }));
    }

    get hasRecent() {
        return this.recentCalls.length > 0;
    }

    get hasVoicemails() {
        return this.voicemails.length > 0;
    }

    get voicemailRows() {
        return this.voicemails.map((v) => {
            const active = this._activeVmId === v.id;
            const playing = this.playingId === v.id;
            const pct = active ? this.vmProgress : 0;
            const durSecs = this._parseDur(v.duration);
            const curSecs = Math.round((pct / 100) * durSecs);
            const curTime = this._fmtDur(curSecs);
            return {
                ...v,
                playing,
                active,
                pct,
                playIcon: playing ? 'utility:pause' : 'utility:play',
                playLabel: playing ? `Pause voicemail from ${v.name}` : `Play voicemail from ${v.name}`,
                callbackLabel: `Call back ${v.name}`,
                seekLabel: `Seek within voicemail from ${v.name}`,
                fillStyle: `width:${pct}%;`,
                thumbStyle: `left:${pct}%;`,
                scrubClass: active ? 'sp-vm__scrub is-active' : 'sp-vm__scrub',
                curTime,
                curLabel: `${curTime} of ${v.duration}`,
            };
        });
    }

    _parseDur(str) {
        if (!str) return 0;
        const parts = String(str).split(':').map((n) => parseInt(n, 10) || 0);
        return parts.length === 2 ? parts[0] * 60 + parts[1] : parts[0];
    }
    _fmtDur(secs) {
        const s = Math.max(0, Math.round(secs));
        const m = Math.floor(s / 60);
        const r = s % 60;
        return `${m}:${String(r).padStart(2, '0')}`;
    }

    _startVmTimer() {
        window.clearInterval(this._vmTimer);
        this._vmTimer = window.setInterval(() => {
            this.vmProgress += 2;
            if (this.vmProgress >= 100) {
                window.clearInterval(this._vmTimer);
                this.vmProgress = 100;
                this.playingId = null;
            }
        }, 120);
    }

    handlePlayVoicemail(e) {
        const id = e.currentTarget.dataset.id;
        if (this.playingId === id) {
            // Pause but keep the current position so play resumes from here.
            window.clearInterval(this._vmTimer);
            this.playingId = null;
            return;
        }
        // Fresh voicemail (or replay after it finished) starts from the top.
        if (this._activeVmId !== id || this.vmProgress >= 100) {
            this.vmProgress = 0;
        }
        this._activeVmId = id;
        this.playingId = id;
        this._startVmTimer();
    }

    /* ---- Scrub / seek ---- */
    handleScrubDown(e) {
        const el = e.currentTarget;
        const id = el.dataset.id;
        this._activeVmId = id;
        this.playingId = id;
        try {
            el.setPointerCapture(e.pointerId);
        } catch {
            /* older browsers */
        }
        // Pause the auto-advance while the user drags so the fill tracks the pointer.
        window.clearInterval(this._vmTimer);
        this._seekFromEvent(el, e.clientX);
        this._onScrubMove = (ev) => this._seekFromEvent(el, ev.clientX);
        this._onScrubUp = () => {
            window.removeEventListener('pointermove', this._onScrubMove);
            window.removeEventListener('pointerup', this._onScrubUp);
            // Resume playback from the chosen spot.
            if (this.vmProgress < 100) {
                this.playingId = id;
                this._startVmTimer();
            } else {
                this.playingId = null;
            }
        };
        window.addEventListener('pointermove', this._onScrubMove);
        window.addEventListener('pointerup', this._onScrubUp);
        e.preventDefault();
    }
    _seekFromEvent(el, clientX) {
        const rect = el.getBoundingClientRect();
        if (!rect.width) return;
        let pct = ((clientX - rect.left) / rect.width) * 100;
        pct = Math.max(0, Math.min(100, pct));
        this.vmProgress = Math.round(pct);
    }
    handleScrubKey(e) {
        const id = e.currentTarget.dataset.id;
        let pct = this._activeVmId === id ? this.vmProgress : 0;
        let handled = true;
        switch (e.key) {
            case 'ArrowRight':
            case 'ArrowUp':
                pct = Math.min(100, pct + 5);
                break;
            case 'ArrowLeft':
            case 'ArrowDown':
                pct = Math.max(0, pct - 5);
                break;
            case 'Home':
                pct = 0;
                break;
            case 'End':
                pct = 100;
                break;
            default:
                handled = false;
        }
        if (!handled) return;
        e.preventDefault();
        this._activeVmId = id;
        this.vmProgress = pct;
    }

    handleCallRow(e) {
        const { number, name } = e.currentTarget.dataset;
        dial(number, this.callerId, name || '');
    }

    /* ---- ongoing call ---- */
    get customerName() {
        if (this.isMerged) return 'Conference · 2 people';
        const p = this.activeParticipant;
        return p?.name ? p.name : 'Unknown';
    }

    get customerNumber() {
        // While merged, the per-participant badges carry the names, so the
        // sub-line is blanked to avoid duplicating them under the title.
        if (this.isMerged) return '';
        const p = this.activeParticipant;
        return (p?.number ?? '').split('·')[0].trim();
    }

    get customerCompany() {
        if (this.isMerged) return '';
        return this.activeParticipant?.company ?? '';
    }

    /* ---- warm transfer / consult ---- */
    get isConsulting() {
        return !!this.consult && !this.merged;
    }

    get isMerged() {
        return this.merged;
    }

    // Only surface the "locked in a conference" tooltip while actually merged.
    get conferenceLockTitle() {
        return this.merged ? 'Not available in a conference' : '';
    }

    /** The leg that is currently live (primary, or the consult when swapped in). */
    get activeParticipant() {
        if (this.consult && this.consultActive) return this.consult;
        return this.customer;
    }

    /** The leg currently on hold during a consult (null when not consulting). */
    get heldParticipant() {
        if (!this.consult) return null;
        return this.consultActive ? this.customer : this.consult;
    }

    get heldName() {
        return this.heldParticipant?.name || 'Unknown';
    }

    get heldNumber() {
        return (this.heldParticipant?.number ?? '').split('·')[0].trim();
    }

    get heldInitials() {
        return initialsOf(this.heldParticipant?.name);
    }

    /** Both names shown as the conference sub-line once merged. */
    get conferenceMembers() {
        const a = this.customer?.name || 'Unknown';
        const b = this.consult?.name || 'Unknown';
        return `${a} & ${b}`;
    }

    /** Merge replaces the Hold control while a consult is in progress. */
    get showMergeButton() {
        return this.isConsulting;
    }

    /**
     * The two remote legs in a conference, each with its own mute state so the
     * rep can silence one party without dropping the other.
     */
    get conferenceParticipants() {
        const mutes = this.participantMutes || { primary: false, consult: false };
        return [
            { key: 'primary', name: this.customer?.name || 'Unknown', muted: mutes.primary },
            { key: 'consult', name: this.consult?.name || 'Unknown', muted: mutes.consult },
        ].map((p) => ({
            ...p,
            initials: initialsOf(p.name),
            // muteLabel is retained for aria-label/title only (no visible text).
            muteLabel: p.muted ? 'Muted' : 'Mute',
            muteClass: `sp__party-mute${p.muted ? ' sp__party-mute--on' : ''}`,
            // A muted leg can never be "speaking".
            speaking: !p.muted && !!this._speaking?.[p.key],
        }));
    }

    /* ---- transfer picker (cold + warm) ---- */
    get transferTitle() {
        if (this.transferMode === 'newcall') return 'New call';
        return this.transferMode === 'cold' ? 'Transfer' : 'Warm transfer';
    }

    /** Action label on each target row / the number button, per entry mode. */
    get transferActionLabel() {
        if (this.transferMode === 'newcall') return 'Call';
        return this.transferMode === 'cold' ? 'Transfer' : 'Consult';
    }

    get transferActionIcon() {
        return this.transferMode === 'cold' ? 'utility:forward' : 'utility:call';
    }

    get transferTypeTabs() {
        return TRANSFER_TYPES.map((t) => ({
            ...t,
            id: `sp-ttype-${t.key}`,
            cssClass: `sp-consult__type${this.transferTargetType === t.key ? ' sp-consult__type--active' : ''}`,
            selected: this.transferTargetType === t.key,
            tabindex: this.transferTargetType === t.key ? '0' : '-1',
        }));
    }

    /** id of the selected transfer-type tab (for aria-labelledby on its panel). */
    get transferTypeActiveId() {
        return `sp-ttype-${this.transferTargetType}`;
    }

    /** Arrow-key navigation for the transfer target-type tabs. */
    handleTransferTypeKeydown(e) {
        const nav = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
        if (!nav.includes(e.key)) return;
        e.preventDefault();
        const order = TRANSFER_TYPES.map((t) => t.key);
        let idx = order.indexOf(e.currentTarget.dataset.type);
        if (idx === -1) return;
        if (e.key === 'ArrowLeft') idx = (idx - 1 + order.length) % order.length;
        else if (e.key === 'ArrowRight') idx = (idx + 1) % order.length;
        else if (e.key === 'Home') idx = 0;
        else idx = order.length - 1;
        const next = order[idx];
        this.transferTargetType = next;
        this.consultFilter = '';
        requestAnimationFrame(() => {
            this.querySelector(`.sp-consult__types [data-type="${next}"]`)?.focus();
        });
    }

    get isTransferNumber() {
        return this.transferTargetType === 'number';
    }

    get transferSearchPlaceholder() {
        switch (this.transferTargetType) {
            case 'queue':
                return 'Search queues';
            case 'flow':
                return 'Search flows';
            default:
                return 'Search people';
        }
    }

    /** Raw list for the active target type (individuals/queues/flows). */
    _transferSourceList() {
        switch (this.transferTargetType) {
            case 'queue':
                return QUEUES;
            case 'flow':
                return FLOWS;
            default:
                return CONTACTS;
        }
    }

    /** Filtered, decorated rows for the current target type. */
    get transferItems() {
        const q = this.consultFilter.trim().toLowerCase();
        const list = this._transferSourceList().map((c) => ({ ...c, initials: initialsOf(c.name) }));
        if (!q) return list;
        return list.filter(
            (c) => c.name.toLowerCase().includes(q) || String(c.number).toLowerCase().includes(q)
        );
    }

    get hasTransferItems() {
        return this.transferItems.length > 0;
    }

    get canTransferNumber() {
        return this.transferNumber.trim().length > 0;
    }

    get transferNumberDisabled() {
        return !this.canTransferNumber;
    }

    get transferNumberBtnClass() {
        return `sp-consult__dial-btn${this.canTransferNumber ? '' : ' sp-consult__dial-btn--disabled'}`;
    }

    get transferConfirmName() {
        return this.transferConfirm?.name || '';
    }

    get callSummary() {
        return this.customer?.summary ?? '';
    }

    get isActive() {
        return this.phase === 'active';
    }

    /** Outbound call still being placed (ringing the far end / before it connects). */
    get isConnecting() {
        return this.phase === 'active' && this.connecting;
    }

    /* ---- controls that need a live media session are disabled while connecting ---- */
    get muteDisabled() {
        return this.isConnecting;
    }
    get holdDisabled() {
        return this.isConnecting || this.isMerged;
    }
    get keypadDisabled() {
        return this.isConnecting;
    }
    get transferDisabled() {
        return this.isConnecting || this.isMerged;
    }
    get vmDropDisabled() {
        return this.isConnecting || this.isMerged;
    }
    get recordDisabled() {
        return this.isConnecting;
    }
    get moreDisabled() {
        return this.isConnecting;
    }

    get isWrapup() {
        return this.phase === 'wrapup';
    }

    get canSaveWrapup() {
        return this.disposition.trim().length > 0;
    }

    /** Remaining ACW time as m:ss (minutes not zero-padded, e.g. "2:00"). */
    get wrapTimeLabel() {
        const s = Math.max(0, this.wrapRemaining);
        const mm = Math.floor(s / 60);
        const ss = String(s % 60).padStart(2, '0');
        return `${mm}:${ss}`;
    }

    /** Full circumference for the SVG ring's dash array. */
    get wrapRingCircumference() {
        return WRAP_RING_CIRCUMFERENCE;
    }

    /** Dash offset that depletes the ring as time runs out (fill = remaining/total). */
    get wrapRingStyle() {
        const ratio = this.wrapTotal > 0 ? Math.max(0, this.wrapRemaining) / this.wrapTotal : 0;
        const offset = WRAP_RING_CIRCUMFERENCE * (1 - ratio);
        return `stroke-dasharray: ${WRAP_RING_CIRCUMFERENCE}; stroke-dashoffset: ${offset};`;
    }

    /** Shift to the urgent (amber/red) palette in the final stretch. */
    get wrapTimerClass() {
        return `sp-wrapup__timer${this.wrapRemaining <= 30 ? ' sp-wrapup__timer--urgent' : ''}`;
    }

    /** The rep may only extend ACW twice (+60s total). */
    get extendDisabled() {
        return this.wrapExtends >= WRAP_MAX_EXTENDS;
    }
    get extendClass() {
        return `sp-wrapup__extend${this.extendDisabled ? ' sp-wrapup__extend--disabled' : ''}`;
    }

    get saveWrapupClass() {
        return `sp-wrapup__save${this.canSaveWrapup ? '' : ' sp-wrapup__save--disabled'}`;
    }

    get saveDisabled() {
        return !this.canSaveWrapup;
    }

    get recordingLabel() {
        return this.recording ? 'Recording' : 'Recording paused';
    }

    get recordingClass() {
        return `sp__rec${this.recording ? ' sp__rec--on' : ''}`;
    }

    // Recording pauses while a call is on hold, so hide the indicator then.
    // Also hidden while connecting (no media session yet).
    get showRecordingStatus() {
        return !this.held && !this.isConnecting;
    }

    get muteClass() {
        return `sp__ctrl${this.muted ? ' sp__ctrl--on' : ''}`;
    }

    get holdClass() {
        return `sp__ctrl${this.held ? ' sp__ctrl--on' : ''}`;
    }

    get pillMuteClass() {
        return `sp-pill__btn${this.muted ? ' sp-pill__btn--on' : ''}`;
    }

    get pillHoldClass() {
        return `sp-pill__btn${this.held ? ' sp-pill__btn--on' : ''}`;
    }

    get muteLabel() {
        return this.muted ? 'Unmute' : 'Mute';
    }

    get holdLabel() {
        return this.held ? 'Resume' : 'Hold';
    }

    get recordMenuLabel() {
        return this.recording ? 'Stop recording' : 'Record';
    }

    /* ---- context-aware 6th control (VM drop on outbound, Record on inbound) ---- */
    get isOutbound() {
        return this.direction === 'outbound';
    }

    /** Show the "Outbound call" direction status under the name (not in a conference). */
    get isOutboundActive() {
        return this.isOutbound && !this.isMerged;
    }
    get recCtrlClass() {
        return `sp__ctrl${this.recording ? ' sp__ctrl--on' : ''}`;
    }
    get recCtrlLabel() {
        return this.recording ? 'Stop' : 'Record';
    }
    get recCtrlIcon() {
        return this.recording ? 'utility:stop' : 'utility:record';
    }

    /* ---- supervisor flag (inbound) ---- */
    get flagCtrlClass() {
        return `sp__ctrl${this.flagRaised ? ' sp__ctrl--flag-on' : ''}`;
    }
    get flagCtrlLabel() {
        return this.flagRaised ? 'Lower flag' : 'Flag';
    }

    /** Chat replaces the call context while a flag is raised. */
    get showSupervisorChat() {
        return this.flagRaised;
    }

    get supervisorChatMessages() {
        return this.supervisorMsgs.map((m) => ({
            ...m,
            rowClass: `sp-superchat__row sp-superchat__row--${m.from}`,
            bubbleClass: `sp-superchat__bubble sp-superchat__bubble--${m.from}`,
            isSystem: m.from === 'system',
        }));
    }

    get flagSendDisabled() {
        return !this.flagInput.trim();
    }

    handleToggleFlag() {
        if (this.flagRaised) {
            this._lowerFlag();
        } else {
            this._raiseFlag();
        }
    }

    _raiseFlag() {
        this.flagRaised = true;
        this.contextMenuOpen = false;
        this.moreMenuOpen = false;
        if (!this.supervisorMsgs.length) {
            this.supervisorMsgs = [
                {
                    id: `f${Date.now()}`,
                    from: 'system',
                    text: 'Flag raised — a supervisor has been notified.',
                    time: this._chatTime(),
                },
            ];
            window.clearTimeout(this._flagTimer);
            this._flagTimer = window.setTimeout(() => {
                this.supervisorMsgs = [
                    ...this.supervisorMsgs,
                    {
                        id: `s${Date.now()}`,
                        from: 'supervisor',
                        name: 'Priya M. (Supervisor)',
                        text: 'Hi, I see your flag. What do you need help with?',
                        time: this._chatTime(),
                    },
                ];
            }, 1600);
        }
    }

    _lowerFlag() {
        this.flagRaised = false;
        window.clearTimeout(this._flagTimer);
        this._flagTimer = null;
    }

    _resetFlag() {
        this.flagRaised = false;
        this.supervisorMsgs = [];
        this.flagInput = '';
        window.clearTimeout(this._flagTimer);
        this._flagTimer = null;
    }

    handleFlagInput(e) {
        this.flagInput = e.detail?.value ?? e.target.value ?? '';
    }

    handleFlagKeydown(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            this.handleSendFlagMsg();
        }
    }

    handleSendFlagMsg() {
        const text = this.flagInput.trim();
        if (!text) return;
        this.supervisorMsgs = [
            ...this.supervisorMsgs,
            { id: `r${Date.now()}`, from: 'rep', text, time: this._chatTime() },
        ];
        this.flagInput = '';
        window.clearTimeout(this._flagTimer);
        this._flagTimer = window.setTimeout(() => {
            this.supervisorMsgs = [
                ...this.supervisorMsgs,
                {
                    id: `s${Date.now()}`,
                    from: 'supervisor',
                    name: 'Priya M. (Supervisor)',
                    text: "Got it — I'm monitoring the call. Keep going and I'll step in if needed.",
                    time: this._chatTime(),
                },
            ];
        }, 1500);
    }

    _chatTime() {
        return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    }

    get showContext() {
        // Hidden in the 262 layout for now.
        return !this.is262 && !this.contextRemoved && this.features.callContext;
    }

    get showContextBody() {
        return !this.contextCollapsed;
    }

    get contextExpanded() {
        return !this.contextCollapsed;
    }

    get contextChevron() {
        return this.contextCollapsed ? 'utility:chevronright' : 'utility:chevrondown';
    }

    /* ---- in-call DTMF keypad ---- */
    get keypadToggleClass() {
        return `sp__ctrl${this.showKeypad ? ' sp__ctrl--on' : ''}`;
    }

    get dtmfDisplay() {
        return this.dtmfSent || 'Tones sent will appear here';
    }

    get dtmfPlaceholderClass() {
        return this.dtmfSent ? 'sp-dtmf__sent' : 'sp-dtmf__sent sp-dtmf__sent--empty';
    }

    handleToggleKeypad() {
        this.showKeypad = !this.showKeypad;
        this.moreMenuOpen = false;
        this.contextMenuOpen = false;
        this.vmDropOpen = false;
    }

    handleCloseKeypad() {
        this.showKeypad = false;
    }

    handleDtmf(e) {
        this.dtmfSent += e.currentTarget.dataset.key;
    }

    /* ---- ongoing controls ---- */
    handleMute() {
        toggleMute();
    }
    handleHold() {
        toggleHold();
    }
    handleTransfer() {
        // Cold / blind transfer: pick a target, hand off, then wrap-up.
        this._openTransferPicker('cold');
    }
    handleWarmTransfer() {
        // Warm transfer: pick a target to consult with before merging.
        this._openTransferPicker('warm');
    }
    _openTransferPicker(mode) {
        this.transferMode = mode;
        this.moreMenuOpen = false;
        this.consultPickerOpen = true;
        this.consultFilter = '';
        this.transferTargetType = this.isGa262 ? 'all' : 'individual';
        this.transferNumber = '';
        this.transferConfirm = null;
        this.gaTypeOpen = false;
    }
    handleConsultFilter(e) {
        this.consultFilter = e.target.value;
    }
    handleTransferType(e) {
        this.transferTargetType = e.currentTarget.dataset.type;
        this.consultFilter = '';
    }
    handleTransferNumberInput(e) {
        const clean = this._sanitizeDial(e.target.value).slice(0, MAX_DIAL_LEN);
        this.transferNumber = clean;
        if (e.target.value !== clean) e.target.value = clean;
    }
    /** 262 number-pad key in the transfer / New Call picker. */
    handleTransferKey262(e) {
        const next = this.transferNumber + e.currentTarget.dataset.key;
        this.transferNumber = this._sanitizeDial(next).slice(0, MAX_DIAL_LEN);
    }
    handleTransferDelete262() {
        this.transferNumber = this.transferNumber.slice(0, -1);
    }
    handleSelectTransferTarget(e) {
        const id = e.currentTarget.dataset.id;
        const target = this._transferSourceList().find((c) => c.id === id);
        if (!target) return;
        this._applyTransfer({ name: target.name, number: target.number, type: this.transferTargetType });
    }
    handleTransferNumberSubmit() {
        if (!this.canTransferNumber) return;
        const num = this.transferNumber.trim();
        this._applyTransfer({ name: num, number: num, type: 'number' });
    }
    /** Route the chosen target through warm (consult) or cold (blind) transfer. */
    _applyTransfer(target) {
        // Adding a leg to an existing conference: append a scalable extra leg.
        if (this.transferMode === 'newcall' && this.isMerged) {
            this._confExtras = [
                ...this._confExtras,
                { key: `extra-${Date.now()}`, name: target.name, number: target.number, muted: false },
            ];
            this.consultPickerOpen = false;
            return;
        }
        if (this.transferMode === 'warm' || this.transferMode === 'newcall') {
            startConsult({ name: target.name, number: target.number });
            this.consultPickerOpen = false;
            return;
        }
        // Cold: mark the handoff, show a brief confirmation, then move to wrap-up.
        blindTransfer(target);
        this.transferConfirm = target;
        window.clearTimeout(this._transferTimer);
        this._transferTimer = window.setTimeout(() => {
            this.transferConfirm = null;
            this.consultPickerOpen = false;
            hangUp();
        }, 1600);
    }
    handleCancelConsult() {
        window.clearTimeout(this._transferTimer);
        this.consultPickerOpen = false;
        this.transferConfirm = null;
        this.gaTypeOpen = false;
    }

    /* ================= 262 GA New Call / Transfer picker ================= */
    get gaTypeOptions() {
        return [
            { key: 'all', label: 'All' },
            { key: 'individual', label: 'Individual' },
            { key: 'queue', label: 'Queue' },
            { key: 'flow', label: 'Flow' },
        ].map((o) => ({
            ...o,
            cls: `sp-ga__typeitem${this.transferTargetType === o.key ? ' is-selected' : ''}`,
        }));
    }

    get gaTypeLabel() {
        const map = { all: 'All', individual: 'Individual', queue: 'Queue', flow: 'Flow' };
        return map[this.transferTargetType] || 'All';
    }

    /** Combined, filtered, decorated rows for the GA picker list. */
    get gaItems() {
        const q = this.consultFilter.trim().toLowerCase();
        const people = CONTACTS.map((c) => ({ ...c, kind: 'individual' }));
        const queues = QUEUES.map((c) => ({ ...c, kind: 'queue' }));
        const flows = FLOWS.map((c) => ({ ...c, kind: 'flow' }));
        let list;
        if (this.transferTargetType === 'queue') list = queues;
        else if (this.transferTargetType === 'flow') list = flows;
        else if (this.transferTargetType === 'individual') list = people;
        else list = [...people, ...queues, ...flows];
        const decorated = list.map((c) => this._gaDecorate(c));
        if (!q) return decorated;
        return decorated.filter((c) => c.name.toLowerCase().includes(q));
    }

    _gaDecorate(c) {
        const icon =
            c.kind === 'flow' ? 'utility:flow' : c.kind === 'queue' ? 'utility:groups' : 'utility:user';
        const status = c.kind === 'individual' ? ' (Available)' : '';
        return {
            id: c.id,
            name: c.name,
            label: `${c.name}${status}`,
            icon,
            iconClass: `sp-ga__icon sp-ga__icon--${c.kind}`,
        };
    }

    get hasGaItems() {
        return this.gaItems.length > 0;
    }

    get gaCountLabel() {
        const n = this.gaItems.length;
        let noun;
        if (this.transferTargetType === 'queue') noun = n === 1 ? 'queue' : 'queues';
        else if (this.transferTargetType === 'flow') noun = n === 1 ? 'flow' : 'flows';
        else noun = n === 1 ? 'contact' : 'contacts';
        return `${n} ${noun}`;
    }

    toggleGaType() {
        this.gaTypeOpen = !this.gaTypeOpen;
    }

    handleGaTypeSelect(e) {
        const type = e.currentTarget.dataset.type;
        if (type) this.transferTargetType = type;
        this.consultFilter = '';
        this.gaTypeOpen = false;
    }

    /** Top-left Back: keypad view returns to the list; list view cancels. */
    handleGaBack() {
        if (this.isTransferNumber) {
            this.transferTargetType = 'all';
            this.transferNumber = '';
            this.consultFilter = '';
            return;
        }
        this.handleCancelConsult();
    }

    /** Keypad toggle: switch between the list and the number pad. */
    handleGaToggleKeypad() {
        this.transferTargetType = this.isTransferNumber ? 'all' : 'number';
        this.transferNumber = '';
        this.consultFilter = '';
        this.gaTypeOpen = false;
    }

    /** Select a target from the combined GA list (individual/queue/flow). */
    handleGaSelect(e) {
        const id = e.currentTarget.dataset.id;
        const all = [
            ...CONTACTS.map((c) => ({ ...c, kind: 'individual' })),
            ...QUEUES.map((c) => ({ ...c, kind: 'queue' })),
            ...FLOWS.map((c) => ({ ...c, kind: 'flow' })),
        ];
        const target = all.find((c) => c.id === id);
        if (!target) return;
        this._applyTransfer({ name: target.name, number: target.number, type: target.kind });
    }
    handleSwap() {
        swapConsult();
    }
    handleMerge() {
        mergeConsult();
    }
    handleToggleParticipantMute(e) {
        toggleParticipantMute(e.currentTarget.dataset.key);
    }
    handleRecord() {
        toggleRecording();
        this.moreMenuOpen = false;
    }
    handleVoicemailDrop() {
        // Open the pre-recorded message picker (drop happens on selection).
        this.vmDropOpen = !this.vmDropOpen;
        this.moreMenuOpen = false;
        this.contextMenuOpen = false;
    }
    handleSelectVmDrop(e) {
        // Selected a pre-recorded message: drop it, end the call, and confirm.
        void e.currentTarget.dataset.id;
        this.vmDropOpen = false;
        hangUp();
        this._showNotice('Successfully sent voicemail');
    }
    _showNotice(message) {
        window.clearTimeout(this._noticeTimer);
        this.notice = message;
        this._noticeTimer = window.setTimeout(() => {
            this.notice = null;
        }, 4000);
    }
    handleDismissNotice() {
        window.clearTimeout(this._noticeTimer);
        this.notice = null;
    }
    handleEnd() {
        hangUp();
    }

    /* ---- after-call wrap-up ---- */
    handleSelectDisposition(e) {
        this.disposition = e.target.value;
    }
    handleWrapNotes(e) {
        this.wrapNotes = e.target.value;
        // Once the rep types, it's their note — drop the AI-suggested marker.
        this.notesAiSuggested = false;
    }

    /* ---- AI-suggested notes ---- */
    get dispositionLabel() {
        const d = this.dispositions.find((x) => x.value === this.disposition);
        return d ? d.label : '';
    }
    get aiBtnLabel() {
        if (this.notesLoading) return 'Drafting…';
        return this.wrapNotes ? 'Regenerate' : 'Suggest notes';
    }
    get aiSparkClass() {
        return this.notesLoading
            ? 'sp-wrapup__ai-spark sp-wrapup__ai-spark--loading'
            : 'sp-wrapup__ai-spark';
    }
    /** Build a plausible ACW note from the call context. */
    get aiNoteSuggestion() {
        const c = this.customer || {};
        const name = c.name || 'the customer';
        const company = c.company ? ` from ${c.company}` : '';
        const reason = (c.reason || 'their request').toLowerCase();
        const disp = this.dispositionLabel;
        const parts = [`Spoke with ${name}${company} regarding ${reason}.`];
        if (c.summary) parts.push(c.summary);
        if (disp) parts.push(`Outcome logged as "${disp}".`);
        parts.push('Confirmed contact details and next steps before ending the call.');
        return parts.join(' ');
    }
    handleSuggestNotes() {
        if (this.notesLoading) return;
        // Simulate a brief model round-trip so the sparkle can animate.
        this.notesLoading = true;
        this.notesAiSuggested = false;
        window.clearTimeout(this._noteTimer);
        this._noteTimer = window.setTimeout(() => {
            this.wrapNotes = this.aiNoteSuggestion;
            this.notesAiSuggested = true;
            this.notesLoading = false;
            // A <textarea>'s displayed text is its .value property, which the
            // attribute binding does not update on a programmatic change, so
            // push it onto the element directly.
            const ta = this.querySelector('#sp-wrapup-notes');
            if (ta) ta.value = this.wrapNotes;
        }, 650);
    }
    handleSaveWrapup() {
        if (!this.canSaveWrapup) return;
        end();
    }
    handleSkipWrapup() {
        end();
    }

    /** Add 30s to both remaining and total so the ring fill grows proportionally. */
    handleExtendWrap() {
        if (this.wrapExtends >= WRAP_MAX_EXTENDS) return;
        this.wrapExtends += 1;
        this.wrapTotal += WRAP_EXTEND_SECONDS;
        this.wrapRemaining += WRAP_EXTEND_SECONDS;
        this._announce('After-call work extended by 30 seconds.');
    }

    _startWrapCountdown() {
        window.clearInterval(this._wrapTimer);
        this.wrapTotal = WRAP_SECONDS;
        this.wrapRemaining = WRAP_SECONDS;
        this.wrapExtends = 0;
        this._announce('Call ended. After-call work started, two minutes to log the outcome.');
        this._wrapTimer = window.setInterval(() => {
            const next = this.wrapRemaining - 1;
            if (next <= 0) {
                this.wrapRemaining = 0;
                this._stopWrapCountdown();
                // Auto-complete ACW on timeout, same as the Skip/close action.
                end();
                return;
            }
            // Single milestone announce at 30s left (avoids per-second spam).
            if (next === 30) this._announce('30 seconds of after-call work remaining.');
            this.wrapRemaining = next;
        }, 1000);
    }

    _stopWrapCountdown() {
        window.clearInterval(this._wrapTimer);
        this._wrapTimer = null;
    }
    handleToggleMore(e) {
        e.stopPropagation();
        this.moreMenuOpen = !this.moreMenuOpen;
        this.statusMenuOpen = false;
        this.contextMenuOpen = false;
    }

    /* ---- call context ---- */
    handleToggleContext() {
        this.contextCollapsed = !this.contextCollapsed;
    }
    handleToggleContextMenu(e) {
        e.stopPropagation();
        this.contextMenuOpen = !this.contextMenuOpen;
        this.statusMenuOpen = false;
        this.moreMenuOpen = false;
    }
    handleRemoveContext() {
        this.contextRemoved = true;
        this.contextMenuOpen = false;
    }
    handleRefreshContext() {
        this.contextRemoved = false;
        this.contextCollapsed = false;
        this.contextMenuOpen = false;
    }

    /* ---- status pill ---- */
    handleToggleStatus(e) {
        e.stopPropagation();
        this.statusMenuOpen = !this.statusMenuOpen;
        this.moreMenuOpen = false;
        this.contextMenuOpen = false;
    }

    handleSelectStatus(e) {
        setStatus(e.currentTarget.dataset.value);
        this.statusMenuOpen = false;
    }

    /* ---- settings modal ---- */
    get isSettingsFeatures() {
        return this.settingsTab === 'features';
    }
    get isSettingsCallerId() {
        return this.settingsTab === 'callerid';
    }
    get isSettingsPhone() {
        return this.settingsTab === 'phone';
    }
    get featuresTabClass() {
        return this._settingsTabClass('features');
    }
    get cidSettingsTabClass() {
        return this._settingsTabClass('callerid');
    }
    get phoneTabClass() {
        return this._settingsTabClass('phone');
    }
    _settingsTabClass(id) {
        return `sp-modal__tab${this.settingsTab === id ? ' sp-modal__tab--active' : ''}`;
    }

    get featureItems() {
        return FEATURE_DEFS.map((d) => {
            const on = this.features[d.key];
            return {
                key: d.key,
                label: d.label,
                hint: d.hint,
                on,
                switchClass: `sp-switch${on ? ' sp-switch--on' : ''}`,
                stateLabel: on ? 'On' : 'Off',
            };
        });
    }

    /* ---- voicemail library (greetings + drop messages) ---- */
    get defaultGreeting() {
        return this.vmGreetings.find((g) => g.isDefault) || this.vmGreetings[0] || null;
    }

    get greetingStatus() {
        const g = this.defaultGreeting;
        return g ? `Default: ${g.label} (${g.duration})` : 'No greeting set';
    }

    get voicemailSummary() {
        const g = this.vmGreetings.length;
        const d = this.vmDrops.length;
        return `${g} greeting${g === 1 ? '' : 's'} \u00b7 ${d} drop message${d === 1 ? '' : 's'}`;
    }

    /** In-call drop picker list, default message first. */
    get vmDropMessages() {
        return [...this.vmDrops].sort((a, b) => (a.isDefault === b.isDefault ? 0 : a.isDefault ? -1 : 1));
    }

    /** Distinct country dialing codes across all numbers, for the filter dropdown. */
    get cidCountryOptions() {
        const codes = [...new Set(this.callerNumbers.map((n) => countryCodeOf(n.number)).filter(Boolean))];
        codes.sort();
        return codes.map((c) => ({ value: c, label: c }));
    }

    /** Distinct area codes (scoped to the selected country, if any), for the filter dropdown. */
    get cidAreaOptions() {
        const codes = [
            ...new Set(
                this.callerNumbers
                    .filter((n) => !this.cidCountryFilter || countryCodeOf(n.number) === this.cidCountryFilter)
                    .map((n) => areaCodeOf(n.number))
                    .filter(Boolean)
            ),
        ];
        codes.sort();
        return codes.map((c) => ({ value: c, label: c }));
    }

    get callerNumberRows() {
        return this.callerNumbers
            .filter((n) => !this.cidCountryFilter || countryCodeOf(n.number) === this.cidCountryFilter)
            .filter((n) => !this.cidAreaFilter || areaCodeOf(n.number) === this.cidAreaFilter)
            .map((n) => ({
                number: n.number,
                label: n.label,
                claimed: n.claimed,
                statusLabel: n.claimed ? 'Claimed' : 'Available',
                statusClass: `sp-manage__status${n.claimed ? ' sp-manage__status--on' : ''}`,
                btnLabel: n.claimed ? 'Unclaim' : 'Claim',
                btnClass: `sp-manage__btn${n.claimed ? ' sp-manage__btn--ghost' : ' sp-manage__btn--primary'}`,
            }));
    }

    get hasCallerNumberRows() {
        return this.callerNumberRows.length > 0;
    }

    /* ---- phone (audio / device) settings ---- */
    get browserNotifySwitchClass() {
        return `sp-switch${this.browserNotify ? ' sp-switch--on' : ''}`;
    }

    // Options carry an explicit `selected` flag so the <select> shows the right
    // value even after the tab template is re-mounted (LWC applies the select
    // `value` before for:each options exist, which otherwise resets the display).
    get regionOptions() {
        return REGION_OPTIONS.map((r) => ({ ...r, selected: r.value === this.region }));
    }

    get outputDeviceRows() {
        return this.outputDevices.map((d) => ({ ...d, selected: d.id === this.outputDeviceId }));
    }

    get inputDeviceRows() {
        return this.inputDevices.map((d) => ({ ...d, selected: d.id === this.inputDeviceId }));
    }

    get outputMeterStyle() {
        return `width:${Math.max(0, Math.min(100, this.outputLevel))}%`;
    }

    get inputMeterStyle() {
        return `width:${Math.max(0, Math.min(100, this.inputLevel))}%`;
    }

    get micTestLabel() {
        return this.micTesting ? 'Stop microphone' : 'Test microphone';
    }

    get micTestBtnClass() {
        return `sp-audio__testbtn${this.micTesting ? ' sp-audio__testbtn--active' : ''}`;
    }

    /** Connection-status descriptor for the Audio Connection row. */
    get audioConn() {
        switch (this.audioConnState) {
            case 'testing':
                return { label: 'Testing…', icon: 'utility:spinner', cssClass: 'sp-audio__conn sp-audio__conn--testing' };
            case 'good':
                return { label: 'Connection is Good', icon: 'utility:success', cssClass: 'sp-audio__conn sp-audio__conn--good' };
            case 'poor':
                return { label: 'Connection unavailable', icon: 'utility:warning', cssClass: 'sp-audio__conn sp-audio__conn--poor' };
            default:
                return { label: 'Not tested yet', icon: 'utility:info', cssClass: 'sp-audio__conn' };
        }
    }

    get keyboardShortcuts() {
        return KEYBOARD_SHORTCUTS;
    }

    get configureShortcutsLabel() {
        return this.shortcutsOpen ? 'Hide shortcuts' : 'Configure shortcuts';
    }

    /* ---- idle-state device tester ---- */
    get testDeviceOptions() {
        return [
            { value: 'microphone', label: 'Microphone', selected: this.testDevice === 'microphone' },
            { value: 'speakers', label: 'Speakers', selected: this.testDevice === 'speakers' },
            { value: 'connection', label: 'Connection', selected: this.testDevice === 'connection' },
        ];
    }

    get testDeviceLabel() {
        switch (this.testDevice) {
            case 'speakers':
                return 'Speakers';
            case 'connection':
                return 'Connection';
            default:
                return 'Microphone';
        }
    }

    get isTesting() {
        return this.testState === 'testing';
    }
    get testGood() {
        return this.testState === 'good';
    }
    get testProblem() {
        return this.testState === 'problem';
    }

    get runTestLabel() {
        return this.isTesting ? 'Testing\u2026' : 'Run test';
    }

    get testResultText() {
        if (this.testGood) return `${this.testDeviceLabel} is working`;
        if (this.testProblem) return `We couldn't verify your ${this.testDeviceLabel.toLowerCase()}`;
        return '';
    }

    get testResultClass() {
        return `sp-devtest__result sp-devtest__result--${this.testState}`;
    }

    get testResultIcon() {
        return this.testGood ? 'utility:success' : 'utility:warning';
    }

    get copyCodeLabel() {
        return this.testCopied ? 'Copied' : 'Copy code';
    }

    handleTestDeviceChange(e) {
        this.testDevice = e.target.value;
        this.testState = 'idle';
        this.testErrorCode = '';
        this.testCopied = false;
    }

    /** Run a quick check on the chosen device, surfacing a copyable code on failure. */
    async handleRunDeviceTest() {
        this.testState = 'testing';
        this.testErrorCode = '';
        this.testCopied = false;
        const device = this.testDevice;
        let ok = false;
        let code = '';
        try {
            if (device === 'microphone') {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                stream.getTracks().forEach((t) => t.stop());
                ok = true;
            } else if (device === 'speakers') {
                ok = !!(window.AudioContext || window.webkitAudioContext);
                if (ok) {
                    this._ensureAudioCtx();
                    await this._playTones([{ freq: 523.25, dur: 0.5 }]);
                } else {
                    code = this._errorCodeFor(device);
                }
            } else {
                ok = !!(navigator.mediaDevices && (window.AudioContext || window.webkitAudioContext));
                if (!ok) code = this._errorCodeFor(device);
            }
        } catch (err) {
            ok = false;
            code = this._errorCodeFor(device, err);
        }
        // Small settle so the "Testing…" state is perceptible.
        await new Promise((r) => window.setTimeout(r, 700));
        if (ok) {
            this.testState = 'good';
        } else {
            this.testState = 'problem';
            this.testErrorCode = code || this._errorCodeFor(device);
        }
    }

    /** Build a stable, communicable error code like AUDIO-MIC-0x1A03. */
    _errorCodeFor(device, err) {
        const prefix = device === 'microphone' ? 'MIC' : device === 'speakers' ? 'SPK' : 'NET';
        const name = (err && err.name) || 'DeviceError';
        let h = 0;
        for (let i = 0; i < name.length; i += 1) h = (h * 31 + name.charCodeAt(i)) & 0xffff;
        return `AUDIO-${prefix}-0x${h.toString(16).toUpperCase().padStart(4, '0')}`;
    }

    async handleCopyErrorCode() {
        try {
            await navigator.clipboard.writeText(this.testErrorCode);
            this.testCopied = true;
            window.setTimeout(() => {
                this.testCopied = false;
            }, 1500);
        } catch (err) {
            // Clipboard unavailable (older browser / no permission): non-fatal.
        }
    }

    /**
     * Enumerate audio input/output devices. Falls back to synthesized generic
     * names when labels are empty (permission not yet granted) or the API is
     * unavailable, so the pickers always render something usable.
     */
    async _loadAudioDevices() {
        let inputs = [];
        let outputs = [];
        try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            let micN = 0;
            let spkN = 0;
            for (const d of devices) {
                if (d.kind === 'audioinput') {
                    micN += 1;
                    inputs.push({ id: d.deviceId || `mic-${micN}`, label: d.label || `Microphone ${micN}` });
                } else if (d.kind === 'audiooutput') {
                    spkN += 1;
                    outputs.push({ id: d.deviceId || `spk-${spkN}`, label: d.label || `Speakers ${spkN}` });
                }
            }
            if (!this._deviceChangeHandler) {
                this._deviceChangeHandler = () => this._loadAudioDevices();
                navigator.mediaDevices.addEventListener('devicechange', this._deviceChangeHandler);
            }
        } catch (err) {
            // Ignore and use fallbacks below.
        }
        if (!inputs.length) inputs = [{ id: 'mic-1', label: 'Microphone 1' }];
        if (!outputs.length) outputs = [{ id: 'spk-1', label: 'Speakers 1' }];
        this.inputDevices = inputs;
        this.outputDevices = outputs;
        if (!this.inputDeviceId || !inputs.some((d) => d.id === this.inputDeviceId)) {
            this.inputDeviceId = inputs[0].id;
        }
        if (!this.outputDeviceId || !outputs.some((d) => d.id === this.outputDeviceId)) {
            this.outputDeviceId = outputs[0].id;
        }
    }

    _ensureAudioCtx() {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        if (!this._audioCtx || this._audioCtx.state === 'closed') {
            this._audioCtx = new Ctx();
        }
        if (this._audioCtx.state === 'suspended') {
            this._audioCtx.resume().catch(() => {});
        }
        return this._audioCtx;
    }

    handleRegionChange(e) {
        this.region = e.target.value;
    }

    handleOutputDeviceChange(e) {
        this.outputDeviceId = e.target.value;
    }

    handleInputDeviceChange(e) {
        this.inputDeviceId = e.target.value;
        // Restart the live meter on the newly selected device if testing.
        if (this.micTesting) {
            this._stopMicMeter();
            this._startMicMeter();
        }
    }

    async handleToggleBrowserNotify() {
        this.browserNotify = !this.browserNotify;
        if (this.browserNotify && typeof Notification !== 'undefined') {
            try {
                await Notification.requestPermission();
            } catch (err) {
                // Best-effort only.
            }
        }
    }

    handleConfigureShortcuts() {
        this.shortcutsOpen = !this.shortcutsOpen;
    }

    async handleTestAudioConn() {
        this.audioConnState = 'testing';
        const ok = !!(navigator.mediaDevices && (window.AudioContext || window.webkitAudioContext));
        await new Promise((r) => window.setTimeout(r, 1200));
        this.audioConnState = ok ? 'good' : 'poor';
    }

    /* ---- microphone live meter ---- */
    handleToggleMicTest() {
        if (this.micTesting) {
            this._stopMicMeter();
            this.micTesting = false;
            this.inputLevel = 0;
        } else {
            this.micTesting = true;
            this._startMicMeter();
        }
    }

    async _startMicMeter() {
        try {
            const constraints = { audio: this.inputDeviceId ? { deviceId: { ideal: this.inputDeviceId } } : true };
            this._micStream = await navigator.mediaDevices.getUserMedia(constraints);
            // Real labels become available once permission is granted.
            this._loadAudioDevices();
            const ctx = this._ensureAudioCtx();
            if (!ctx) {
                this._simulateInputMeter();
                return;
            }
            const source = ctx.createMediaStreamSource(this._micStream);
            this._analyser = ctx.createAnalyser();
            this._analyser.fftSize = 512;
            source.connect(this._analyser);
            const data = new Uint8Array(this._analyser.fftSize);
            const tick = () => {
                if (!this._analyser) return;
                this._analyser.getByteTimeDomainData(data);
                let sum = 0;
                for (let i = 0; i < data.length; i += 1) {
                    const v = (data[i] - 128) / 128;
                    sum += v * v;
                }
                const rms = Math.sqrt(sum / data.length);
                const level = Math.min(100, Math.round(rms * 220));
                this.inputLevel = level;
                this._meterRaf = window.requestAnimationFrame(tick);
            };
            tick();
        } catch (err) {
            // No permission / no HTTPS: fall back to an animated mock meter.
            this._simulateInputMeter();
        }
    }

    /** Mock input meter used when getUserMedia / WebAudio is unavailable. */
    _simulateInputMeter() {
        const tick = () => {
            this.inputLevel = 25 + Math.round(Math.random() * 55);
            this._meterRaf = window.setTimeout(() => window.requestAnimationFrame(tick), 140);
        };
        tick();
    }

    _stopMicMeter() {
        if (this._meterRaf) {
            window.cancelAnimationFrame(this._meterRaf);
            window.clearTimeout(this._meterRaf);
            this._meterRaf = null;
        }
        if (this._analyser) {
            try { this._analyser.disconnect(); } catch (err) { /* noop */ }
            this._analyser = null;
        }
        if (this._micStream) {
            this._micStream.getTracks().forEach((t) => t.stop());
            this._micStream = null;
        }
        this.inputLevel = 0;
    }

    /* ---- output test tones ---- */
    async handleTestAudio() {
        await this._playTones([{ freq: 440, dur: 0.85 }]);
    }

    async handleTestNotification() {
        await this._playTones([
            { freq: 660, dur: 0.16 },
            { freq: 880, dur: 0.22, gap: 0.04 },
        ]);
    }

    /**
     * Play one or more oscillator tones through the selected output device
     * (via setSinkId where supported) and animate the output level meter.
     */
    async _playTones(notes) {
        const total = notes.reduce((s, n) => s + n.dur + (n.gap || 0), 0);
        try {
            const ctx = this._ensureAudioCtx();
            if (!ctx) throw new Error('no-audiocontext');

            let dest = ctx.destination;
            // Route through a MediaStream element so setSinkId can pick the output.
            if (typeof ctx.createMediaStreamDestination === 'function') {
                const streamDest = ctx.createMediaStreamDestination();
                if (!this._testAudioEl) {
                    this._testAudioEl = new Audio();
                    this._testAudioEl.autoplay = true;
                }
                this._testAudioEl.srcObject = streamDest.stream;
                if (this.outputDeviceId && typeof this._testAudioEl.setSinkId === 'function') {
                    try { await this._testAudioEl.setSinkId(this.outputDeviceId); } catch (err) { /* informational only */ }
                }
                this._testAudioEl.play().catch(() => {});
                dest = streamDest;
            }

            let t = ctx.currentTime;
            for (const n of notes) {
                t += n.gap || 0;
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.value = n.freq;
                gain.gain.setValueAtTime(0.0001, t);
                gain.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.0001, t + n.dur);
                osc.connect(gain).connect(dest);
                osc.start(t);
                osc.stop(t + n.dur + 0.02);
                t += n.dur;
            }
            this._animateOutputMeter(total);
        } catch (err) {
            // No audio available: still animate the meter for visual feedback.
            this._animateOutputMeter(total);
        }
    }

    _animateOutputMeter(seconds) {
        if (this._outputAnim) window.clearInterval(this._outputAnim);
        const start = Date.now();
        const durMs = Math.max(400, seconds * 1000);
        this._outputAnim = window.setInterval(() => {
            const elapsed = Date.now() - start;
            if (elapsed >= durMs) {
                window.clearInterval(this._outputAnim);
                this._outputAnim = null;
                this.outputLevel = 0;
                return;
            }
            // Bouncy envelope so the meter visibly reacts while the tone plays.
            const base = 45 + 35 * Math.sin((elapsed / durMs) * Math.PI);
            this.outputLevel = Math.min(100, Math.round(base + Math.random() * 15));
        }, 90);
    }

    /** Release the mic, stop meters/tones, close the audio context, drop listeners. */
    _stopAudioProbes() {
        this._stopMicMeter();
        if (this._outputAnim) {
            window.clearInterval(this._outputAnim);
            this._outputAnim = null;
        }
        if (this._testAudioEl) {
            try {
                this._testAudioEl.pause();
                this._testAudioEl.srcObject = null;
            } catch (err) { /* noop */ }
            this._testAudioEl = null;
        }
        if (this._deviceChangeHandler && navigator.mediaDevices) {
            navigator.mediaDevices.removeEventListener('devicechange', this._deviceChangeHandler);
            this._deviceChangeHandler = null;
        }
        if (this._audioCtx && this._audioCtx.state !== 'closed') {
            this._audioCtx.close().catch(() => {});
        }
        this._audioCtx = null;
        this.micTesting = false;
        this.inputLevel = 0;
        this.outputLevel = 0;
    }

    handleOpenSettings() {
        this.settingsOpen = true;
        this.settingsTab = 'features';
        this.statusMenuOpen = false;
        this.moreMenuOpen = false;
        this.contextMenuOpen = false;
    }

    handleCloseSettings() {
        this.settingsOpen = false;
        this._stopAudioProbes();
    }

    handleSettingsTab(e) {
        const next = e.currentTarget.dataset.tab;
        const prev = this.settingsTab;
        this.settingsTab = next;
        if (next === 'phone') {
            this._loadAudioDevices();
        } else if (prev === 'phone') {
            // Release the mic and stop meters when navigating away from Phone.
            this._stopAudioProbes();
        }
    }

    handleToggleFeature(e) {
        const key = e.currentTarget.dataset.key;
        this.features = { ...this.features, [key]: !this.features[key] };
        // If we just hid the tab the user is on, fall back to the Dialpad.
        const tabForFeature = { contacts: 'contacts', recent: 'recent', voicemail: 'voicemails' };
        const tab = tabForFeature[key];
        if (tab && !this.features[key] && this.activeTab === tab) {
            this.activeTab = 'dialpad';
        }
    }

    handleToggleModern() {
        this.modernUi = !this.modernUi;
        modernUiSession = this.modernUi;
    }

    handleToggleAutoPopout() {
        setAutoPopout(!this.autoPopout);
    }

    handleManageVoicemail() {
        // Close the settings modal first so the SLDS modal isn't stacked behind it.
        this.settingsOpen = false;
        this._stopAudioProbes();
        VoicemailManagerModal.open({ size: 'medium', label: 'Voicemail manager' });
    }

    handleDeleteVoicemail(e) {
        const id = e.currentTarget.dataset.id;
        this.voicemails = this.voicemails.filter((v) => v.id !== id);
        if (this._activeVmId === id) {
            window.clearInterval(this._vmTimer);
            this.playingId = null;
            this._activeVmId = null;
            this.vmProgress = 0;
        }
    }

    handleCidCountryFilter(e) {
        this.cidCountryFilter = e.target.value;
        // Reset the area filter if it no longer belongs to the selected country.
        if (this.cidAreaFilter && !this.cidAreaOptions.some((o) => o.value === this.cidAreaFilter)) {
            this.cidAreaFilter = '';
        }
    }

    handleCidAreaFilter(e) {
        this.cidAreaFilter = e.target.value;
    }

    handleToggleClaim(e) {
        const num = e.currentTarget.dataset.number;
        this.callerNumbers = this.callerNumbers.map((n) =>
            n.number === num ? { ...n, claimed: !n.claimed } : n
        );
        // Keep the active caller ID valid if it was just unclaimed.
        const claimed = this.callerNumbers.filter((n) => n.claimed);
        if (!claimed.some((n) => n.number === this.callerId)) {
            this.callerId = claimed.length ? claimed[0].number : '';
        }
    }

    /* ---- panel chrome ---- */
    handleMinimize() {
        // Docked in the Omni rail: there is no floating pill, so always collapse
        // the whole panel. Otherwise, during a call collapse to the draggable pill.
        if (this.phase === 'active' && !this.docked) {
            minimize();
        } else {
            closePanel();
        }
    }

    handleRestore() {
        restore();
    }

    handlePopOut() {
        openPopout();
    }

    /* ---- elapsed timer ---- */
    _syncTimer() {
        window.clearInterval(this._timer);
        if (this.phase !== 'active' || !this._startedAt) {
            this.elapsed = '00:00';
            return;
        }
        const tick = () => {
            const s = Math.max(0, Math.floor((Date.now() - this._startedAt) / 1000));
            const mm = String(Math.floor(s / 60)).padStart(2, '0');
            const ss = String(s % 60).padStart(2, '0');
            this.elapsed = `${mm}:${ss}`;
        };
        tick();
        this._timer = window.setInterval(tick, 1000);
    }

    _syncHoldTimer() {
        window.clearInterval(this._holdTimer);
        if (!this.held || !this._heldAt) {
            this.holdElapsed = '00:00';
            return;
        }
        const tick = () => {
            const s = Math.max(0, Math.floor((Date.now() - this._heldAt) / 1000));
            const mm = String(Math.floor(s / 60)).padStart(2, '0');
            const ss = String(s % 60).padStart(2, '0');
            this.holdElapsed = `${mm}:${ss}`;
        };
        tick();
        this._holdTimer = window.setInterval(tick, 1000);
    }

    _syncConsultHoldTimer() {
        window.clearInterval(this._consultHoldTimer);
        if (!this._consultHeldAt) {
            this.consultHeldElapsed = '00:00';
            return;
        }
        const tick = () => {
            const s = Math.max(0, Math.floor((Date.now() - this._consultHeldAt) / 1000));
            const mm = String(Math.floor(s / 60)).padStart(2, '0');
            const ss = String(s % 60).padStart(2, '0');
            this.consultHeldElapsed = `${mm}:${ss}`;
        };
        tick();
        this._consultHoldTimer = window.setInterval(tick, 1000);
    }

    /**
     * Simulated conference voice activity. With no real audio, this randomly
     * toggles which leg is "speaking" over short, natural-feeling intervals.
     * Only runs during an active conference; a muted leg is never speaking.
     */
    _syncSpeakingTimer() {
        window.clearTimeout(this._speakingTimer);
        if (!this.merged || this.phase !== 'active') {
            if (this._speaking.primary || this._speaking.consult) {
                this._speaking = { primary: false, consult: false };
            }
            return;
        }
        const tick = () => {
            const mutes = this.participantMutes || { primary: false, consult: false };
            this._speaking = {
                primary: !mutes.primary && Math.random() < 0.6,
                consult: !mutes.consult && Math.random() < 0.6,
            };
            const next = 600 + Math.floor(Math.random() * 1000);
            this._speakingTimer = window.setTimeout(tick, next);
        };
        tick();
    }

    get panelStyle() {
        if (!this.position) return '';
        return `left:${this.position.x}px; top:${this.position.y}px; right:auto; bottom:auto; transform:none;`;
    }

    /* ---- dragging (whole panel) ---- */
    startDrag(e) {
        // Ignore drags starting on interactive controls so buttons/inputs work.
        if (e.target.closest('button, select, input, a, [data-menu], [data-no-drag]')) return;
        const root = e.currentTarget.closest('[data-drag-root]');
        if (!root) return;
        const rect = root.getBoundingClientRect();
        this._dragW = rect.width;
        this._dragH = rect.height;
        this._dx = e.clientX - rect.left;
        this._dy = e.clientY - rect.top;
        this._dragging = true;
        this._onMove = this._move.bind(this);
        this._onUp = this._up.bind(this);
        window.addEventListener('pointermove', this._onMove);
        window.addEventListener('pointerup', this._onUp);
        e.preventDefault();
    }

    _move(e) {
        if (!this._dragging) return;
        const x = Math.min(Math.max(0, e.clientX - this._dx), window.innerWidth - this._dragW);
        const y = Math.min(Math.max(0, e.clientY - this._dy), window.innerHeight - this._dragH);
        setPosition({ x, y });
    }

    _up() {
        this._dragging = false;
        window.removeEventListener('pointermove', this._onMove);
        window.removeEventListener('pointerup', this._onUp);
    }
}
