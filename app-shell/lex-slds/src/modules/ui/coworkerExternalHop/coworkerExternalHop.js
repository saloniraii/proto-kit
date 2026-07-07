import { LightningElement, api } from 'lwc';

/**
 * ui-coworker-external-hop — an honestly-labeled "we handed off to an external
 * provider" beat. Used for the Google/Microsoft OAuth sign-in in the EAC connect
 * step (vault 17 Q5): a real provider sign-in is EXTERNAL UI that cannot be a
 * UEM tile or an in-widget modal, so the faithful representation is a card that
 * says "opening <provider> sign-in in a new window" and resolves to "connected"
 * once the (out-of-band) OAuth completes. Badged "external step" so it never
 * implies the sign-in renders inside Coworker.
 *
 * The viewport drives the two states by re-pushing with `connected` flipped; the
 * card is presentational (no timers of its own).
 *
 * @api provider     display name (e.g. "Google Workspace").
 * @api account      the account being connected (e.g. "cvega@viennebuena.com").
 * @api iconUrl      the provider brand SVG (optional; falls back to a glyph).
 * @api connected    false → "opening sign-in…"; true → "connected ✓".
 */
export default class CoworkerExternalHop extends LightningElement {
    @api provider = '';
    @api account = '';
    @api iconUrl = '';
    @api connected = false;

    // Instant "External step" tooltip — mouseenter/focus, no OS hover debounce
    // (matches the feasibility badge; the native title= attribute is too slow when
    // the tooltip carries the actual explanation).
    tipOpen = false;

    handleTipShow() {
        this.tipOpen = true;
    }
    handleTipHide() {
        this.tipOpen = false;
    }

    get statusText() {
        return this.connected
            ? `${this.provider} connected`
            : `Opening the ${this.provider} sign-in in a new window…`;
    }

    get subText() {
        return this.connected
            ? `${this.account} — Salesforce can now sync your email & calendar.`
            : 'Sign in and grant access in the provider window, then come back here.';
    }

    get rootClass() {
        return this.connected
            ? 'ext-hop ext-hop_connected'
            : 'ext-hop ext-hop_pending';
    }

    get hasIcon() {
        return !!this.iconUrl;
    }
}
