import { LightningElement } from 'lwc';
import { getProfile } from 'data/profile';
import { getCloudOptions } from 'data/clouds';

const TOP_ITEMS = [
    { id: 'setup-home', label: 'Setup Home' },
    { id: 'salesforce-go', label: 'Salesforce Go' },
    { id: 'service-cloud-reports', label: 'Service Cloud Reports' },
    { id: 'release-updates', label: 'Release Updates' },
    { id: 'lightning-usage', label: 'Lightning Usage' },
    { id: 'agentexchange-offers', label: 'AgentExchange Offers' },
    { id: 'sales-cloud-everywhere', label: 'Sales Cloud Everywhere' },
];

const HERO_TABS = [
    { id: 'home', label: 'Home' },
    { id: 'initial-setup', label: 'Initial Setup' },
    { id: 'feature-sets', label: 'Feature Sets' },
    { id: 'features', label: 'Features' },
    { id: 'my-clouds', label: 'My Clouds' },
];

const SAMPLE_DESCRIPTION =
    'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aliquam non maximus libero, ac egestas mi.';

const SAMPLE_CARDS = [
    {
        id: 'in-progress',
        state: 'in-progress',
        cloud: 'sales',
        title: 'Pipeline Inspection',
        description: SAMPLE_DESCRIPTION,
    },
    {
        id: 'complete',
        state: 'complete',
        cloud: 'service',
        title: 'Case Assignment',
        description: SAMPLE_DESCRIPTION,
    },
    {
        id: 'not-started',
        state: 'not-started',
        cloud: 'marketing',
        title: 'Journey Builder',
        description: SAMPLE_DESCRIPTION,
    },
    {
        id: 'view-only',
        state: 'view-only',
        cloud: 'commerce',
        title: 'Storefront Insights',
        description: SAMPLE_DESCRIPTION,
    },
    {
        id: 'upsell',
        state: 'upsell',
        cloud: 'revenue',
        title: 'Revenue Intelligence',
        description: SAMPLE_DESCRIPTION,
    },
    {
        id: 'monitor',
        state: 'monitor',
        cloud: 'data',
        title: 'License Usage',
        progressItems: [
            { label: 'Assigned 300', value: 300, total: 600 },
            { label: 'Active 300', value: 300, total: 600 },
        ],
    },
    {
        id: 'suggested',
        state: 'suggested',
        cloud: 'sales',
        title: 'Einstein Activity Capture',
        description: SAMPLE_DESCRIPTION,
    },
    {
        id: 'buttons',
        state: 'complete',
        cloud: 'field-service',
        title: 'Territory Management',
        description: SAMPLE_DESCRIPTION,
        secondaryButtons: [
            { id: 'tour', label: 'Take a Tour', icon: 'utility:tour' },
            { id: 'configure', label: 'Manage Configuration' },
        ],
    },
];

const SECTIONS = [
    {
        id: 'administration',
        label: 'Administration',
        items: [
            { id: 'users', label: 'Users' },
            { id: 'data', label: 'Data' },
            { id: 'email', label: 'Email' },
        ],
    },
    {
        id: 'platform-tools',
        label: 'Platform Tools',
        items: [
            { id: 'apps', label: 'Apps' },
            { id: 'feature-settings', label: 'Feature Settings' },
            { id: 'heroku', label: 'Heroku' },
            { id: 'mulesoft', label: 'MuleSoft' },
            { id: 'einstein', label: 'Einstein' },
            { id: 'agentforce-coworker', label: 'Agentforce Coworker' },
            { id: 'objects-and-fields', label: 'Objects and Fields' },
            { id: 'events', label: 'Events' },
            { id: 'process-automation', label: 'Process Automation' },
            { id: 'user-interface', label: 'User Interface' },
            { id: 'custom-code', label: 'Custom Code' },
        ],
    },
];

export default class SalesforceGo extends LightningElement {
    _selectedId = 'salesforce-go';
    _expanded = new Set();
    _query = '';
    _profile = getProfile();
    _selectedTab = 'home';
    _toolbarQuery = '';
    _selectedCloud = '';

    get welcomeLine() {
        return `Welcome ${this._profile.firstName}!`;
    }

    get profileEdition() {
        return this._profile.edition;
    }

    get heroTabs() {
        return HERO_TABS.map((tab) => {
            const isSelected = this._selectedTab === tab.id;
            return {
                ...tab,
                buttonClass: isSelected
                    ? 'sfg-tabs__button sfg-tabs__button_selected'
                    : 'sfg-tabs__button',
                ariaSelected: String(isSelected),
                tabIndex: isSelected ? 0 : -1,
            };
        });
    }

    handleTabClick(event) {
        event.preventDefault();
        this._selectedTab = event.currentTarget.dataset.id;
    }

    get cloudOptions() {
        return getCloudOptions();
    }

    get featureCards() {
        return SAMPLE_CARDS;
    }

    handleFeatureCta(event) {
        const { state, title } = event.detail || {};
        // eslint-disable-next-line no-console
        console.log('[SalesforceGo] Feature CTA clicked:', title, `(${state})`);
    }

    handleFeatureAction(event) {
        const { state, title, buttonId } = event.detail || {};
        // eslint-disable-next-line no-console
        console.log(
            '[SalesforceGo] Secondary action clicked:',
            title,
            `(${state})`,
            `→ ${buttonId}`,
        );
    }

    handleToolbarSearchChange(event) {
        this._toolbarQuery = event.target.value || '';
    }

    handleCloudChange(event) {
        this._selectedCloud = event.detail.value;
    }

    get topItems() {
        return TOP_ITEMS.map((it) => ({
            ...it,
            itemClass: this._selectedId === it.id
                ? 'sfg-nav__item sfg-nav__item_selected'
                : 'sfg-nav__item',
            ariaCurrent: this._selectedId === it.id ? 'page' : null,
        }));
    }

    get sections() {
        return SECTIONS.map((sec) => {
            const isExpanded = this._expanded.has(sec.id);
            return {
                ...sec,
                isExpanded,
                toggleClass: isExpanded
                    ? 'sfg-nav__section-toggle sfg-nav__section-toggle_open'
                    : 'sfg-nav__section-toggle',
                items: sec.items.map((it) => ({
                    ...it,
                    itemClass: this._selectedId === it.id
                        ? 'sfg-nav__item sfg-nav__item_selected'
                        : 'sfg-nav__item',
                    ariaCurrent: this._selectedId === it.id ? 'page' : null,
                })),
            };
        });
    }

    handleQueryChange(event) {
        this._query = event.target.value || '';
    }

    handleItemClick(event) {
        event.preventDefault();
        this._selectedId = event.currentTarget.dataset.id;
    }

    handleSectionToggle(event) {
        event.preventDefault();
        const id = event.currentTarget.dataset.id;
        const next = new Set(this._expanded);
        if (next.has(id)) {
            next.delete(id);
        } else {
            next.add(id);
        }
        this._expanded = next;
    }
}
