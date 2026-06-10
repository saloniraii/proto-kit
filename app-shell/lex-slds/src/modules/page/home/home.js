import { LightningElement } from 'lwc';
import Toast from 'lightning/toast';
import DemoModal from 'ui/demoModal';
import { getCurrentEdition, subscribe } from '../../../build/editionContext';
import { getRecipesForEdition } from 'data/spotlightRecipes';
import { linkHref, navigate, subscribe as subscribeRoute } from '../../../router';
import { getAllContacts } from 'data/contacts';
import { getAllAccounts } from 'data/accounts';
import { getAllOpportunities } from 'data/opportunities';
import { getAllLeads } from 'data/leads';

/**
 * Home page — edition-aware. For Suite editions (Starter / Pro Suite /
 * Freemium), renders the production Easy Home pattern: sub-tab strip
 * (Home / Getting Started), wide light-blue spotlight card, 6-card grid.
 * Getting Started tab is a purple-emphasis hero + Video Overview + Product
 * Guided Tours two-up. For Standard/Console (edition=full), renders the
 * original LBC gallery.
 */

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
    _unsubRoute;
    _activeAppId = '';
    activeTab = 'home';

    connectedCallback() {
        this._unsub = subscribe((edition) => { this._edition = edition; });
        this._unsubRoute = subscribeRoute((route) => {
            this._activeAppId = route?.app || '';
        });
    }
    disconnectedCallback() {
        this._unsub?.();
        this._unsubRoute?.();
    }

    get isSalesApp() { return this._activeAppId === 'sales'; }
    get isSuiteEdition() { return this._edition !== 'full' && !this.isSalesApp; }
    get isGalleryEdition() { return !this.isSuiteEdition && !this.isSalesApp; }
    get isFreemium() { return this._edition === 'freemium'; }

    get tabs() {
        return [
            { name: 'home', label: 'Home' },
            { name: 'getting-started', label: 'Getting Started' },
        ];
    }
    get showHomeTab() { return this.activeTab === 'home'; }
    get showGettingStartedTab() { return this.activeTab === 'getting-started'; }

    handleTabChange(event) { this.activeTab = event.detail.name; }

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

    // --- Sales app home -------------------------------------------------

    get salesGreeting() {
        const h = new Date().getHours();
        return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
    }
    get salesGreetingLine() {
        return `${this.salesGreeting}, ${this.userFirstName}. Let's get selling!`;
    }

    /** Build a conic-gradient string from segment ratios + colors. */
    _donut(segments) {
        const total = segments.reduce((s, x) => s + x.value, 0) || 1;
        let acc = 0;
        const stops = segments.map((s) => {
            const start = (acc / total) * 360;
            acc += s.value;
            const end = (acc / total) * 360;
            return `${s.color} ${start}deg ${end}deg`;
        });
        return `conic-gradient(${stops.join(', ')})`;
    }

    get _salesKpiCards() {
        // Stylized counts off the mock data; donut breakdown is illustrative.
        const oppCount = getAllOpportunities().length;
        const acctCount = getAllAccounts().length;
        const contactCount = getAllContacts().length;
        const leadCount = getAllLeads().length;

        return [
            {
                key: 'close-deals',
                title: 'Close Deals',
                subtitle: 'Opportunities owned by me and closing this quarter',
                centerValue: '$0',
                centerLabel: 'Total Pipeline',
                donutStyle: `background: ${this._donut([
                    { value: 1, color: '#e5e5e5' },
                ])}`,
                isEmpty: true,
                chips: [
                    { key: 'open', label: '$0 Open', dotStyle: 'background-color: #2e844a' },
                    { key: 'won', label: '$0 Won', dotStyle: 'background-color: #0176d3' },
                    { key: 'lost', label: '$0 Lost', dotStyle: 'background-color: #ea001e' },
                ],
                ctaLabel: 'View Opportunities',
                ctaHref: linkHref('/opportunities'),
            },
            {
                key: 'plan-accounts',
                title: 'Plan My Accounts',
                subtitle: 'Accounts owned by me',
                centerValue: String(acctCount),
                centerLabel: 'Accounts',
                donutStyle: `background: ${this._donut([
                    { value: 4, color: '#2e844a' },
                    { value: 10, color: '#0176d3' },
                    { value: 10, color: '#ea001e' },
                ])}`,
                chips: [
                    { key: 'upcoming', label: '4 Upcoming Activity', dotStyle: 'background-color: #2e844a' },
                    { key: 'past', label: '10 Past Activity', dotStyle: 'background-color: #0176d3' },
                    { key: 'none', label: '10 No Activity', dotStyle: 'background-color: #ea001e' },
                ],
                ctaLabel: 'View Accounts',
                ctaHref: linkHref('/accounts'),
            },
            {
                key: 'grow-relationships',
                title: 'Grow Relationships',
                subtitle: 'Contacts owned by me and created in the last 90 days',
                centerValue: String(contactCount),
                centerLabel: 'Contacts',
                donutStyle: `background: ${this._donut([
                    { value: 2, color: '#2e844a' },
                    { value: 2, color: '#0176d3' },
                    { value: 11, color: '#ea001e' },
                ])}`,
                chips: [
                    { key: 'upcoming', label: '2 Upcoming Activity', dotStyle: 'background-color: #2e844a' },
                    { key: 'past', label: '2 Past Activity', dotStyle: 'background-color: #0176d3' },
                    { key: 'none', label: '11 No Activity', dotStyle: 'background-color: #ea001e' },
                ],
                ctaLabel: 'View Contacts',
                ctaHref: linkHref('/contacts'),
            },
            {
                key: 'build-pipeline',
                title: 'Build Pipeline',
                subtitle: 'Leads owned by me and created in the last 30 days',
                centerValue: String(leadCount),
                centerLabel: 'Leads',
                donutStyle: `background: ${this._donut([
                    { value: 0, color: '#2e844a' },
                    { value: 0, color: '#0176d3' },
                    { value: 8, color: '#ea001e' },
                ])}`,
                chips: [
                    { key: 'upcoming', label: '0 Upcoming Activity', dotStyle: 'background-color: #2e844a' },
                    { key: 'past', label: '0 Past Activity', dotStyle: 'background-color: #0176d3' },
                    { key: 'none', label: '8 No Activity', dotStyle: 'background-color: #ea001e' },
                ],
                ctaLabel: 'View Leads',
                ctaHref: linkHref('/leads'),
            },
        ];
    }

    get salesKpiCards() { return this._salesKpiCards; }

    get salesTodaysTasks() {
        const accounts = getAllAccounts();
        const contacts = getAllContacts();
        const acct = (i) => accounts[i % accounts.length];
        const con = (i) => contacts[i % contacts.length];
        return [
            { id: 'st1', subject: 'TaskbkjqFKTJMgVEeRGeXSiA', contactName: con(0).name, contactHref: linkHref(`/contacts/${con(0).id}`), accountName: acct(0).name, accountHref: linkHref(`/accounts/${acct(0).id}`), when: 'Today' },
            { id: 'st2', subject: 'TasktctxUdpSSiLBMGxElGcG', contactName: con(1).name, contactHref: linkHref(`/contacts/${con(1).id}`), accountName: acct(1).name, accountHref: linkHref(`/accounts/${acct(1).id}`), when: 'Today' },
            { id: 'st3', subject: 'TaskkMJIjQWmOuROskpvAHwt', contactName: con(2).name, contactHref: linkHref(`/contacts/${con(2).id}`), accountName: acct(2).name, accountHref: linkHref(`/accounts/${acct(2).id}`), when: 'Today' },
            { id: 'st4', subject: 'TasklmUnzsjboXfxKOsohFZm', contactName: con(3).name, contactHref: linkHref(`/contacts/${con(3).id}`), accountName: acct(3).name, accountHref: linkHref(`/accounts/${acct(3).id}`), when: 'Today' },
            { id: 'st5', subject: 'TaskPIeCYytQACmYsfslJVoO', contactName: con(4).name, contactHref: linkHref(`/contacts/${con(4).id}`), accountName: acct(4).name, accountHref: linkHref(`/accounts/${acct(4).id}`), when: 'Today' },
        ];
    }

    get salesRecentRecords() {
        return [
            { id: 'rr1', primary: 'OrgFarm EPIC', icon: 'standard:account', href: linkHref('/accounts/a1') },
        ];
    }
}
