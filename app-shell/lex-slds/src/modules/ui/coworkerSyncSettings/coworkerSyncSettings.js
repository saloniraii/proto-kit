import { LightningElement, api } from 'lwc';

/**
 * ui-coworker-sync-settings — the "Default Company Sync Settings" card shown
 * AFTER the external Google/Microsoft connect completes (vault 17 Q5: the
 * sign-in is external; this sync-settings card IS natively renderable). Four
 * toggles (Email Sync / Calendar Events / Contacts / Meetings) + a Save CTA.
 *
 * This is the real Einstein Activity Capture (EAC) configuration surface. On
 * ACC/HXL, a Switch tile exists (Dev Preview) — so the toggles are represented
 * with lightning-input type=toggle here (prototype approximation of tile/switch).
 * Save emits `syncsave` with the current toggle state; the viewport then runs
 * the EAC skill execution → agenda payoff.
 *
 * @api heading   card heading (e.g. "Default Company Sync Settings").
 * @api provider  the connected provider (for copy).
 * @api settings  [{ id, label, note, on }] — the 4 sync toggles.
 * @api saveLabel primary CTA label.
 * Emits (bubbles+composed): syncsave { settings: [{id, on}] }.
 */
export default class CoworkerSyncSettings extends LightningElement {
    @api heading = 'Default Company Sync Settings';
    @api provider = '';
    @api saveLabel = 'Save Settings';

    _settings = [];

    @api
    get settings() {
        return this._settings;
    }
    set settings(val) {
        // Deep-copy so toggle edits never mutate the owner's @api input.
        this._settings = (val || []).map((s) => ({ ...s }));
    }

    handleToggle(event) {
        const id = event.target.dataset.id;
        const on = event.target.checked;
        this._settings = this._settings.map((s) => (s.id === id ? { ...s, on } : s));
    }

    handleSave() {
        this.dispatchEvent(new CustomEvent('syncsave', {
            detail: { settings: this._settings.map(({ id, on }) => ({ id, on })) },
            bubbles: true,
            composed: true,
        }));
    }
}
