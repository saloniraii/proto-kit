import { LightningElement, api } from 'lwc';
import { subscribe, accept, decline, toggleMute, toggleHold, RING_DURATION } from '../../../store/callStore';

const RAIL_ITEMS = [
    { id: 'panel', icon: 'utility:inbox', label: 'Inbox' },
    { id: 'phone', icon: 'utility:call', label: 'Phone' },
    { id: 'email', icon: 'utility:email', label: 'Email' },
    { id: 'chat', icon: 'utility:chat', label: 'Chat' },
];

/**
 * Vertical utility rail for the Service Rep Omni Softphone console. Replaces the
 * horizontal bottom omni bar: a column of icon buttons that each open a docked
 * side panel. It emits a `select` event for the console to route, reflects the
 * active panel passed in via `active`, and anchors the incoming-call tooltip
 * (Accept with countdown + Decline) to the Phone item off the call store.
 */
export default class OmniRail extends LightningElement {
    static renderMode = 'light';

    /** Currently open panel id ('panel' | 'phone' | 'email' | 'chat' | ''). */
    @api
    get active() {
        return this._active;
    }
    set active(value) {
        this._active = value ?? '';
        // The capsule shows only when the docked phone panel is closed, so a change
        // in which panel is open must re-evaluate the duration timer.
        this._syncCallTimer();
    }
    _active = '';

    // Active design version; in '262' the rail is trimmed to Inbox + Phone.
    @api version;

    phase = 'idle';
    customer = null;
    remaining = RING_DURATION;
    fillPct = 0;
    // In-call capsule state, mirrored from the call store.
    muted = false;
    held = false;
    recording = true;
    connecting = false;
    consult = null;
    merged = false;
    startedAt = null;
    // Epoch ms when the current hold began (local, like the panel's tracking).
    _heldAt = null;
    // Bumped each second so the mm:ss duration getter re-renders.
    _durationTick = 0;

    connectedCallback() {
        console.log('[OmniRail] connectedCallback - version:', this.version, 'active:', this.active);
        this._unsub = subscribe((call) => {
            const prevHeld = this.held;
            this.phase = call.phase;
            this.customer = call.customer;
            this.muted = call.muted;
            this.held = call.held;
            // Track when hold began so the capsule can show hold elapsed time.
            if (this.held && !prevHeld) this._heldAt = Date.now();
            else if (!this.held) this._heldAt = null;
            this.recording = call.recording;
            this.connecting = call.connecting;
            this.consult = call.consult;
            this.merged = call.merged;
            this.startedAt = call.startedAt;
            this._ringStartedAt = call.ringStartedAt;
            this._syncCountdown();
            this._syncCallTimer();
        });
    }

    disconnectedCallback() {
        this._unsub?.();
        window.clearInterval(this._timer);
        window.clearInterval(this._durationTimer);
    }

    get isIncoming() {
        return this.phase === 'incoming';
    }

    get isOnCall() {
        return this.phase === 'active';
    }

    /** 262, 262 GA, and V14 share the trimmed rail / no-capsule behavior. */
    get is262() {
        const is262 = this.version === '262' || this.version === '262ga' || this.version === '14' || Number(this.version) === 14;
        console.log('[OmniRail] is262 check - version:', this.version, 'is262:', is262);
        return is262;
    }

    get items() {
        // 262 routes everything through the unified Inbox/Phone shell, so the
        // rail only needs the Inbox and Phone entries.
        const source = this.is262 ? RAIL_ITEMS.filter((i) => i.id === 'panel' || i.id === 'phone') : RAIL_ITEMS;
        console.log('[OmniRail] items getter - is262:', this.is262, 'source length:', source.length, 'items:', source);
        return source.map((item) => {
            const isPhone = item.id === 'phone';
            const isActive = item.id === this.active;
            const ringing = isPhone && this.isIncoming;
            // A connected call is represented by the dedicated in-call capsule
            // (rendered instead of this button), so the phone button only needs
            // the selected pill + the incoming ringing treatment.
            const onCall = isPhone && this.isOnCall && !ringing;
            return {
                ...item,
                isCapsule: isPhone && this.showCallCapsule,
                showTip: isPhone && this.isIncoming && this.version !== '262ga',
                title: ringing ? 'Accept call' : onCall ? 'On call' : item.label,
                variant: ringing ? 'inverse' : undefined,
                cls: `omni-rail__btn${isActive ? ' omni-rail__btn--active' : ''}${
                    ringing ? ' omni-rail__btn--ringing' : ''
                }`,
            };
        });
    }

    /* ---- in-call capsule ---- */
    /** Show the capsule for a connected call whenever the docked panel is closed.
     *  262 has no compact capsule — the call lives entirely in the Inbox/Phone shell. */
    get showCallCapsule() {
        if (this.is262) return false;
        return this.isOnCall && this.active !== 'phone';
    }

    get capsuleParticipant() {
        if (this.merged) return 'Conference \u00b7 2 people';
        return this.customer?.name || 'Unknown';
    }

    /** mm:ss elapsed since connect; 'Connecting…' while an outbound call is placed. */
    get callDuration() {
        // Read the tick so the getter re-runs each second.
        void this._durationTick;
        if (this.connecting || !this.startedAt) return 'Connecting\u2026';
        const elapsed = Math.max(0, Math.floor((Date.now() - this.startedAt) / 1000));
        const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
        const ss = String(elapsed % 60).padStart(2, '0');
        return `${mm}:${ss}`;
    }

    /** Attention treatment for the capsule: amber tint while the call is on hold. */
    get capsuleClass() {
        return `omni-rail__capsule${this.holdOn ? ' omni-rail__capsule--hold' : ''}`;
    }

    get capsuleLabel() {
        return this.holdOn ? 'Call on hold' : 'Ongoing call';
    }

    get capsuleStateLabel() {
        return this.holdOn ? 'On hold' : 'On call';
    }

    /** mm:ss the call has been on hold (from the local hold start). */
    get holdElapsed() {
        void this._durationTick;
        if (!this.held || !this._heldAt) return '00:00';
        const elapsed = Math.max(0, Math.floor((Date.now() - this._heldAt) / 1000));
        const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
        const ss = String(elapsed % 60).padStart(2, '0');
        return `${mm}:${ss}`;
    }

    /** Compact always-visible time: hold elapsed while held, else call duration. */
    get displayTime() {
        return this.holdOn ? this.holdElapsed : this.callDuration;
    }

    get capTimeClass() {
        return `omni-rail__cap-time${this.holdOn ? ' omni-rail__cap-time--hold' : ''}`;
    }

    get showRecording() {
        // Recording pauses on hold, so don't advertise it in the flyout.
        return !!this.recording && !this.held;
    }

    get recordingLabel() {
        return this.recording ? 'Recording' : 'Not recording';
    }

    get muteOn() {
        return this.muted;
    }

    get holdOn() {
        return this.held;
    }

    get muteLabel() {
        return this.muted ? 'Unmute' : 'Mute';
    }

    get holdLabel() {
        return this.held ? 'Resume' : 'Hold';
    }

    get muteDisabled() {
        return this.connecting;
    }

    get holdDisabled() {
        return this.connecting || this.merged;
    }

    get capExpandClass() {
        return 'omni-rail__cap-expand';
    }

    get capMuteClass() {
        return `omni-rail__cap-btn${this.muteOn ? ' omni-rail__cap-btn--on' : ''}`;
    }

    get capHoldClass() {
        return `omni-rail__cap-btn${this.holdOn ? ' omni-rail__cap-btn--on' : ''}`;
    }

    /**
     * 1s duration ticker for the capsule mm:ss. Mirrors the _syncCountdown
     * interval approach: clear, then (re)start only while the capsule is live.
     */
    _syncCallTimer() {
        window.clearInterval(this._durationTimer);
        if (!this.showCallCapsule) return;
        this._durationTick = (this._durationTick + 1) % 1000000;
        this._durationTimer = window.setInterval(() => {
            this._durationTick = (this._durationTick + 1) % 1000000;
        }, 1000);
    }

    /* ---- incoming-call tooltip ---- */
    get callerName() {
        return this.customer?.name ?? 'Unknown caller';
    }

    get callerNumber() {
        return this.customer?.number ?? '';
    }

    get callerCompany() {
        return this.customer?.company ?? '';
    }

    get callerReason() {
        return this.customer?.reason ?? '';
    }

    get acceptLabel() {
        return `Accept ${this.remaining}`;
    }

    /** Left-to-right fill (darker green) that tracks the 10s countdown. */
    get acceptStyle() {
        const p = this.fillPct;
        return `background: linear-gradient(to right, #1f9b53 0 ${p}%, #2ec16b ${p}% 100%);`;
    }

    _syncCountdown() {
        window.clearInterval(this._timer);
        if (this.phase !== 'incoming' || !this._ringStartedAt) {
            this.remaining = RING_DURATION;
            this.fillPct = 0;
            return;
        }
        const totalMs = RING_DURATION * 1000;
        const tick = () => {
            const elapsedMs = Date.now() - this._ringStartedAt;
            this.remaining = Math.max(0, RING_DURATION - Math.floor(elapsedMs / 1000));
            this.fillPct = Math.min(100, (elapsedMs / totalMs) * 100);
            if (elapsedMs >= totalMs) {
                window.clearInterval(this._timer);
                decline();
            }
        };
        tick();
        this._timer = window.setInterval(tick, 100);
    }

    handleSelect(e) {
        const item = e.currentTarget.dataset.item;
        this.dispatchEvent(new CustomEvent('select', { detail: { item }, bubbles: true, composed: true }));
    }

    /** Expand the capsule into the docked panel via the console's select routing. */
    handleExpand() {
        this.dispatchEvent(new CustomEvent('select', { detail: { item: 'phone' }, bubbles: true, composed: true }));
    }

    handleCapsuleMute(e) {
        e.stopPropagation();
        if (this.muteDisabled) return;
        toggleMute();
    }

    handleCapsuleHold(e) {
        e.stopPropagation();
        if (this.holdDisabled) return;
        toggleHold();
    }

    handleAccept() {
        accept();
        // Open the docked softphone so the full in-call view shows (accept alone
        // leaves the panel closed, which reads as a compact rail-only state).
        // openPanel(); // Not available in proto-kit, handled by parent component
        this.dispatchEvent(new CustomEvent('select', { detail: { item: 'phone' }, bubbles: true, composed: true }));
    }

    handleDecline() {
        decline();
    }
}
