import { LightningElement, api } from 'lwc';

/**
 * IA Options Panel — overlay with decision toggles for how Coworker,
 * Getting Started, and Home tabs coexist in Starter Edition.
 *
 * Three independent decisions:
 *   1. Default tab: Getting Started or Coworker?
 *   2. Home tab: show or hide?
 *   3. App name: "Home" or "Coworker"?
 *
 * The combination of these produces the live tab configuration.
 * Dispatches `ia-mode-change` with the full decision state so
 * shell + page components react immediately.
 */

const IA_MODE_KEY = 'proto-kit-ia-mode';
const IA_MODE_EVENT = 'ia-mode-change';

const LONG_TERM_LINK = 'https://git.soma.salesforce.com/pages/scg-design-engineering/proto-kit/coworker-onboarding/base/lex-slds/#/starter/coworker';

/**
 * State shape stored in localStorage (JSON):
 * { defaultTab: 'coworker' | 'getting-started', showHome: boolean, appName: 'home' | 'coworker' }
 */
const DEFAULTS = { defaultTab: 'getting-started', showHome: false, appName: 'home' };

export default class IaOptionsPanel extends LightningElement {
    @api isOpen = false;

    _defaultTab = DEFAULTS.defaultTab;
    _showHome = DEFAULTS.showHome;
    _appName = DEFAULTS.appName;

    connectedCallback() {
        const saved = localStorage.getItem(IA_MODE_KEY);
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                this._defaultTab = parsed.defaultTab || DEFAULTS.defaultTab;
                this._showHome = !!parsed.showHome;
                this._appName = parsed.appName || DEFAULTS.appName;
            } catch (e) {
                // Migrate from old format or corrupted data — clear it
                localStorage.removeItem(IA_MODE_KEY);
            }
        }
    }

    // ─── Decision 1: Default tab ──────────────────────────────────────

    get isDefaultCoworker() { return this._defaultTab === 'coworker'; }
    get isDefaultGettingStarted() { return this._defaultTab === 'getting-started'; }

    get defaultCoworkerClass() {
        return `ia-toggle__option${this._defaultTab === 'coworker' ? ' ia-toggle__option_active' : ''}`;
    }
    get defaultGsClass() {
        return `ia-toggle__option${this._defaultTab === 'getting-started' ? ' ia-toggle__option_active' : ''}`;
    }

    handleDefaultCoworker() {
        this._defaultTab = 'coworker';
        this._broadcast();
    }
    handleDefaultGs() {
        this._defaultTab = 'getting-started';
        this._broadcast();
    }

    // ─── Decision 2: Show Home ────────────────────────────────────────

    get showHomeClass() {
        return `ia-toggle__option${this._showHome ? ' ia-toggle__option_active' : ''}`;
    }
    get hideHomeClass() {
        return `ia-toggle__option${!this._showHome ? ' ia-toggle__option_active' : ''}`;
    }

    handleShowHome() {
        this._showHome = true;
        this._broadcast();
    }
    handleHideHome() {
        this._showHome = false;
        this._broadcast();
    }

    // ─── Decision 3: App name ─────────────────────────────────────────

    get appNameHomeClass() {
        return `ia-toggle__option${this._appName === 'home' ? ' ia-toggle__option_active' : ''}`;
    }
    get appNameCoworkerClass() {
        return `ia-toggle__option${this._appName === 'coworker' ? ' ia-toggle__option_active' : ''}`;
    }

    handleAppNameHome() {
        this._appName = 'home';
        this._broadcast();
    }
    handleAppNameCoworker() {
        this._appName = 'coworker';
        this._broadcast();
    }

    // ─── Summary ──────────────────────────────────────────────────────

    get summaryText() {
        const defaultLabel = this._defaultTab === 'coworker' ? 'Coworker' : 'Getting Started';
        const homeLabel = this._showHome ? 'shown' : 'hidden';
        const nameLabel = this._appName === 'coworker' ? 'Coworker' : 'Home';
        return `Default: ${defaultLabel} · Home: ${homeLabel} · App: ${nameLabel}`;
    }

    // ─── Broadcast / persist ──────────────────────────────────────────

    _broadcast() {
        const state = {
            defaultTab: this._defaultTab,
            showHome: this._showHome,
            appName: this._appName,
        };
        localStorage.setItem(IA_MODE_KEY, JSON.stringify(state));
        window.dispatchEvent(new CustomEvent(IA_MODE_EVENT, { detail: state }));
    }

    handleReset() {
        this._defaultTab = DEFAULTS.defaultTab;
        this._showHome = DEFAULTS.showHome;
        this._appName = DEFAULTS.appName;
        localStorage.removeItem(IA_MODE_KEY);
        window.dispatchEvent(new CustomEvent(IA_MODE_EVENT, { detail: null }));
    }

    handleOpenLongTerm() {
        window.open(LONG_TERM_LINK, '_blank');
    }

    handleClose() {
        this.dispatchEvent(new CustomEvent('close', { bubbles: true, composed: true }));
    }
}
