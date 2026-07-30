import { LightningElement } from 'lwc';
import Toast from 'lightning/toast';
import DemoModal from 'ui/demoModal';
import { getCurrentEdition, subscribe } from '../../../build/editionContext';
import { getRecipesForEdition } from 'data/spotlightRecipes';
import { linkHref, navigate } from '../../../router';
import { getAllContacts } from 'data/contacts';
import { getAllAccounts } from 'data/accounts';
import { getAllOpportunities } from 'data/opportunities';
import {
    getActiveDemo,
    getDemo1Reveal,
    setDemo1Reveal,
    getDemo2Setup,
    setDemo2Setup,
    startProvisioning,
    seedDemo,
    EVENTS,
    STORAGE_KEYS,
} from 'demo/demoConfig';

/**
 * Home page — edition-aware. For Suite editions (Starter / Pro Suite /
 * Freemium), renders the production Easy Home pattern: sub-tab strip
 * (Home / Getting Started), wide light-blue spotlight card, 6-card grid.
 * Getting Started tab is a purple-emphasis hero + Video Overview + Product
 * Guided Tours two-up. For Standard/Console (edition=full), renders the
 * original LBC gallery.
 *
 * IA Mode support: When an IA mode is set via the proto-menu, the tab
 * strip reconfigures to show different tab orders/content per mode.
 * See iaOptionsPanel for mode definitions.
 */

const IA_MODE_KEY = 'proto-kit-ia-mode';
const IA_MODE_EVENT = 'ia-mode-change';

const PRIMARY_TILE_ICONSTYLES = {
    'import-contacts': 'educationIcon',
    'set-deal-stages': 'settingsIcon',
    'first-forecast': 'educationIcon',
    'case-setup': 'educationIcon',
    'invite-team': 'settingsIcon',
    'service-console': 'settingsIcon',
    'eci-setup': 'agentforceIcon',
    'campaign-first': 'marketingIcon',
    'first-contact': 'educationIcon',
    'first-email': 'marketingIcon',
    'try-quotes': 'salesIcon',
    'slack-connect': 'serviceIcon',
    'explore-marketing': 'marketingIcon',
    'upgrade-nudge': 'settingsIcon',
};

const GUIDED_TOURS = [
    {
        key: 'sales',
        iconName: 'standard:lead',
        iconStyle: 'tour-icon tour-icon_sales',
        title: 'Sales: Process Your First Lead',
        description: 'Manage a lead from start to closed opportunity',
    },
    {
        key: 'marketing',
        iconName: 'standard:email',
        iconStyle: 'tour-icon tour-icon_marketing',
        title: 'Marketing: Send Your First Marketing Email',
        description: 'Design an email, select an audience (such as leads or contacts) and send it directly in just a few minutes.',
    },
    {
        key: 'service',
        iconName: 'standard:case',
        iconStyle: 'tour-icon tour-icon_service',
        title: 'Service: Support Your Customers with Cases',
        description: 'Organize customer service and maintain a clear history of interactions and solutions.',
    },
];

const VIDEO_LIST = [
    { key: 'welcome-tour', title: '"Welcome to Salesforce" Tour', description: 'A guided tour of the Salesforce interface', isCurrent: true },
    { key: 'what-is', title: 'What is Salesforce?', description: 'Explaining what Salesforce does and why users need it', hasWatchNowButton: true },
    { key: 'vocab', title: 'Vocabulary Primer', description: 'Teaching Salesforce terminology (objects, fields, etc.)' },
];

export default class Home extends LightningElement {
    inputValue = '';
    checkboxGroupValues = [];
    selectedRadioValue = 'option1';
    selectedComboboxValue = 'option1';
    sliderValue = 50;
    textAreaValue = '';
    dateValue = '';
    toggleValue = false;

    _edition = getCurrentEdition();
    _unsub;
    activeTab = 'home';
    _isAskOpen = false;
    /** IA mode decisions: { defaultTab, showHome, appName } or null */
    _iaState = null;
    /** Demo 1 reveal style: 'plain' (Option 1) | 'coachmark' (Option 2). */
    _demo1Reveal = getDemo1Reveal();
    /** Demo 2 setup style: 'fullscreen' (Option 1) | 'panel-only' (Option 2). */
    _demo2Setup = getDemo2Setup();
    /** Variants menu open state */
    _isVariantsMenuOpen = false;
    /** Persona access mode: 'admin' | 'enduser' */
    _access = 'admin';

    connectedCallback() {
        this._unsub = subscribe((edition) => { this._edition = edition; });
        this._handleAskOpenBound = this._handleAskOpenEvent.bind(this);
        window.addEventListener('coworker-ask-open', this._handleAskOpenBound);

        // IA mode: restore from localStorage and listen for changes
        const saved = localStorage.getItem(IA_MODE_KEY);
        if (saved) {
            try { this._iaState = JSON.parse(saved); } catch (e) { /* ignore */ }
        }
        if (this._iaState) {
            this._applyIaModeDefault();
        }
        this._handleIaModeBound = this._handleIaModeChange.bind(this);
        window.addEventListener(IA_MODE_EVENT, this._handleIaModeBound);

        // Keep the Demo 1 reveal toggle label in sync if the style changes.
        this._handleDemo1RevealBound = this._handleDemo1RevealChange.bind(this);
        window.addEventListener(EVENTS.demo1RevealChange, this._handleDemo1RevealBound);

        // Keep the Demo 2 setup toggle label in sync if the style changes.
        this._handleDemo2SetupBound = this._handleDemo2SetupChange.bind(this);
        window.addEventListener(EVENTS.demo2SetupChange, this._handleDemo2SetupBound);

        // Initialize persona from localStorage
        this._access = localStorage.getItem(STORAGE_KEYS.access) || 'admin';

        // V2 dual-nav: listen for nav switches
        this._handleV2NavSwitchBound = this._handleV2NavSwitch.bind(this);
        window.addEventListener('v2-nav-switch', this._handleV2NavSwitchBound);
    }
    disconnectedCallback() {
        this._unsub?.();
        window.removeEventListener('coworker-ask-open', this._handleAskOpenBound);
        window.removeEventListener(IA_MODE_EVENT, this._handleIaModeBound);
        window.removeEventListener(EVENTS.demo1RevealChange, this._handleDemo1RevealBound);
        window.removeEventListener(EVENTS.demo2SetupChange, this._handleDemo2SetupBound);
        window.removeEventListener('v2-nav-switch', this._handleV2NavSwitchBound);
    }

    _handleV2NavSwitch(event) {
        const page = event.detail?.page;
        const tab = event.detail?.tab;
        if (page === 'coworker') {
            this.activeTab = 'coworker';
        } else if (page === 'home') {
            // If a specific tab is requested, use that, otherwise default to 'home'
            this.activeTab = tab || 'home';
        }
    }

    _handleDemo1RevealChange(event) {
        this._demo1Reveal = event.detail?.style || getDemo1Reveal();
    }

    _handleDemo2SetupChange(event) {
        this._demo2Setup = event.detail?.style || getDemo2Setup();
    }

    _handleIaModeChange(event) {
        this._iaState = event.detail || null;
        this._isAskOpen = false;
        this._applyIaModeDefault();
    }

    /** Set the active tab to the configured default landing tab */
    _applyIaModeDefault() {
        if (!this._iaState) {
            this.activeTab = 'home';
            return;
        }
        // V2: default to coworker
        if (this._iaState.mode === 'v2-inject-coworker') {
            this.activeTab = this._iaState.defaultNav || 'coworker';
            return;
        }
        this.activeTab = this._iaState.defaultTab || 'getting-started';
    }

    _handleAskOpenEvent() {
        this._isAskOpen = true;
        this.activeTab = '__ask__';
    }

    get showAskTab() { return this._isAskOpen && this.activeTab === '__ask__'; }

    handleAskClose() {
        this._isAskOpen = false;
        this.activeTab = 'home';
    }

    get isSuiteEdition() { return this._edition !== 'full'; }
    get isGalleryEdition() { return !this.isSuiteEdition; }
    get isFreemium() { return this._edition === 'freemium'; }

    get tabs() {
        // If an IA state is active, build tabs from decisions
        if (this._iaState) {
            return this._iaModeTabConfig;
        }
        // Default: original Home + Getting Started
        const items = [
            { name: 'home', label: 'Home' },
            { name: 'getting-started', label: 'Getting Started' },
        ];
        if (this._isAskOpen) {
            items.push({ name: '__ask__', label: '* Ask: Home' });
        }
        return items;
    }

    /** Build tab config from IA decision state */
    get _iaModeTabConfig() {
        const s = this._iaState;

        // V2: Home shows Home + Getting Started tabs
        if (s?.mode === 'v2-inject-coworker' && s?.showHomeTabs) {
            return [
                { name: 'home', label: 'Home' },
                { name: 'getting-started', label: 'Getting Started' },
            ];
        }

        const defaultTab = s.defaultTab || 'getting-started';
        const defaultLabel = defaultTab === 'coworker' ? 'Coworker' : 'Getting Started';

        const items = [{ name: defaultTab, label: defaultLabel }];

        // Demo 3 is "all focus on Coworker": show only the Coworker tab — no
        // Getting Started sibling, no Home. Every other IA mode keeps the
        // paired sibling tab.
        const activeDemo = getActiveDemo();
        if (activeDemo !== '3') {
            const otherTab = defaultTab === 'coworker' ? 'getting-started' : 'coworker';
            const otherLabel = otherTab === 'coworker' ? 'Coworker' : 'Getting Started';
            items.push({ name: otherTab, label: otherLabel });
            if (s.showHome) {
                items.push({ name: 'home', label: 'Home' });
            }
        }
        return items;
    }

    get hasIaMode() { return !!this._iaState; }

    /** Page title shown in the sub-tab strip — changes based on app name decision */
    get pageTitle() {
        // V2: title is always "Home" when viewing Home app
        if (this._iaState?.mode === 'v2-inject-coworker') {
            return 'Home';
        }
        if (this._iaState?.appName === 'coworker') {
            return 'Coworker';
        }
        return 'Home';
    }

    /**
     * The sub-tab strip visibility:
     * - V2: hide when viewing Coworker, show when viewing Home
     * - Demo 3: always hidden (single Coworker app)
     * - All others: always shown
     */
    get showSubTabStrip() {
        // V2: show tabs only when viewing Home app
        if (this._iaState?.mode === 'v2-inject-coworker') {
            return this.activeTab === 'home' || this.activeTab === 'getting-started';
        }
        // Demo 3: hide tabs (single Coworker app)
        const activeDemo = getActiveDemo();
        return activeDemo !== '3';
    }

    get showHomeTab() { return !this._isAskOpen && this.activeTab === 'home'; }
    get showGettingStartedTab() { return !this._isAskOpen && this.activeTab === 'getting-started'; }
    get showCoworkerTab() { return this.activeTab === 'coworker'; }

    /**
     * The coworker wrapper reclaims the sub-tab strip's height when the strip is
     * hidden (Demo 3), so the full-screen coworker fills the space with no gap.
     */
    get coworkerWrapClass() {
        return this.showSubTabStrip
            ? 'home-suite__coworker-wrap'
            : 'home-suite__coworker-wrap home-suite__coworker-wrap_full';
    }

    /**
     * Show the standalone IA proto-menu only when no page-coworker is rendered
     * (it has its own). Suppressed inside ALL seeded demos (1, 2 and 3): a
     * running demo shows only the quiet back-to-menu affordance, never the IA
     * authoring sandbox. The IA-options tool stays available only in free-roam
     * (no active demo).
     */
    get showIaProtoMenu() {
        if (getActiveDemo()) return false;
        return this.activeTab !== 'coworker' && !this.showAskTab;
    }

    // ─── IA Options panel (standalone, when not on Coworker tab) ─────
    _isIaOptionsOpen = false;

    get isIaOptionsOpen() {
        return this._isIaOptionsOpen;
    }

    handleIaOptionsToggle() {
        this._isIaOptionsOpen = !this._isIaOptionsOpen;
    }

    handleIaOptionsClose() {
        this._isIaOptionsOpen = false;
    }

    handleTabChange(event) {
        const name = event.detail.name;
        this.activeTab = name;
        // If switching away from Ask, close it
        if (name !== '__ask__') {
            this._isAskOpen = false;
        }
    }

    /**
     * Subtle back-to-menu affordance on the product view, so every demo can
     * return to the title screen. Only shown inside a seeded demo, and not
     * while page-coworker is on screen (it carries its own "← Menu").
     */
    get showBackToMenu() {
        return !!getActiveDemo() && this.activeTab !== 'coworker' && !this.showAskTab;
    }

    /**
     * Demo 1 reveal toggle — shown next to the back-to-menu button, but ONLY in
     * Demo 1 (the zero-touch signup story owns the two reveal options). Lets a
     * presenter flip between Option 1 (plain, no-frills — the default) and
     * Option 2 (the loading pill + "Coworker is ready" coachmark).
     */
    get showRevealToggle() {
        return getActiveDemo() === '1' && this.activeTab !== 'coworker' && !this.showAskTab;
    }

    /** Button label reflects the option you'd switch TO. */
    get revealToggleLabel() {
        return this._demo1Reveal === 'coachmark' ? 'Option 1' : 'Option 2';
    }

    get revealToggleTitle() {
        return this._demo1Reveal === 'coachmark'
            ? 'Switch to Option 1 (no-frills reveal)'
            : 'Switch to Option 2 (loading pill + coachmark)';
    }

    /**
     * Flip the reveal style and replay the turn-on so the change is visible
     * immediately: reset AI-on state and re-run provisioning. The header/pill
     * react to the new style on the next setting-up → ready cycle.
     */
    handleRevealToggle() {
        const next = this._demo1Reveal === 'coachmark' ? 'plain' : 'coachmark';
        this._demo1Reveal = setDemo1Reveal(next);
        // Re-run the reveal from scratch so the newly selected option plays now,
        // rather than requiring a fresh signup.
        startProvisioning();
    }

    /**
     * Demo 2 setup toggle — shown next to the back-to-menu button, but ONLY in
     * Demo 2 (the existing customers manual enablement story). Lets a presenter
     * flip between Option 1 (fullscreen + panel setup — the default) and
     * Option 2 (panel-only, Ask button hidden until AI is on).
     */
    get showSetupToggle() {
        return getActiveDemo() === '2' && this.activeTab !== 'coworker' && !this.showAskTab;
    }

    /** Button label reflects the option you'd switch TO. */
    get setupToggleLabel() {
        return this._demo2Setup === 'panel-only' ? 'Option 1' : 'Option 2';
    }

    get setupToggleTitle() {
        return this._demo2Setup === 'panel-only'
            ? 'Switch to Option 1 (full-screen + panel setup)'
            : 'Switch to Option 2 (panel-only setup, Ask button hidden until on)';
    }

    /**
     * Flip the Demo 2 setup style and restart the demo so the user can experience
     * the newly selected option from a clean slate.
     */
    handleSetupToggle() {
        const next = this._demo2Setup === 'panel-only' ? 'fullscreen' : 'panel-only';
        this._demo2Setup = setDemo2Setup(next);
        // Reset AI state so the demo restarts
        try {
            localStorage.removeItem('proto-kit-ai-enabled');
            localStorage.removeItem('proto-kit-panel-agentforce-state');
        } catch (e) {
            /* non-fatal */
        }
        // Refresh the page to apply the new setup style
        window.location.reload();
    }

    get userFirstName() { return 'Admin'; }
    get spotlightSubtitle() {
        return 'Check out these suggestions to kick off your day.';
    }
    get spotlightTiles() {
        return getRecipesForEdition(this._edition)
            .slice(0, 3)
            .map((r) => ({ ...r, iconstyle: PRIMARY_TILE_ICONSTYLES[r.recipeId] || 'educationIcon' }));
    }

    get leadsListViewOptions() {
        return [
            { label: 'My Leads', value: 'my-leads' },
            { label: 'All Open Leads', value: 'all-open-leads' },
            { label: 'New This Week', value: 'new-this-week' },
        ];
    }
    get oppsListViewOptions() {
        return [
            { label: 'My Opportunities', value: 'my-opps' },
            { label: 'All Opportunities', value: 'all-opps' },
            { label: 'Closing This Quarter', value: 'closing-quarter' },
        ];
    }
    get contactsListViewOptions() {
        return [
            { label: 'My Contacts', value: 'my-contacts' },
            { label: 'All Contacts', value: 'all-contacts' },
            { label: 'Recently Viewed', value: 'recently-viewed' },
        ];
    }
    get casesListViewOptions() {
        return [
            { label: 'All New Cases By Priority', value: 'new-by-priority' },
            { label: 'My Cases', value: 'my-cases' },
        ];
    }

    /** My Contacts table — Account / Name / Title columns per Figma
     * node 3391:25735 (Suite Theme). Name renders as accent-blue link
     * via type: 'url' → href fieldName resolves on the row. */
    get contactsTableColumns() {
        return [
            { label: 'Account', fieldName: 'company' },
            { label: 'Name', fieldName: 'name', type: 'url',
              typeAttributes: { href: { fieldName: 'href' } } },
            { label: 'Title', fieldName: 'title' },
        ];
    }

    get contactsTableRows() {
        return getAllContacts().slice(0, 6).map((c) => ({
            id: c.id,
            company: c.company,
            name: c.name,
            title: c.title,
            href: `/contacts/${c.id}`,
        }));
    }

    get asOfLabel() {
        const now = new Date();
        const hh = ((now.getHours() + 11) % 12) + 1;
        const mm = String(now.getMinutes()).padStart(2, '0');
        const mer = now.getHours() < 12 ? 'AM' : 'PM';
        return `As of Today at ${hh}:${mm} ${mer}`;
    }

    get leadsReportHref() { return linkHref('/leads'); }
    get oppsReportHref() { return linkHref('/opportunities'); }
    get contactsReportHref() { return linkHref('/contacts'); }
    get casesReportHref() { return linkHref('/cases'); }

    get recentRecords() {
        const contacts = getAllContacts().slice(0, 2);
        const accounts = getAllAccounts().slice(0, 2);
        const opps = getAllOpportunities().slice(0, 2);
        return [
            ...opps.map((o) => ({
                id: `opp-${o.id}`,
                primary: o.name,
                icon: 'standard:opportunity',
                iconVariant: 'inverse',
                href: `/opportunities/${o.id}`,
            })),
            ...accounts.map((a) => ({
                id: `acct-${a.id}`,
                primary: a.name,
                icon: 'standard:account',
                iconVariant: 'inverse',
                href: `/accounts/${a.id}`,
            })),
            ...contacts.map((c) => ({
                id: `con-${c.id}`,
                primary: c.name,
                icon: 'standard:contact',
                iconVariant: 'inverse',
                href: `/contacts/${c.id}`,
            })),
        ];
    }

    get announcementText() {
        return 'To replace a card, click its action menu and select Change Home Card. Use the filters on cards to personalize your view even more.';
    }

    get gsHeadingPrefix() { return "Let's get started, "; }
    get gsHeadingName() { return this.userFirstName; }
    get gsSubheading() {
        return "There's so much to discover! Learn and explore Salesforce in action";
    }
    get videos() { return VIDEO_LIST; }
    get guidedTours() { return GUIDED_TOURS; }

    handleShowAround() { /* eslint-disable-next-line no-console */ console.info('[home] show me around'); }
    handleTourClick(event) { /* eslint-disable-next-line no-console */ console.info('[home] tour', event.currentTarget.dataset.key); }
    handleVideoClick(event) { /* eslint-disable-next-line no-console */ console.info('[home] video', event.currentTarget.dataset.key); }
    handleListViewChange() { }
    handleReportCardNew() { }
    handleReportCardRefresh() { }
    handleReportCardMenu() { }

    get comboboxOptions() {
        return [
            { label: 'Option 1', value: 'option1' },
            { label: 'Option 2', value: 'option2' },
            { label: 'Option 3', value: 'option3' },
        ];
    }
    get radioOptions() {
        return [
            { label: 'Radio Option 1', value: 'option1' },
            { label: 'Radio Option 2', value: 'option2' },
            { label: 'Radio Option 3', value: 'option3' },
        ];
    }
    get checkboxOptions() {
        return [
            { label: 'Checkbox Option 1', value: 'checkbox1' },
            { label: 'Checkbox Option 2', value: 'checkbox2' },
            { label: 'Checkbox Option 3', value: 'checkbox3' },
        ];
    }

    handleInputChange(event) { this.inputValue = event.detail.value; }
    handleCheckboxChange(event) { this.checkboxGroupValues = event.detail.value; }
    handleRadioChange(event) { this.selectedRadioValue = event.detail.value; }
    handleComboboxChange(event) { this.selectedComboboxValue = event.detail.value; }
    handleSliderChange(event) { this.sliderValue = event.detail.value; }
    handleTextAreaChange(event) { this.textAreaValue = event.detail.value; }
    handleDateChange(event) { this.dateValue = event.detail.value; }
    handleToggleChange(event) { this.toggleValue = event.detail.checked; }

    handleButtonClick() {
        Toast.show({ label: 'Button clicked', message: 'Base button was clicked.', variant: 'info', mode: 'dismissible' });
    }
    handleSuccessButton() {
        Toast.show({ label: 'Success', message: 'Success button was clicked.', variant: 'success', mode: 'dismissible' });
    }
    handleNeutralButton() {
        Toast.show({ label: 'Neutral', message: 'Neutral button was clicked.', variant: 'info', mode: 'dismissible' });
    }
    handleBrandButton() {
        Toast.show({ label: 'Brand', message: 'Brand button was clicked.', variant: 'info', mode: 'dismissible' });
    }
    handleDestructiveButton() {
        Toast.show({ label: 'Destructive', message: 'Destructive button was clicked.', variant: 'error', mode: 'dismissible' });
    }
    handleOpenModal() {
        DemoModal.open({ size: 'medium', label: 'Demo Modal' });
    }

    // ─── Demo 1 Variants Menu ────────────────────────────────────────────

    /** Show Variants menu in Demo 1 */
    get showDemo1Variants() {
        return getActiveDemo() === '1' && this.activeTab !== 'coworker' && !this.showAskTab;
    }

    // ─── Demo 2 Variants Menu ────────────────────────────────────────────

    /** Show Variants menu in Demo 2 */
    get showDemo2Variants() {
        return getActiveDemo() === '2' && this.activeTab !== 'coworker' && !this.showAskTab;
    }

    get isVariantsMenuOpen() {
        return this._isVariantsMenuOpen;
    }

    handleVariantsToggle() {
        this._isVariantsMenuOpen = !this._isVariantsMenuOpen;
    }

    // Demo 1 Reveal Style getters
    get revealPlainClass() {
        return this._demo1Reveal === 'plain'
            ? 'proto-controls__item proto-controls__item_active'
            : 'proto-controls__item';
    }

    get revealCoachmarkClass() {
        return this._demo1Reveal === 'coachmark'
            ? 'proto-controls__item proto-controls__item_active'
            : 'proto-controls__item';
    }

    get revealDotClassPlain() {
        return this._demo1Reveal === 'plain'
            ? 'proto-controls__dot proto-controls__dot_active'
            : 'proto-controls__dot';
    }

    get revealDotClassCoachmark() {
        return this._demo1Reveal === 'coachmark'
            ? 'proto-controls__dot proto-controls__dot_active'
            : 'proto-controls__dot';
    }

    handleRevealPlain() {
        if (this._demo1Reveal === 'plain') return;
        this._isVariantsMenuOpen = false;
        // Restart Demo 1 from the beginning (signup page) to show full reveal experience
        seedDemo('zero-touch');
        // Set reveal style AFTER seedDemo (which resets it to default)
        this._demo1Reveal = setDemo1Reveal('plain');
        navigate('/signup');
    }

    handleRevealCoachmark() {
        if (this._demo1Reveal === 'coachmark') return;
        this._isVariantsMenuOpen = false;
        // Restart Demo 1 from the beginning (signup page) to show full reveal experience
        seedDemo('zero-touch');
        // Set reveal style AFTER seedDemo (which resets it to default)
        this._demo1Reveal = setDemo1Reveal('coachmark');
        navigate('/signup');
    }

    // Setup Approach getters
    get setupAskButtonClass() {
        return this._demo2Setup === 'fullscreen'
            ? 'proto-controls__item proto-controls__item_active'
            : 'proto-controls__item';
    }

    get setupPanelOnlyClass() {
        return this._demo2Setup === 'panel-only'
            ? 'proto-controls__item proto-controls__item_active'
            : 'proto-controls__item';
    }

    get setupDotClassAskButton() {
        return this._demo2Setup === 'fullscreen'
            ? 'proto-controls__dot proto-controls__dot_active'
            : 'proto-controls__dot';
    }

    get setupDotClassPanelOnly() {
        return this._demo2Setup === 'panel-only'
            ? 'proto-controls__dot proto-controls__dot_active'
            : 'proto-controls__dot';
    }

    handleSetupAskButton() {
        if (this._demo2Setup === 'fullscreen') return;
        this._demo2Setup = setDemo2Setup('fullscreen');
        try {
            localStorage.removeItem(STORAGE_KEYS.aiEnabled);
            localStorage.removeItem(STORAGE_KEYS.panelState);
        } catch (e) { /* non-fatal */ }
        window.location.reload();
    }

    handleSetupPanelOnly() {
        if (this._demo2Setup === 'panel-only') return;
        this._demo2Setup = setDemo2Setup('panel-only');
        try {
            localStorage.removeItem(STORAGE_KEYS.aiEnabled);
            localStorage.removeItem(STORAGE_KEYS.panelState);
        } catch (e) { /* non-fatal */ }
        window.location.reload();
    }

    // Persona getters
    get personaAdminClass() {
        return this._access === 'admin'
            ? 'proto-controls__item proto-controls__item_active'
            : 'proto-controls__item';
    }

    get personaEndUserClass() {
        return this._access === 'enduser'
            ? 'proto-controls__item proto-controls__item_active'
            : 'proto-controls__item';
    }

    get personaDotClassAdmin() {
        return this._access === 'admin'
            ? 'proto-controls__dot proto-controls__dot_active'
            : 'proto-controls__dot';
    }

    get personaDotClassEndUser() {
        return this._access === 'enduser'
            ? 'proto-controls__dot proto-controls__dot_active'
            : 'proto-controls__dot';
    }

    handlePersonaAdmin() {
        if (this._access === 'admin') return;
        this._access = 'admin';
        localStorage.setItem(STORAGE_KEYS.access, 'admin');
        this._isVariantsMenuOpen = false;
        window.dispatchEvent(new CustomEvent(EVENTS.accessChange, {
            detail: { mode: 'admin' },
        }));
    }

    handlePersonaEndUser() {
        if (this._access === 'enduser') return;
        this._access = 'enduser';
        localStorage.setItem(STORAGE_KEYS.access, 'enduser');
        this._isVariantsMenuOpen = false;
        window.dispatchEvent(new CustomEvent(EVENTS.accessChange, {
            detail: { mode: 'enduser' },
        }));
    }
}
