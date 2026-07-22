import { LightningElement } from 'lwc';
import Toast from 'lightning/toast';
import DemoModal from 'ui/demoModal';
import { getCurrentEdition, subscribe } from '../../../build/editionContext';
import { getRecipesForEdition } from 'data/spotlightRecipes';
import { linkHref, navigate, subscribe as subscribeRoute } from '../../../router';
import { getAllContacts } from 'data/contacts';
import { getAllAccounts } from 'data/accounts';
import { getAllOpportunities } from 'data/opportunities';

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

    get gsHeadingPrefix() { return "Welcome to "; }
    get gsHeadingName() { return "Project Aurora"; }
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

    // --- Sales app home (Connected Agents — Sales Workspace) ----------

    _selectedKpiId = 'quota';
    _signalsFilter = 'all';
    _agentSlide = 0;

    get salesUserFirstName() { return 'MaryAnn'; }

    get salesGreeting() {
        const h = new Date().getHours();
        return h < 12 ? 'Good Morning' : h < 18 ? 'Good Afternoon' : 'Good Evening';
    }
    get salesGreetingLine() {
        return `${this.salesGreeting}, ${this.salesUserFirstName}!`;
    }
    get salesAttentionLine() { return 'You have 5 actions requiring your attention.'; }

    get salesAgentCompletedCount() { return '0000'; }

    // KPI rail
    get salesKpis() {
        return [
            { id: 'quota', label: 'Quota Attainment', value: '$32k' },
            { id: 'pipeline', label: 'Pipeline Growth', value: '8%' },
            { id: 'health', label: 'Account Health', value: '15%' },
            { id: 'conversion', label: 'Lead Conversion', value: '23%' },
            { id: 'deals', label: 'Active Deals', value: '47' },
            { id: 'revenue', label: 'Monthly Revenue', value: '$156k' },
        ].map((k) => ({
            ...k,
            tileClass: this._selectedKpiId === k.id ? 'sw-kpi-tile sw-kpi-tile_selected' : 'sw-kpi-tile',
        }));
    }

    handleKpiSelect(event) {
        this._selectedKpiId = event.currentTarget.dataset.id;
    }

    get salesSelectedKpi() {
        switch (this._selectedKpiId) {
            case 'pipeline':
                return {
                    title: 'Pipeline Growth', value: '8%',
                    statusLabel: 'On Track', statusVariant: 'on',
                    progressLabel: '32% above plan', progressMeta: 'Q2 to date',
                    summary: 'Pipeline is trending above plan with strong inbound this month.',
                };
            case 'health':
                return {
                    title: 'Account Health', value: '15%',
                    statusLabel: 'At Risk', statusVariant: 'risk',
                    progressLabel: '15% of accounts flagged', progressMeta: 'rolling 30 days',
                    summary: 'Three top accounts have escalated cases in the last week.',
                };
            case 'conversion':
                return {
                    title: 'Lead Conversion', value: '23%',
                    statusLabel: 'On Track', statusVariant: 'on',
                    progressLabel: '5% above average', progressMeta: 'Last 30 days',
                    summary: 'Your lead conversion rate is performing well with 12 new opportunities created this month.',
                };
            case 'deals':
                return {
                    title: 'Active Deals', value: '47',
                    statusLabel: 'On Track', statusVariant: 'on',
                    progressLabel: '47 active opportunities', progressMeta: 'Across all stages',
                    summary: 'You have 47 active deals in your pipeline. 12 are in negotiation and expected to close this quarter.',
                };
            case 'revenue':
                return {
                    title: 'Monthly Revenue', value: '$156k',
                    statusLabel: 'On Track', statusVariant: 'on',
                    progressLabel: '12% above target', progressMeta: 'Current month',
                    summary: 'Monthly revenue is exceeding targets with strong performance across all product lines.',
                };
            case 'quota':
            default:
                return {
                    title: 'Quota Attainment', value: '$32k',
                    statusLabel: 'Off Track', statusVariant: 'off',
                    progressLabel: '75% to target', progressMeta: '15 days left',
                    summary: "You're projected to miss your quota by $2500 in Q2.",
                };
        }
    }

    // Hand-tuned line chart values for the screenshot's April → June curve
    // (solid blue actual line, dashed projection past today). Coordinates
    // match the SVG viewBox (0 0 600 160) used in the template — Goal
    // line sits near top (y=30); actual line stays low through April–May
    // and the projection rises sharply to nearly meet Goal by June.
    get salesChartActualPath() {
        return 'M 30 130 L 150 124 L 260 120 L 360 114 L 430 110';
    }
    get salesChartProjectionPath() {
        return 'M 430 110 L 510 70 L 580 45';
    }

    // Right side — AI suggestion deck
    _agentSlides = [
        {
            id: 's1',
            title: 'Boost your quota this quarter',
            body: 'We found 10 opportunities worth $2,800 from next quarter that have a high likelihood of closing. Consider moving them into this quarter to boost your quota.',
            ctaLabel: 'Update Close Dates',
        },
        {
            id: 's2',
            title: 'Reach out to dormant accounts',
            body: '6 of your top accounts have not been contacted in 30+ days. Drafting an outreach plan can re-engage them before quarter end.',
            ctaLabel: 'Plan Outreach',
        },
        {
            id: 's3',
            title: 'Close the loop on stalled deals',
            body: '4 opportunities have been in Negotiation longer than 21 days. Sending a personalized nudge can keep momentum going.',
            ctaLabel: 'Draft Nudge',
        },
    ];

    get salesAgentSlide() {
        const slide = this._agentSlides[this._agentSlide];
        return {
            ...slide,
            indexLabel: `${this._agentSlide + 1}/${this._agentSlides.length}`,
        };
    }

    handleAgentPrev() {
        const len = this._agentSlides.length;
        this._agentSlide = (this._agentSlide - 1 + len) % len;
    }
    handleAgentNext() {
        const len = this._agentSlides.length;
        this._agentSlide = (this._agentSlide + 1) % len;
    }

    // Signals for You
    _signalsAll = [
        {
            id: 'sg1', category: 'prep',
            iconName: 'standard:opportunity', iconBg: '#ff5d2d',
            subject: 'Update Next Steps for Acme Deal',
            verb: 'Verb', time: 'Time',
            entityLabel: 'Acme Deal', entityHref: '#',
            countLabel: '+00',
            actionLabel: 'Update', actionIcon: 'utility:einstein',
        },
        {
            id: 'sg2', category: 'hunt',
            iconName: 'standard:contact', iconBg: '#0d9ddc',
            subject: 'Your cold contact/lead has responded',
            verb: 'Verb', time: 'Time',
            entityLabel: 'Simon Fraser', entityHref: '#',
            countLabel: '+00',
            actionLabel: 'Send Response Email', actionIcon: 'utility:einstein',
        },
        {
            id: 'sg3', category: 'pipe',
            iconName: 'standard:case', iconBg: '#e3507b',
            subject: 'Omega Systems Account Plan has an escalated case',
            verb: 'Verb', time: 'Time',
            entityLabel: '[Case Number]', entityHref: '#',
            countLabel: '+00',
            actionLabel: 'Create Case Comment', actionIcon: 'utility:einstein',
        },
        {
            id: 'sg4', category: 'pipe',
            iconName: 'standard:lead', iconBg: '#5867e8',
            subject: 'New lead assigned from Marketing',
            verb: 'Verb', time: 'Time',
            entityLabel: 'Yusuf Patel', entityHref: '#',
            countLabel: '+00',
            actionLabel: 'Qualify Lead', actionIcon: 'utility:einstein',
        },
        {
            id: 'sg5', category: 'prep',
            iconName: 'standard:event', iconBg: '#2e844a',
            subject: 'Q2 business review prep due today',
            verb: 'Verb', time: 'Time',
            entityLabel: 'Lewis Mansell', entityHref: '#',
            countLabel: '+00',
            actionLabel: 'Open Brief', actionIcon: 'utility:einstein',
        },
    ];

    get salesSignalFilters() {
        // Labels match the Figma source ("Perpare" is the spelling in the design).
        const filters = [
            { id: 'all', label: 'All' },
            { id: 'prep', label: 'Perpare' },
            { id: 'hunt', label: 'Prospect' },
            { id: 'pipe', label: 'Pipe' },
        ];
        return filters.map((f) => ({
            ...f,
            buttonClass: this._signalsFilter === f.id ? 'sw-signal-pill sw-signal-pill_selected' : 'sw-signal-pill',
        }));
    }

    handleSignalFilter(event) {
        this._signalsFilter = event.currentTarget.dataset.id;
    }
    handleSignalsRefresh() { /* prototype */ }

    get salesSignals() {
        const list = this._signalsFilter === 'all'
            ? this._signalsAll
            : this._signalsAll.filter((s) => s.category === this._signalsFilter);
        return list.map((s) => ({ ...s, iconBgStyle: `background-color: ${s.iconBg}` }));
    }
}
