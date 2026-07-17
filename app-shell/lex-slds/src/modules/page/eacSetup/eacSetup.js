import { LightningElement } from 'lwc';

const LEFT_NAV = [
    { id: 'setup-home', label: 'Setup Home' },
    { id: 'sf-foundations', label: 'Salesforce Foundations' },
    { id: 'sf-go', label: 'Salesforce Go' },
    { id: 'service-cloud-reports', label: 'Service Cloud Reports' },
    { id: 'hyperforce-assistant', label: 'Hyperforce Assistant' },
    { id: 'release-updates', label: 'Release Updates' },
    { id: 'sf-mobile-app', label: 'Salesforce Mobile App' },
    { id: 'lightning-usage', label: 'Lightning Usage' },
    { id: 'agentexchange-offers', label: 'AgentExchange Offers' },
    { id: 'manage-subscription', label: 'Manage Subscription' },
    { id: 'sales-cloud-everywhere', label: 'Sales Cloud Everywhere' },
    { id: 'digital-wallet', label: 'Digital Wallet' },
    { id: 'sec-administration', label: 'ADMINISTRATION', section: true },
    { id: 'users', label: 'Users', chevron: true },
    { id: 'data', label: 'Data', chevron: true },
    { id: 'email', label: 'Email', chevron: true },
    { id: 'sec-platform-tools', label: 'PLATFORM TOOLS', section: true },
    { id: 'apps', label: 'Apps', chevron: true },
    { id: 'feature-settings', label: 'Feature Settings', chevron: true },
];

const TABS = [
    { id: 'summary', label: 'Summary' },
    { id: 'configurations', label: 'Configurations' },
    { id: 'settings', label: 'Settings' },
    { id: 'excluded-addresses', label: 'Excluded Addresses' },
];

const CONFIGS = [
    {
        id: 'test-pc-config',
        name: 'test pc',
        description: 'No Description',
        active: true,
        configurationId: '063fi80000009w9AAA',
    },
];

export default class EacSetup extends LightningElement {
    activeTab = 'configurations';

    get navItems() {
        return LEFT_NAV.map((item) => {
            let cssClass = 'eac-rail__item';
            if (item.section) cssClass = 'eac-rail__section';
            return { ...item, cssClass };
        });
    }

    get tabs() {
        return TABS.map((t) => ({
            ...t,
            cssClass: 'eac-tab' + (t.id === this.activeTab ? ' eac-tab_active' : ''),
        }));
    }

    get configs() {
        return CONFIGS;
    }

    handleTabClick(event) {
        const tabId = event.currentTarget?.dataset?.tabId;
        if (tabId) this.activeTab = tabId;
    }

    handleAstroError(event) {
        const img = event.target;
        if (img && img.style) img.style.display = 'none';
    }
}
