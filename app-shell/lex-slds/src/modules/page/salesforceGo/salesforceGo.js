import { LightningElement } from 'lwc';
import { getProfile } from 'data/profile';

const TOP_ITEMS = [
    { id: 'setup-home', label: 'Setup Home' },
    { id: 'salesforce-go', label: 'Salesforce Go' },
    { id: 'service-cloud-reports', label: 'Service Cloud Reports' },
    { id: 'release-updates', label: 'Release Updates' },
    { id: 'lightning-usage', label: 'Lightning Usage' },
    { id: 'agentexchange-offers', label: 'AgentExchange Offers' },
    { id: 'sales-cloud-everywhere', label: 'Sales Cloud Everywhere' },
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

    get welcomeLine() {
        return `Welcome ${this._profile.firstName}!`;
    }

    get profileEdition() {
        return this._profile.edition;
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
