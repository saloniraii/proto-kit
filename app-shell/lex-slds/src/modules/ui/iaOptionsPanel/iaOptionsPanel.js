import { LightningElement, api } from 'lwc';

/**
 * Prototype Options Panel — controls for the Getting Started nudge
 * treatment on the Coworker landing page.
 *
 * Allows toggling between different nudge styles so the team can
 * compare options in the live prototype.
 *
 * Also provides a direct link to the long-term vision prototype
 * (Getting Started merged conversationally into Coworker).
 */

const NUDGE_KEY = 'proto-kit-gs-nudge';
const NUDGE_EVENT = 'gs-nudge-change';

const ACCESS_KEY = 'proto-kit-coworker-access';
const ACCESS_EVENT = 'coworker-access-change';

const LONG_TERM_LINK = 'https://git.soma.salesforce.com/pages/scg-design-engineering/proto-kit/coworker-onboarding/base/lex-slds/#/starter/coworker';

/**
 * Nudge style options:
 *   'pill'       — Blue pill: "New here? Get Started"
 *   'text-link'  — Simple text link: "Get Started →"
 *   'banner'     — Thin banner strip below the subtitle
 *   'hidden'     — No nudge shown (control baseline)
 */
const DEFAULTS = { style: 'pill' };

export default class IaOptionsPanel extends LightningElement {
    @api isOpen = false;

    _style = DEFAULTS.style;
    _access = 'admin'; // 'admin' (admin setup screen) | 'enduser' (end user setup screen)

    connectedCallback() {
        const saved = localStorage.getItem(NUDGE_KEY);
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                this._style = parsed.style || DEFAULTS.style;
            } catch (e) {
                localStorage.removeItem(NUDGE_KEY);
            }
        }
        const savedAccess = localStorage.getItem(ACCESS_KEY);
        if (savedAccess === 'admin' || savedAccess === 'enduser') {
            this._access = savedAccess;
        }
    }

    // ─── Style options ───────────────────────────────────────────────

    get stylePillClass() {
        return `ia-toggle__option ia-toggle__option_vertical${this._style === 'pill' ? ' ia-toggle__option_active' : ''}`;
    }
    get styleTextLinkClass() {
        return `ia-toggle__option ia-toggle__option_vertical${this._style === 'text-link' ? ' ia-toggle__option_active' : ''}`;
    }
    get styleBannerClass() {
        return `ia-toggle__option ia-toggle__option_vertical${this._style === 'banner' ? ' ia-toggle__option_active' : ''}`;
    }
    get styleHiddenClass() {
        return `ia-toggle__option ia-toggle__option_vertical${this._style === 'hidden' ? ' ia-toggle__option_active' : ''}`;
    }

    handleStylePill() {
        this._style = 'pill';
        this._broadcast();
    }
    handleStyleTextLink() {
        this._style = 'text-link';
        this._broadcast();
    }
    handleStyleBanner() {
        this._style = 'banner';
        this._broadcast();
    }
    handleStyleHidden() {
        this._style = 'hidden';
        this._broadcast();
    }

    // ─── Setup states by persona ──────────────────────────────────────

    get accessAdminClass() {
        return `ia-toggle__option ia-toggle__option_vertical${this._access === 'admin' ? ' ia-toggle__option_active' : ''}`;
    }
    get accessEndUserClass() {
        return `ia-toggle__option ia-toggle__option_vertical${this._access === 'enduser' ? ' ia-toggle__option_active' : ''}`;
    }

    handleAccessAdmin() {
        this._access = 'admin';
        this._broadcastAccess();
    }
    handleAccessEndUser() {
        this._access = 'enduser';
        this._broadcastAccess();
    }

    /** Contextual hint explaining the active persona's setup screen. */
    get accessHint() {
        return this._access === 'enduser'
            ? 'End User: sees a screen asking their Salesforce admin to turn on Agentforce (no self-enable). Shown full-screen and in the Agentforce panel.'
            : 'Admin: sees the "Turn on AI" consent screen and can self-enable via "Agree and Enable" (the default turn-on flow).';
    }

    _broadcastAccess() {
        localStorage.setItem(ACCESS_KEY, this._access);
        window.dispatchEvent(new CustomEvent(ACCESS_EVENT, { detail: { mode: this._access } }));
    }

    /** Contextual hint explaining the active style. */
    get styleHint() {
        switch (this._style) {
            case 'pill':
                return 'Blue pill badge in the top-right corner. Friendly, low-pressure prompt.';
            case 'text-link':
                return 'Minimal text link — blends into the greeting area. Least intrusive.';
            case 'banner':
                return 'Thin banner strip below subtitle. More visible, slightly more interruptive.';
            case 'hidden':
                return 'No nudge shown. Baseline for comparison — users rely on nav to find Getting Started.';
            default:
                return '';
        }
    }

    // ─── Summary ──────────────────────────────────────────────────────

    get summaryText() {
        const labels = {
            'pill': 'Blue pill',
            'text-link': 'Text link',
            'banner': 'Banner strip',
            'hidden': 'Hidden',
        };
        const persona = this._access === 'enduser' ? 'End User' : 'Admin';
        return `Nudge: ${labels[this._style] || 'pill'} · Setup: ${persona}`;
    }

    // ─── Broadcast / persist ──────────────────────────────────────────

    _broadcast() {
        const state = { style: this._style };
        localStorage.setItem(NUDGE_KEY, JSON.stringify(state));
        window.dispatchEvent(new CustomEvent(NUDGE_EVENT, { detail: state }));
    }

    handleReset() {
        this._style = DEFAULTS.style;
        localStorage.removeItem(NUDGE_KEY);
        window.dispatchEvent(new CustomEvent(NUDGE_EVENT, { detail: { style: DEFAULTS.style } }));

        this._access = 'admin';
        localStorage.removeItem(ACCESS_KEY);
        window.dispatchEvent(new CustomEvent(ACCESS_EVENT, { detail: { mode: 'admin' } }));
    }

    handleOpenLongTerm() {
        window.open(LONG_TERM_LINK, '_blank');
    }

    handleClose() {
        this.dispatchEvent(new CustomEvent('close', { bubbles: true, composed: true }));
    }
}
