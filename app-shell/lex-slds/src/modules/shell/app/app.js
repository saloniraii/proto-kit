import { LightningElement, track } from 'lwc';
import { subscribe, navigate, linkHref, setCurrentAppForLinks } from '../../../router';
import { openPanel, closePanel, togglePanel } from '../../../store/callStore';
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
import WorkMode from 'page/workMode';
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
    'page-work-mode': WorkMode,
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
    isDialerOpen = false;
    dialRequest = null;
    /**
     * Work Mode Version 9's Conversation panel is ported from the
     * voice-dialer-v2 (voice-dialer-v4) reference repo and pops the ported
     * shell-softphone-widget instead of the lighter ui-dialer widget every
     * other version/page uses — see FigmaWorkModeV2.requestDial(), which
     * tags each "dial" event's detail.widget as 'softphone' only for V9.
     */
    @track isSoftphoneOpen = false;
    @track softphoneDialRequest = null;
    /**
     * Work Mode Version 9 has its own docked black shell-softphone-widget
     * (see isSoftphoneOpen above) instead of the plain ui-dialer every
     * other version/page uses. Rather than showing two competing "Phone"
     * entry points in the footer, ui-todo-list-strip's single Phone button
     * switches to a black-themed variant that opens/closes the softphone
     * widget while V9 is active — see the "workmodeversionchange" window
     * event FigmaWorkModeV2 fires (on mount, version-dropdown change, and
     * teardown) and handleSoftphoneToggle below.
     */
    @track isWorkModeV9Active = false;
    /**
     * Work Mode Version 10 pops the ported srinivas-majji/softphone "GA -
     * Utility bar" Omni Channel panel (ui-inbox-panel, docked-composer chrome
     * wrapping the embedded ui-softphone) instead of the plain ui-dialer every
     * other version/page uses. Only V10 sets this — see requestDial() in
     * FigmaWorkModeV2 and the "workmodeversionchange" window event.
     */
    @track isWorkModeV10Active = false;
    /** Work Mode Version 11 uses the explorations softphone from srinivas-majji/softphone repo. */
    @track isWorkModeV11Active = false;
    /** Work Mode Version 13 is a V10 behavioral clone using the same Omni Channel panel. */
    @track isWorkModeV13Active = false;
    /** Work Mode Version 14 CallLog is a V13 clone using the same Omni Channel panel. */
    @track isWorkModeV14Active = false;
    /** Whether V10's docked ui-inbox-panel (Omni Channel) is open. */
    isInboxPanelOpen = false;
    /** Click-to-dial payload forwarded to ui-inbox-panel ({ number, name, token }). */
    inboxDialRequest = null;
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
        this._workModeVersionHandler = (event) => {
            this.isWorkModeV9Active = !!event.detail?.isVersion9;
            this.isWorkModeV10Active = !!event.detail?.isVersion10;
            this.isWorkModeV11Active = !!event.detail?.isVersion11;
            this.isWorkModeV13Active = !!event.detail?.isVersion13;
            this.isWorkModeV14Active = !!event.detail?.isVersion14;
            console.log('[App] workmodeversionchange received:', {
                isV9: this.isWorkModeV9Active,
                isV10: this.isWorkModeV10Active,
                isV11: this.isWorkModeV11Active,
                isV13: this.isWorkModeV13Active,
                isV14: this.isWorkModeV14Active,
                useSoftphoneFooterVariant: this.useSoftphoneFooterVariant
            });
        };
        window.addEventListener('workmodeversionchange', this._workModeVersionHandler);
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
        if (this._workModeVersionHandler) {
            window.removeEventListener('workmodeversionchange', this._workModeVersionHandler);
        }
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

    handlePhoneToggle() {
        this.isDialerOpen = !this.isDialerOpen;
    }

    handleDialerClose() {
        this.isDialerOpen = false;
    }

    handleSoftphoneClose() {
        this.isSoftphoneOpen = false;
    }

    /** Fired by ui-inbox-panel's close/minimize buttons — V10's Omni Channel panel. */
    handleInboxPanelClose() {
        this.isInboxPanelOpen = false;
    }

    /**
     * Footer "Phone" button pressed while Work Mode V9, V10, or V11 is active —
     * open/close the docked softphone/Omni Channel widget directly. Mirrors
     * handlePhoneToggle's open/close semantics for the ui-dialer widget.
     */
    handleSoftphoneToggle() {
        console.log('[App] handleSoftphoneToggle called', {
            isV10Active: this.isWorkModeV10Active,
            isV11Active: this.isWorkModeV11Active,
            isV13Active: this.isWorkModeV13Active,
            isV14Active: this.isWorkModeV14Active,
            isSoftphoneOpen: this.isSoftphoneOpen
        });
        if (this.isWorkModeV10Active || this.isWorkModeV13Active || this.isWorkModeV14Active) {
            this.isInboxPanelOpen = !this.isInboxPanelOpen;
            return;
        }
        this.isSoftphoneOpen = !this.isSoftphoneOpen;
        console.log('[App] Set isSoftphoneOpen to:', this.isSoftphoneOpen);

        // V11: Open the explorations softphone panel via callStore
        if (this.isWorkModeV11Active && this.isSoftphoneOpen) {
            openPanel();
            console.log('[App] Called openPanel() for V11');
        } else if (this.isWorkModeV11Active && !this.isSoftphoneOpen) {
            closePanel();
            console.log('[App] Called closePanel() for V11');
        }
    }

    /** True while V9's softphone widget should be the footer's black-pill Phone action. V11 uses regular button. */
    get useSoftphoneFooterVariant() {
        return this.isWorkModeV9Active;
    }

    /** True for V11 which uses regular button style but fires softphone event */
    get useV11PhoneVariant() {
        return this.isWorkModeV11Active;
    }

    /**
     * True while V10, V13, or V14 is active: the footer's Phone action is replaced
     * entirely by the left-positioned "Omni Inbox" trigger (see todoListStrip's
     * useOmniVariant), styled after srinivas-majji/softphone's omniBar
     * util__phone--bar. V9/every other version keeps the right-side button.
     */
    get useOmniFooterVariant() {
        return this.isWorkModeV10Active || this.isWorkModeV13Active || this.isWorkModeV14Active;
    }

    /**
     * V14 uses the omni rail (left sidebar) instead of the footer toolbar,
     * so hide the footer entirely for V14. All other versions show the footer.
     */
    get shouldShowFooter() {
        return !this.isWorkModeV14Active;
    }

    /** Reflects the correct widget's open state on the single footer Phone button. */
    get isFooterPhoneOpen() {
        if (this.isWorkModeV10Active || this.isWorkModeV13Active || this.isWorkModeV14Active) return this.isInboxPanelOpen;
        return (this.isWorkModeV9Active || this.isWorkModeV11Active) ? this.isSoftphoneOpen : this.isDialerOpen;
    }

    /**
     * Matches the softphone widget's own mock missed-calls (2) + unread
     * voicemails (2) count — see shell/softphoneWidget's _recentCalls /
     * _vmInboxItems seed data — so the footer pill's badge stays in sync
     * with the reference repo's own vd-utilbar-dialer pill-badge total.
     */
    get softphoneFooterBadgeCount() {
        // V10/V13: No badge count - active call indicator is shown as pulsing dot instead
        return 0;
    }

    /** Debug getter to check if V11 softphone should show */
    get shouldShowV11Softphone() {
        const result = this.isSoftphoneOpen && this.isWorkModeV11Active;
        console.log('[App] shouldShowV11Softphone:', {
            isSoftphoneOpen: this.isSoftphoneOpen,
            isWorkModeV11Active: this.isWorkModeV11Active,
            result
        });
        return result;
    }

    /**
     * Transform softphoneDialRequest format from { phone, name, ts } to
     * { number, name, token } for explorations softphone compatibility.
     */
    get explorationsSoftphoneDialRequest() {
        if (!this.softphoneDialRequest) return null;
        return {
            number: this.softphoneDialRequest.phone,
            name: this.softphoneDialRequest.name,
            token: this.softphoneDialRequest.ts
        };
    }

    /**
     * The theme switcher's floating palette icon is fixed to the same
     * bottom-right corner as the footer's Phone button/tab, and kept
     * colliding with it — V9's black pill (plus its red badge), the regular
     * ui-dialer widget once open, and even at rest it was sitting right on
     * top of the footer. Rather than keep chasing per-state overlap fixes,
     * it's turned off entirely for this demo — always hidden regardless of
     * which Work Mode version or widget is active.
     */
    get showThemeSwitcher() {
        return false;
    }

    /**
     * A page (e.g. Work Mode's Call-lead flow, or a record page's pinned
     * Phone field) requested the softphone dialer. Auto-pop the docked
     * widget pre-filled with the number/name — user still presses Call.
     * New object identity each time so the dialer's @api setter always
     * fires, even if the same number is dialed twice in a row.
     *
     * Work Mode Version 9 pops the softphone widget instead of ui-dialer, via
     * detail.widget = 'softphone'. Version 10 pops the ported Omni Channel
     * panel (ui-inbox-panel) based on isWorkModeV10Active.
     * Every other version uses the plain ui-dialer widget.
     */
    handleDial(event) {
        const { phone, name, widget } = event.detail || {};
        // V10, V13, and V14 use the ported Omni Channel panel (ui-inbox-panel + ui-softphone)
        if (this.isWorkModeV10Active || this.isWorkModeV13Active || this.isWorkModeV14Active) {
            this.inboxDialRequest = { number: phone, name, token: Date.now() };
            this.isInboxPanelOpen = true;
            return;
        }
        // V11: explorations softphone - open panel via callStore
        if (this.isWorkModeV11Active) {
            this.softphoneDialRequest = { phone, name, ts: Date.now() };
            this.isSoftphoneOpen = true;
            openPanel();
            console.log('[App] V11 dial - opened panel and set softphoneDialRequest:', { phone, name });
            return;
        }
        // V9 uses shell-softphone-widget
        if (widget === 'softphone') {
            this.softphoneDialRequest = { phone, name, ts: Date.now() };
            this.isSoftphoneOpen = true;
            return;
        }
        // All other versions use ui-dialer
        this.dialRequest = { phone, name, ts: Date.now() };
        this.isDialerOpen = true;
    }

    handleNavigateBack() {
        history.back();
    }
}
