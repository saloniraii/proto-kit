import { LightningElement } from 'lwc';
import { COPY, TIMING, STORAGE_KEYS, EVENTS, getDemo1Reveal, getDemo2Setup, getActiveDemo } from 'demo/demoConfig';

const IA_MODE_KEY = 'proto-kit-ia-mode';
const IA_MODE_EVENT = 'ia-mode-change';

export default class GlobalHeader extends LightningElement {
    /** Reactive flag for the Global Actions popover anchored to the + icon. */
    _globalActionsOpen = false;
    /** IA mode state - used to determine logo */
    _iaState = null;

    /**
     * Demo 1 "on by default" reveal state.
     *   _provisioning: null | 'setting-up' | 'ready'  — mirrors the shared key.
     *   _askRevealed:  true once the Ask button should be visible. It's visible
     *                  whenever provisioning isn't mid-flight — i.e. normally
     *                  (Demos 2 & 3, free roam) AND after Demo 1 completes. Only
     *                  the 'setting-up' window hides it (the pill stands in).
     *   _askReveal / _askCoachmark: transient classes that play the entrance
     *                  animation + coachmark pulse ONLY on the live transition,
     *                  never on a normal page load.
     */
    _provisioning = null;
    _askRevealAnimate = false;
    _showCoachmark = false;
    _revealTimers = [];
    _aiEnabled = false;

    connectedCallback() {
        // Source of truth is the stored phase: signup sets 'setting-up' before
        // this header mounts, so read it rather than wait for the live event.
        this._provisioning = this._readProvisioning();
        this._aiEnabled = this._readAiEnabled();
        this._onProvisioningChange = this._handleProvisioningChange.bind(this);
        window.addEventListener(EVENTS.provisioningChange, this._onProvisioningChange);

        // Listen for AI state changes (for Demo 2 Option 2)
        this._onStateChange = this._handleStateChange.bind(this);
        window.addEventListener(EVENTS.stateChange, this._onStateChange);

        // Listen for IA mode changes (for logo)
        const saved = localStorage.getItem(IA_MODE_KEY);
        if (saved) {
            try { this._iaState = JSON.parse(saved); } catch (e) { /* ignore */ }
        }
        this._onIaModeChange = this._handleIaModeChange.bind(this);
        window.addEventListener(IA_MODE_EVENT, this._onIaModeChange);
    }

    disconnectedCallback() {
        window.removeEventListener(EVENTS.provisioningChange, this._onProvisioningChange);
        window.removeEventListener(EVENTS.stateChange, this._onStateChange);
        window.removeEventListener(IA_MODE_EVENT, this._onIaModeChange);
        this._clearRevealTimers();
    }

    _handleIaModeChange(event) {
        this._iaState = event.detail || null;
    }

    /** Always use standard Salesforce logo */
    get logoSrc() {
        return 'images/salesforce.svg';
    }

    get logoAlt() {
        return 'Salesforce';
    }

    _readProvisioning() {
        try {
            return localStorage.getItem(STORAGE_KEYS.provisioning);
        } catch (e) {
            return null;
        }
    }

    _readAiEnabled() {
        try {
            return localStorage.getItem(STORAGE_KEYS.aiEnabled) === 'true';
        } catch (e) {
            return false;
        }
    }

    _handleStateChange(event) {
        const { state } = event.detail || {};
        if (state === 'chat') {
            this._aiEnabled = true;
        } else if (state === 'turnon') {
            this._aiEnabled = false;
        }
    }

    _clearRevealTimers() {
        this._revealTimers.forEach((id) => clearTimeout(id));
        this._revealTimers = [];
    }

    _handleProvisioningChange(event) {
        const phase = event.detail?.phase ?? null;
        const wasSettingUp = this._provisioning === 'setting-up';
        this._provisioning = phase;
        // The reveal only plays on the genuine setting-up → ready transition,
        // so a plain reload into a ready org shows the Ask button statically.
        // Option 1 ('plain') skips the animation + coachmark entirely: the Ask
        // button just appears. Only Option 2 ('coachmark') plays the reveal.
        if (phase === 'ready' && wasSettingUp && getDemo1Reveal() === 'coachmark') {
            this._playAskReveal();
        }
    }

    /**
     * Entrance animation + Ask coachmark, staggered off demo timing. The blue
     * "Ask is on" coachmark overlay is the only reveal cue — no green toast
     * (the overlay alone conveys readiness, per demo direction).
     */
    _playAskReveal() {
        this._clearRevealTimers();
        // Small stagger so the pill's exit reads before Ask animates in.
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        this._revealTimers.push(setTimeout(() => {
            this._askRevealAnimate = true;
            this._showCoachmark = true;
        }, TIMING.revealDelayMs));
        // Coachmark lingers, then fades.
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        this._revealTimers.push(setTimeout(() => {
            this._showCoachmark = false;
        }, TIMING.revealDelayMs + TIMING.revealCoachmarkMs));
    }

    // ─── Ask button visibility / reveal (Demo 1 & Demo 2) ──────────────

    /**
     * The Ask button visibility depends on the active demo and its configuration:
     *   - Demo 1: hidden while provisioning is 'setting-up', shown when 'ready'
     *   - Demo 2 Option 2 ('panel-only'): hidden until AI is enabled
     *   - Demo 2 Option 1 ('fullscreen'): shown normally
     *   - All other demos & free roam: shown normally
     */
    get showAskButton() {
        // Demo 1: hide during provisioning
        if (this._provisioning === 'setting-up') {
            return false;
        }

        // Demo 2 Option 2 (panel-only): hide Ask button until AI is enabled
        const activeDemo = getActiveDemo();
        if (activeDemo === '2' && getDemo2Setup() === 'panel-only') {
            return this._aiEnabled;
        }

        // Default: show Ask button
        return true;
    }

    get askButtonClass() {
        let cls = 'coreapp-globalHeader__askBtn';
        if (this._askRevealAnimate) cls += ' coreapp-globalHeader__askBtn_reveal';
        if (this._showCoachmark) cls += ' coreapp-globalHeader__askBtn_coachmark';
        return cls;
    }

    get showCoachmark() {
        return this._showCoachmark;
    }

    get coachmarkText() {
        return COPY.provisioningReadyCoachmark;
    }

    get isGlobalActionsOpen() {
        return this._globalActionsOpen;
    }

    handleGlobalActionsToggle(event) {
        // Stop the click from bubbling to document-level close handlers.
        event?.stopPropagation?.();
        this._globalActionsOpen = !this._globalActionsOpen;
    }

    handleGlobalActionsSelect(event) {
        // eslint-disable-next-line no-console
        console.info('[globalHeader] global action:', event.detail.actionId);
        this._globalActionsOpen = false;
    }

    handleGlobalActionsClose() {
        this._globalActionsOpen = false;
    }

    handleProfileClick() {
        this.dispatchEvent(new CustomEvent('panelselect', {
            detail: { name: 'profile_panel' },
            bubbles: true,
            composed: true
        }));
    }

    handleTrailheadClick() {
        this.dispatchEvent(new CustomEvent('panelselect', {
            detail: { name: 'trailhead_panel' },
            bubbles: true,
            composed: true
        }));
    }

    handleSettingsClick() {
        this.dispatchEvent(new CustomEvent('panelselect', {
            detail: { name: 'settings_panel' },
            bubbles: true,
            composed: true
        }));
    }

    handleNotificationClick() {
        this.dispatchEvent(new CustomEvent('panelselect', {
            detail: { name: 'notification_panel' },
            bubbles: true,
            composed: true
        }));
    }

    handleGlobalCreate(event) {
        // Replaces the old panelselect dispatch with an inline popover via
        // ui-global-actions-menu. See globalActionsMenu.{html,css,js}.
        this.handleGlobalActionsToggle(event);
    }

    handleHelpClick() {
        this.dispatchEvent(new CustomEvent('panelselect', {
            detail: { name: 'help_panel' },
            bubbles: true,
            composed: true,
        }));
    }

    handleAgentforceClick() {
        this.dispatchEvent(new CustomEvent('panelselect', {
            detail: { name: 'agentforce_panel' },
            bubbles: true,
            composed: true
        }));
    }

    /** "Ask" button — opens the Coworker experience as a transient tab. */
    handleAskClick() {
        this.dispatchEvent(new CustomEvent('askopen', {
            bubbles: true,
            composed: true,
        }));
    }
}