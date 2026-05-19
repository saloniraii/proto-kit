import { LightningElement } from 'lwc';
import Toast from 'lightning/toast';
import DemoModal from 'ui/demoModal';
import { getCurrentEdition, subscribe } from '../../../build/editionContext';
import { getRecipesForEdition } from 'data/spotlightRecipes';
import { linkHref, navigate } from '../../../router';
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
    activeTab = 'home';

    connectedCallback() {
        this._unsub = subscribe((edition) => { this._edition = edition; });
    }
    disconnectedCallback() { this._unsub?.(); }

    get isSuiteEdition() { return this._edition !== 'full'; }
    get isGalleryEdition() { return !this.isSuiteEdition; }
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

    /** My Contacts data-table — shape mirrors production Yukon home tile.
     * Single mock row of the current user; production fills with live LDS. */
    get contactsTableColumns() {
        return [
            { label: 'First Name', fieldName: 'firstName', type: 'url',
              typeAttributes: { label: { fieldName: 'firstName' } } },
            { label: 'Last Name', fieldName: 'lastName', type: 'url',
              typeAttributes: { label: { fieldName: 'lastName' } } },
            { label: 'Email', fieldName: 'email', type: 'email' },
        ];
    }

    get contactsTableRows() {
        const c = getAllContacts()[0];
        if (!c) return [];
        return [{
            id: c.id,
            firstName: (c.name || '').split(' ')[0] || c.name,
            lastName: (c.name || '').split(' ').slice(1).join(' ') || '',
            email: c.email || `${(c.name || 'user').toLowerCase().replace(/\s+/g, '.')}@salesforce.com`,
        }];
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
}
