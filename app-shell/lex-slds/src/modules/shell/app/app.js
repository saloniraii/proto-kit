import { LightningElement } from 'lwc';
import { subscribe, navigate, getCurrentRoute, linkHref, setCurrentAppForLinks } from '../../../router';
import { routes } from '../../../routes.config';
import {
    apps,
    getAppById,
    getPersistedAppId,
    persistAppId,
    DEFAULT_APP_ID,
} from '../../../apps.config';
import { toggleSLDS, activeSLDSVersion, STORAGE_KEY_SLDS_VERSION } from '../../../build/slds-loader';
import { setEditionFromApp } from '../../../build/editionContext';
import { SKIP_KEY, requestSkip } from 'demo/demoConfig';
import Home from 'page/home';
import IconTest from 'page/iconTest';
import User from 'page/user';
import Contacts from 'page/contacts';
import ContactDetail from 'page/contactDetail';
import GateGallery from 'page/gateGallery';
import Accounts from 'page/accounts';
import AccountDetail from 'page/accountDetail';
import Leads from 'page/leads';
import LeadDetail from 'page/leadDetail';
import Opportunities from 'page/opportunities';
import OpportunityDetail from 'page/opportunityDetail';
import Cases from 'page/cases';
import CaseDetail from 'page/caseDetail';
import Reports from 'page/reports';
import Dashboards from 'page/dashboards';
import Quotes from 'page/quotes';
import FreeQuote from 'page/freeQuote';
import Marketing from 'page/marketing';
import Commerce from 'page/commerce';
import Coworker from 'page/coworker';
import DemoMenu from 'page/demoMenu';
import Signup from 'page/signup';
import NotFound from 'page/notFound';

/** Option A: explicit registration – add one import + one entry here when adding a route */
const ROUTE_COMPONENTS = {
    'page-home': Home,
    'page-icon-test': IconTest,
    'page-user': User,
    'page-contacts': Contacts,
    'page-contact-detail': ContactDetail,
    'page-gate-gallery': GateGallery,
    'page-accounts': Accounts,
    'page-account-detail': AccountDetail,
    'page-leads': Leads,
    'page-lead-detail': LeadDetail,
    'page-opportunities': Opportunities,
    'page-opportunity-detail': OpportunityDetail,
    'page-cases': Cases,
    'page-case-detail': CaseDetail,
    'page-reports': Reports,
    'page-dashboards': Dashboards,
    'page-quotes': Quotes,
    'page-free-quote': FreeQuote,
    'page-marketing': Marketing,
    'page-commerce': Commerce,
    'page-coworker': Coworker,
    'page-demo-menu': DemoMenu,
    'page-signup': Signup,
};

/** Derived from routes.config: component name → nav page id (includes navHighlight for child routes) */
const ROUTE_TO_NAV_PAGE = Object.fromEntries(
    routes.filter((r) => r.navPage || r.navHighlight).map((r) => [r.component, r.navPage ?? r.navHighlight])
);

/** Derived from routes.config: nav page id → path for navigate() */
const NAV_PAGE_TO_PATH = Object.fromEntries(
    routes.filter((r) => r.navPage).map((r) => [r.navPage, r.navPath ?? r.path])
);

/** Derived from routes.config: nav page id → full route entry (label, icon, etc.) */
const NAV_PAGE_TO_ROUTE = Object.fromEntries(
    routes.filter((r) => r.navPage).map((r) => [r.navPage, r])
);

const STORAGE_KEY_DARK_MODE = 'slds-ui-dark-mode';
const IA_MODE_KEY = 'proto-kit-ia-mode';
const IA_MODE_EVENT = 'ia-mode-change';

export default class App extends LightningElement {
    route;
    _sldsVersion = 2;
    _darkMode = false;
    _currentApp = getPersistedAppId() || DEFAULT_APP_ID;
    selectedPanel = 'agentforce_panel';
    isPanelOpen = false;
    /** Coworker "Ask" tab state */
    isAskTabOpen = false;
    _askTabOriginPage = 'Home';
    /**
     * Pinned controls overlay vs push: unpinned (default on open) overlays
     * page content; pinned shrinks inner content regions to make room. Matches
     * core LEX Guidance Center / Agentforce panel behavior.
     */
    isPanelPinned = false;
    isAppLauncherOpen = false;
    /** IA mode state — drives nav rail label/icon overrides. Shape: { defaultTab, showHome, appName } */
    _iaState = null;
    /** V2 dual-nav: which nav item is currently selected ('coworker' or 'home') */
    _v2CurrentNav = null;

    get componentCtor() {
        if (!this.route) return NotFound;
        const name = this.route.component;
        return ROUTE_COMPONENTS[name] ?? NotFound;
    }

    /**
     * Full-screen routes (demo title screen, sign-up) opt out of CRM chrome via
     * `chromeless: true` in routes.config. The shell then renders the component
     * alone — no rail, header, panel, or utility bar.
     */
    get isChromeless() {
        return !!this.route?.chromeless;
    }

    get currentNavPage() {
        // V2: track which nav item is selected
        if (this._iaState?.mode === 'v2-inject-coworker' && this._v2CurrentNav) {
            return this._v2CurrentNav;
        }
        const name = this.route?.component;
        return name ? (ROUTE_TO_NAV_PAGE[name] ?? 'home') : 'home';
    }

    get currentApp() {
        return this._currentApp;
    }

    get currentAppVariant() {
        const app = getAppById(this._currentApp) || getAppById(DEFAULT_APP_ID);
        return app?.variant ?? 'standard';
    }

    /** Chrome choice for the active app: 'horizontal' (context bar) or 'vertical' (Suite rail). */
    get currentShell() {
        const app = getAppById(this._currentApp) || getAppById(DEFAULT_APP_ID);
        return app?.shell ?? 'horizontal';
    }

    get isVerticalShell() {
        return this.currentShell === 'vertical';
    }

    get isHorizontalShell() {
        return !this.isVerticalShell;
    }

    /** Hide secondary navigation in Demo 3 Coworker mode for cleaner experience. */
    get hideSecondaryNav() {
        return this._iaState?.appName === 'coworker';
    }

    /** Pages exposed in the current app's primary nav (Standard tabs / Suite rail). */
    get navItems() {
        const app = getAppById(this._currentApp) || getAppById(DEFAULT_APP_ID);
        const current = this.currentNavPage;
        const useCoworkerBranding = this._iaState?.appName === 'coworker';

        let items = app.pages
            .map((pageId) => NAV_PAGE_TO_ROUTE[pageId])
            .filter(Boolean)
            .map((r) => {
                const path = r.navPath ?? r.path;
                // When app name is "Coworker": override the Home rail item
                let label = r.navLabel;
                let icon = r.navIcon;
                if (useCoworkerBranding && r.navPage === 'home') {
                    label = 'Coworker';
                    // Use custom navIcon if provided (V2 uses sparkle), otherwise Einstein
                    icon = this._iaState?.navIcon || 'utility:einstein';
                }
                return {
                    page: r.navPage,
                    label,
                    icon,
                    path,
                    href: linkHref(path),
                    isCurrent: r.navPage === current,
                };
            });

        // V2: inject Coworker nav item at the top
        if (this._iaState?.mode === 'v2-inject-coworker' && this._iaState?.injectCoworker) {
            const coworkerItem = {
                page: this._iaState.injectCoworker.page,
                label: this._iaState.injectCoworker.label,
                icon: this._iaState.injectCoworker.icon,
                path: '/',
                href: linkHref('/'),
                isCurrent: this._iaState.injectCoworker.page === current,
            };
            items = [coworkerItem, ...items];
        }

        return items;
    }

    /**
     * Pages in the current app, shaped for the Console object switcher menu:
     * label, icon, and an isCurrent flag to drive the selected indicator.
     */
    get pagesInCurrentApp() {
        const current = this.currentNavPage;
        return this.navItems.map((item) => ({
            page: item.page,
            label: item.label,
            href: item.href,
            isCurrent: item.page === current,
        }));
    }

    /** All apps for the App Launcher (waffle), with isCurrent flag and href to defaultPath. */
    get appItems() {
        return apps.map((a) => ({
            id: a.id,
            label: a.label,
            href: linkHref(a.defaultPath, a.id),
            isCurrent: a.id === this._currentApp,
        }));
    }

    connectedCallback() {
        this._restorePreferences();
        this._sldsVersion = activeSLDSVersion();
        setCurrentAppForLinks(this._currentApp);
        setEditionFromApp(this._currentApp);
        this.unsubscribe = subscribe((route) => {
            this.route = route;
            const newApp = route?.app;
            if (newApp && newApp !== this._currentApp) {
                this._currentApp = newApp;
                persistAppId(newApp);
                setCurrentAppForLinks(newApp);
                setEditionFromApp(newApp);
            }
        });

        // IA mode: restore from localStorage and listen for changes
        const savedIa = localStorage.getItem(IA_MODE_KEY);
        if (savedIa) {
            try { this._iaState = JSON.parse(savedIa); } catch (e) { /* ignore */ }
        }
        this._handleIaModeBound = this._handleIaModeChange.bind(this);
        window.addEventListener(IA_MODE_EVENT, this._handleIaModeBound);

        // Global "skip the wait" shortcut: pressing 's' anywhere cuts any
        // active demo wait short (provisioning pill, turn-on). Guarded so it
        // never fires while typing in a form field (signup, chat textareas).
        this._handleSkipKeyBound = this._handleSkipKey.bind(this);
        window.addEventListener('keydown', this._handleSkipKeyBound);
    }

    _restorePreferences() {
        const savedVersion = localStorage.getItem(STORAGE_KEY_SLDS_VERSION);
        const savedDarkMode = localStorage.getItem(STORAGE_KEY_DARK_MODE);
        const version = savedVersion === '1' ? 1 : 2;
        if (savedDarkMode === 'true' && version === 2) {
            this._darkMode = true;
            document.body.classList.add('slds-color-scheme_dark');
        } else if (savedDarkMode === 'false') {
            this._darkMode = false;
            document.body.classList.remove('slds-color-scheme_dark');
        }
    }

    disconnectedCallback() {
        this.unsubscribe?.();
        window.removeEventListener(IA_MODE_EVENT, this._handleIaModeBound);
        window.removeEventListener('keydown', this._handleSkipKeyBound);
    }

    _handleIaModeChange(event) {
        this._iaState = event.detail || null;
        // V2: initialize to default nav item (coworker)
        if (this._iaState?.mode === 'v2-inject-coworker') {
            this._v2CurrentNav = this._iaState.defaultNav || 'coworker';
        } else {
            this._v2CurrentNav = null;
        }
        // seedDemo() fires this on every demo launch, so it's the clean place
        // to reset the persistent shell's panel state. Otherwise a panel left
        // open in a prior demo (e.g. Demo 2's Coworker panel) would still be
        // open when landing in a freshly-seeded demo — Demo 3 in particular
        // should land with the panel closed.
        this.isPanelOpen = false;
        this.isPanelPinned = false;
    }

    /**
     * 's' → skip any active demo wait. Ignored when a form control has focus
     * (so typing an 's' into signup / a chat box never skips), or when a
     * modifier is held (leaves Cmd/Ctrl+S etc. alone). Uses composedPath so it
     * sees the focused element through synthetic shadow boundaries.
     */
    _handleSkipKey(event) {
        if (!event.key || event.key.toLowerCase() !== SKIP_KEY) return;
        if (event.metaKey || event.ctrlKey || event.altKey) return;
        const path = event.composedPath ? event.composedPath() : [];
        const target = path[0] || event.target;
        const tag = target?.tagName ? target.tagName.toLowerCase() : '';
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
        if (target?.isContentEditable) return;
        requestSkip();
    }

    async handleToggleSLDS() {
        await toggleSLDS();
        this._sldsVersion = activeSLDSVersion();
        localStorage.setItem(STORAGE_KEY_SLDS_VERSION, String(this._sldsVersion));
        if (this._sldsVersion !== 2 && this._darkMode) {
            this._darkMode = false;
            document.body.classList.remove('slds-color-scheme_dark');
            localStorage.setItem(STORAGE_KEY_DARK_MODE, 'false');
        }
    }

    handleToggleDarkMode() {
        this._darkMode = !this._darkMode;
        document.body.classList.toggle('slds-color-scheme_dark', this._darkMode);
        localStorage.setItem(STORAGE_KEY_DARK_MODE, String(this._darkMode));
    }

    handleNavNavigate(event) {
        const page = event.detail?.page;

        // V2: clicking Coworker or Home switches view in home.js
        if (this._iaState?.mode === 'v2-inject-coworker' && (page === 'coworker' || page === 'home')) {
            this._v2CurrentNav = page;
            window.dispatchEvent(new CustomEvent('v2-nav-switch', {
                detail: { page }
            }));
            return;
        }

        const path = page ? NAV_PAGE_TO_PATH[page] : '/';
        navigate(path);
    }

    handleAppSwitch(event) {
        const appId = event.detail?.app;
        const target = getAppById(appId);
        if (!target) return;
        this._currentApp = appId;
        persistAppId(appId);
        setCurrentAppForLinks(appId);
        setEditionFromApp(appId);
        navigate(target.defaultPath);
    }

    /** Open the full-screen App Launcher overlay. */
    handleOpenAppLauncher() {
        this.isAppLauncherOpen = true;
    }

    /** Close the App Launcher overlay (dispatched by ui-app-launcher on close/Esc). */
    handleCloseAppLauncher() {
        this.isAppLauncherOpen = false;
    }

    /**
     * Combined app-list shape for the App Launcher:
     * includes icon, description, and the "starred" flag (stub, not persisted yet).
     */
    get appLauncherApps() {
        return apps.map((a) => ({
            id: a.id,
            label: a.label,
            icon: a.icon,
            description: a.description,
            href: linkHref(a.defaultPath, a.id),
            isCurrent: a.id === this._currentApp,
            isStarred: a.edition !== 'freemium', // prototype: star everything except Freemium
        }));
    }

    /**
     * Flat "All Items" list for the App Launcher. Union of every nav-item across
     * every app; deduplicated by navPage. Each entry is navigable via href.
     */
    get appLauncherAllItems() {
        const seen = new Set();
        const out = [];
        for (const a of apps) {
            for (const pageId of a.pages) {
                if (seen.has(pageId)) continue;
                seen.add(pageId);
                const r = NAV_PAGE_TO_ROUTE[pageId];
                if (!r) continue;
                const path = r.navPath ?? r.path;
                out.push({
                    page: r.navPage,
                    label: r.navLabel,
                    icon: r.navIcon,
                    description: r.navDescription,
                    href: linkHref(path, a.id),
                });
            }
        }
        return out.sort((x, y) => x.label.localeCompare(y.label));
    }

    handlePanelSelect(event) {
        this.selectedPanel = event.detail?.name ?? this.selectedPanel;
        this.isPanelOpen = true;
        // Open in overlay mode by default; user pins explicitly.
        this.isPanelPinned = false;
    }

    handlePanelClose() {
        this.isPanelOpen = false;
        this.isPanelPinned = false;
    }

    handlePanelPinToggle() {
        this.isPanelPinned = !this.isPanelPinned;
    }

    // ─── Coworker "Ask" tab ────────────────────────────────────────────

    /** Dynamic label: "Ask: Home", "Ask: Contacts", etc. */
    get askTabLabel() {
        return `Ask: ${this._askTabOriginPage}`;
    }

    /** Open the Ask tab — dispatches a window event so the current page can show it inline. */
    handleAskOpen() {
        const currentRoute = getCurrentRoute();
        const routeEntry = routes.find((r) => r.component === currentRoute?.component);
        this._askTabOriginPage = routeEntry?.navLabel || routeEntry?.title || 'Home';
        this.isAskTabOpen = true;
        window.dispatchEvent(new CustomEvent('coworker-ask-open'));
    }

    /** Close the Ask tab. */
    handleAskClose() {
        this.isAskTabOpen = false;
    }

    get panelClasses() {
        const open = this.isPanelOpen ? 'slds-is-open coreapp-dockedPanel_open' : '';
        return `coreapp-dockedPanel slds-panel slds-size_medium slds-panel_docked slds-panel_docked-right ${open}`;
    }

    /**
     * State classes on .app-body so descendants can react. Two distinct flags:
     *   is-panel-open   — panel is visible (overlay or push)
     *   is-panel-pinned — push mode: inner content regions opt into shrinking
     *                     via the --coreapp-page-content-offset CSS variable
     */
    get appBodyClasses() {
        const open = this.isPanelOpen ? 'is-panel-open' : '';
        const pinned = this.isPanelPinned ? 'is-panel-pinned' : '';
        return `app-body ${open} ${pinned}`;
    }

    get appBodySuiteClasses() {
        const open = this.isPanelOpen ? 'is-panel-open' : '';
        const pinned = this.isPanelPinned ? 'is-panel-pinned' : '';
        return `app-body app-body_suite ${open} ${pinned}`;
    }

    handleNavigateBack() {
        history.back();
    }
}
