import { LightningElement } from 'lwc';
import { subscribe, navigate, linkHref, setCurrentAppForLinks } from '../../../router';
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
import Home from 'page/home';
import Builder from 'page/builder';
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
import NbfSelectEdition from 'page/nbfSelectEdition';
import NbfPayment from 'page/nbfPayment';
import NbfReview from 'page/nbfReview';
import NbfConfirmation from 'page/nbfConfirmation';
import DigitalWallet from 'page/digitalWallet';
import NotFound from 'page/notFound';

/** Option A: explicit registration – add one import + one entry here when adding a route */
const ROUTE_COMPONENTS = {
    'page-home': Home,
    'page-builder': Builder,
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
    'page-nbf-select-edition': NbfSelectEdition,
    'page-nbf-payment': NbfPayment,
    'page-nbf-review': NbfReview,
    'page-nbf-confirmation': NbfConfirmation,
    'page-digital-wallet': DigitalWallet,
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

export default class App extends LightningElement {
    route;
    _sldsVersion = 2;
    _darkMode = false;
    _currentApp = getPersistedAppId() || DEFAULT_APP_ID;
    selectedPanel = 'agentforce_panel';
    isPanelOpen = false;
    /**
     * Pinned controls overlay vs push: unpinned (default on open) overlays
     * page content; pinned shrinks inner content regions to make room. Matches
     * core LEX Guidance Center / Agentforce panel behavior.
     */
    isPanelPinned = false;
    isAppLauncherOpen = false;

    get componentCtor() {
        if (!this.route) return NotFound;
        const name = this.route.component;
        return ROUTE_COMPONENTS[name] ?? NotFound;
    }

    get showThemeSwitcher() {
        // Hidden on the Digital Wallet mock so the floating switcher doesn't
        // sit on top of the static-image host page.
        return this.route?.component !== 'page-digital-wallet';
    }

    get currentNavPage() {
        // Prefer per-route lookup so multiple routes pointing at the same
        // component (e.g. Digital Wallet's four nav tabs all rendering
        // page-digital-wallet) each highlight their own nav entry.
        if (this.route?.path) {
            const r = routes.find((entry) => entry.path === this.route.path);
            if (r?.navPage) return r.navPage;
            if (r?.navHighlight) return r.navHighlight;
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

    /** Chrome-less builder surface: renders only the routed component, no shell chrome. */
    get isBuilderShell() {
        return this.currentShell === 'builder';
    }

    get isHorizontalShell() {
        return !this.isVerticalShell && !this.isBuilderShell;
    }

    /** Pages exposed in the current app's primary nav (Standard tabs / Suite rail). */
    get navItems() {
        const app = getAppById(this._currentApp) || getAppById(DEFAULT_APP_ID);
        const current = this.currentNavPage;
        return app.pages
            .map((pageId) => NAV_PAGE_TO_ROUTE[pageId])
            .filter(Boolean)
            .map((r) => {
                const path = r.navPath ?? r.path;
                return {
                    page: r.navPage,
                    label: r.navLabel,
                    icon: r.navIcon,
                    path,
                    href: linkHref(path),
                    isCurrent: r.navPage === current,
                };
            });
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

    get isPanelOverlay() {
        // Only render the overlay container while the panel is actually
        // open. Without this gate, our `.app-panel_overlay` styles (which
        // override SLDS's `slds-is-open` slide-out behavior) would keep
        // the panel visible after close.
        return this.selectedPanel === 'purchase_panel' && this.isPanelOpen;
    }

    get showUtilityBar() {
        // Hidden on the Digital Wallet route. The utility bar is fixed-position
        // bottom of viewport and would otherwise overlap the static-image
        // wallet mock and cover the purchase panel's sticky footer when the
        // cart opens.
        return this.route?.component !== 'page-digital-wallet';
    }

    get isPanelInline() {
        return this.selectedPanel !== 'purchase_panel';
    }

    get panelClasses() {
        // Purchase panel is wider than the standard utility panels (Agentforce,
        // Trailhead, etc.) to fit the cart-item card and footer CTA without
        // crowding. It also overlays the page content (does not push it left)
        // via the app-panel_overlay modifier. Other panels keep their existing
        // pushed-layout behavior.
        const isPurchase = this.selectedPanel === 'purchase_panel';
        const sizeClass = isPurchase ? 'slds-size_x-large' : 'slds-size_medium';
        const overlayClass = isPurchase ? 'app-panel_overlay' : '';
        const open = this.isPanelOpen ? 'slds-is-open coreapp-dockedPanel_open' : '';
        return `coreapp-dockedPanel slds-panel ${sizeClass} slds-panel_docked slds-panel_docked-right ${overlayClass} ${open}`;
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
