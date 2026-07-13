import { LightningElement, api } from 'lwc';

/**
 * IA Options Panel — overlay with decision toggles for how Coworker,
 * Getting Started, and Home tabs coexist in Starter Edition.
 *
 * Two decisions:
 *   1. Default tab: Getting Started or Coworker?
 *   2. Can Coworker & Getting Started absorb the jobs Home does?
 *      Sub-options:
 *        - 'new-app': New "Coworker" app, Home off default nav (reachable via App Launcher)
 *        - 'third-tab': Keep Home as a third tab in the Home app
 *        - 'hidden': Hide Home tab (Coworker & Getting Started replace it)
 *
 * Dispatches `ia-mode-change` with the full decision state so
 * shell + page components react immediately.
 */

const IA_MODE_KEY = 'proto-kit-ia-mode';
const IA_MODE_EVENT = 'ia-mode-change';

const LONG_TERM_LINK = 'https://git.soma.salesforce.com/pages/scg-design-engineering/proto-kit/coworker-onboarding/base/lex-slds/#/starter/coworker';

/**
 * State shape stored in localStorage (JSON):
 * { defaultTab: 'coworker' | 'getting-started', homeStrategy: 'new-app' | 'third-tab' | 'hidden' }
 */
const DEFAULTS = { defaultTab: 'getting-started', homeStrategy: 'hidden' };

export default class IaOptionsPanel extends LightningElement {
    @api isOpen = false;

    _defaultTab = DEFAULTS.defaultTab;
    _homeStrategy = DEFAULTS.homeStrategy;

    connectedCallback() {
        const saved = localStorage.getItem(IA_MODE_KEY);
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                this._defaultTab = parsed.defaultTab || DEFAULTS.defaultTab;
                this._homeStrategy = parsed.homeStrategy || DEFAULTS.homeStrategy;
            } catch (e) {
                localStorage.removeItem(IA_MODE_KEY);
            }
        }
    }

    // ─── Decision 1: Default tab ──────────────────────────────────────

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

    /** Contextual hint explaining the active default tab choice. */
    get defaultTabHint() {
        return this._defaultTab === 'coworker'
            ? 'Users land on Coworker — AI-first, task-oriented. Getting Started is still accessible as a tab.'
            : 'Users land on Getting Started — guided onboarding. Coworker is still accessible as a tab.';
    }

    // ─── Decision 2: Home strategy ───────────────────────────────────

    get homeNewAppClass() {
        return `ia-toggle__option ia-toggle__option_vertical${this._homeStrategy === 'new-app' ? ' ia-toggle__option_active' : ''}`;
    }
    get homeThirdTabClass() {
        return `ia-toggle__option ia-toggle__option_vertical${this._homeStrategy === 'third-tab' ? ' ia-toggle__option_active' : ''}`;
    }
    get homeHiddenClass() {
        return `ia-toggle__option ia-toggle__option_vertical${this._homeStrategy === 'hidden' ? ' ia-toggle__option_active' : ''}`;
    }

    handleHomeNewApp() {
        this._homeStrategy = 'new-app';
        this._broadcast();
    }
    handleHomeThirdTab() {
        this._homeStrategy = 'third-tab';
        this._broadcast();
    }
    handleHomeHidden() {
        this._homeStrategy = 'hidden';
        this._broadcast();
    }

    /** Contextual hint explaining the active sub-option. */
    get homeHint() {
        switch (this._homeStrategy) {
            case 'new-app':
                return 'Coworker + Getting Started live in a new app. Home is still accessible from the App Launcher.';
            case 'third-tab':
                return 'Home stays visible as a tab alongside Coworker and Getting Started.';
            case 'hidden':
                return 'Home tab is removed. Coworker and Getting Started replace it entirely.';
            default:
                return '';
        }
    }

    // ─── Summary ──────────────────────────────────────────────────────

    get summaryText() {
        const defaultLabel = this._defaultTab === 'coworker' ? 'Coworker' : 'Getting Started';
        const strategyLabels = {
            'new-app': 'New app',
            'third-tab': 'Home as tab',
            'hidden': 'Home hidden',
        };
        return `Default: ${defaultLabel} · Home: ${strategyLabels[this._homeStrategy] || 'hidden'}`;
    }

    // ─── Broadcast / persist ──────────────────────────────────────────

    _broadcast() {
        const state = {
            defaultTab: this._defaultTab,
            homeStrategy: this._homeStrategy,
            // Derived values for backward compat with shell/page consumers:
            showHome: this._homeStrategy === 'third-tab',
            appName: this._homeStrategy === 'new-app' ? 'coworker' : 'home',
        };
        localStorage.setItem(IA_MODE_KEY, JSON.stringify(state));
        window.dispatchEvent(new CustomEvent(IA_MODE_EVENT, { detail: state }));
    }

    handleReset() {
        this._defaultTab = DEFAULTS.defaultTab;
        this._homeStrategy = DEFAULTS.homeStrategy;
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
