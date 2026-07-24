import { LightningElement } from 'lwc';
import {
    COPY,
    TIMING,
    STORAGE_KEYS,
    EVENTS,
    startSkippableWait,
    completeProvisioning,
    getDemo1Reveal,
} from 'demo/demoConfig';

/**
 * ui-setupStatusPill — Demo 1 "Setting up AI…" indicator.
 *
 * Lives in the global header, in the search cluster where the "Ask" button
 * later appears — so the pill visually morphs into the reveal. It self-manages
 * visibility off the shared provisioning phase:
 *   • idle (no key) → renders nothing (takes no header space)
 *   • 'setting-up'  → shows the pill + runs a compressible, skippable wait
 *   • 'ready'       → hides again (the header reveals the on-by-default Ask btn)
 *
 * The wait stands in for the real 3–5 min zero-touch provisioning; it is short
 * (TIMING.provisioningWaitMs), compresses, and a visible Skip — plus the global
 * demo-skip event (requestSkip) — cuts it short so a live demo never blocks. On
 * completion it writes phase 'ready' and announces it; the global header hears
 * that and reveals the Ask button.
 *
 * Because signup fires startProvisioning() (setting the key) BEFORE the suite
 * shell — and therefore this pill — mounts, connectedCallback reads the phase
 * from localStorage rather than relying on the live event, which it would miss.
 */
export default class SetupStatusPill extends LightningElement {
    _phase = null;
    _wait = null;

    connectedCallback() {
        // Recover phase from storage: the "setting-up" event is dispatched by
        // signup before this pill exists, so the key is our source of truth.
        this._phase = this._readPhase();
        this._onProvisioningChange = this._handleProvisioningChange.bind(this);
        window.addEventListener(EVENTS.provisioningChange, this._onProvisioningChange);
        if (this._phase === 'setting-up') {
            this._startWait();
        }
    }

    disconnectedCallback() {
        window.removeEventListener(EVENTS.provisioningChange, this._onProvisioningChange);
        this._wait?.cancel();
        this._wait = null;
    }

    _readPhase() {
        try {
            return localStorage.getItem(STORAGE_KEYS.provisioning);
        } catch (e) {
            return null;
        }
    }

    _handleProvisioningChange(event) {
        const phase = event.detail?.phase ?? null;
        if (phase === this._phase) return;
        this._phase = phase;
        if (phase === 'setting-up') {
            this._startWait();
        } else {
            // 'ready' or cleared — stop any running wait.
            this._wait?.cancel();
            this._wait = null;
        }
    }

    /** Run the compressible/skippable wait, then flip the shared phase. */
    _startWait() {
        this._wait?.cancel();
        this._wait = startSkippableWait(TIMING.provisioningWaitMs, () => {
            this._wait = null;
            // Flip the org to "AI on by default" and announce phase 'ready'.
            // We hear our own provisioningChange and set _phase='ready',
            // hiding the pill; the global header reveals the Ask button.
            completeProvisioning();
        });
    }

    // ─── Template state ──────────────────────────────────────────────────

    get isVisible() {
        // The wait still runs while 'setting-up' (this component owns the timer),
        // but Option 1 ('plain') hides the pill entirely — no-frills reveal. Only
        // Option 2 ('coachmark') shows the "Setting up AI…" pill.
        return this._phase === 'setting-up' && getDemo1Reveal() === 'coachmark';
    }

    get label() {
        return COPY.provisioningPillLabel;
    }

    get hint() {
        return COPY.provisioningPillHint;
    }

    /** Single polite announcement (label + soft hint) for assistive tech. */
    get announcement() {
        return `${COPY.provisioningPillLabel} ${COPY.provisioningPillHint}.`;
    }
}
