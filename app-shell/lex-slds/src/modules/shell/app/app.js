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
import SalesforceGo from 'page/salesforceGo';
import Feature from 'page/feature';
import Section from 'page/section';
import InitialSetup from 'page/initialSetup';
import ObjectManager from 'page/objectManager';
import MulesoftIntegrations from 'page/mulesoftIntegrations';
import PartnerCreateConnection from 'page/partnerCreateConnection';
import PartnerConnectionDetail from 'page/partnerConnectionDetail';
import PartnerFlowBuilder from 'page/partnerFlowBuilder';
import EacSetup from 'page/eacSetup';
import SchedulingPolicyEdit from 'page/schedulingPolicyEdit';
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
    'page-salesforce-go': SalesforceGo,
    'page-feature': Feature,
    'page-section': Section,
    'page-initial-setup': InitialSetup,
    'page-object-manager': ObjectManager,
    'page-mulesoft-integrations': MulesoftIntegrations,
    'page-partner-create-connection': PartnerCreateConnection,
    'page-partner-connection-detail': PartnerConnectionDetail,
    'page-partner-flow-builder': PartnerFlowBuilder,
    'page-eac-setup': EacSetup,
    'page-scheduling-policy-edit': SchedulingPolicyEdit,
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

    get currentNavPage() {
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
            const prevRoutePath = this.route?.path;
            this.route = route;
            const newApp = route?.app;
            if (newApp && newApp !== this._currentApp) {
                this._currentApp = newApp;
                persistAppId(newApp);
                setCurrentAppForLinks(newApp);
                setEditionFromApp(newApp);
            }
            // Reset the scroll region on every real path change so a
            // navigation always lands the user at the top of the new
            // page (Home → feature card → feature page was carrying
            // the landing's scrollTop across, which read as a bug).
            // Skipped on the very first subscribe fire (no prev path
            // means we're bootstrapping — the DOM's scrollTop is
            // already 0 there anyway) and on same-path notifications
            // (rare, but a query-only change shouldn't yank the user).
            if (prevRoutePath && route?.path && prevRoutePath !== route.path) {
                this._resetPageScroll();
            }
        });
    }

    /**
     * Send the shell's scrollable region back to the top. `.app-main`
     * is the overflow-auto container that hosts routed pages (see
     * app.css) and is present in both the v1 and v2 layouts — we hit
     * every match so whichever SLDS variant is active gets reset.
     * `window.scrollTo` is a fallback for the rare case where a page
     * bypasses `.app-main` and lets the document scroll instead.
     *
     * requestAnimationFrame defers the reset until after LWC has
     * swapped the routed page's DOM in — a synchronous reset would
     * fire against the outgoing page's layout in some edge cases.
     */
    _resetPageScroll() {
        const scroll = () => {
            const mains = this.template.querySelectorAll('.app-main');
            mains.forEach((el) => {
                el.scrollTop = 0;
                el.scrollLeft = 0;
            });
            if (typeof window !== 'undefined' && window.scrollTo) {
                window.scrollTo(0, 0);
            }
        };
        if (typeof requestAnimationFrame === 'function') {
            requestAnimationFrame(scroll);
        } else {
            scroll();
        }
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
