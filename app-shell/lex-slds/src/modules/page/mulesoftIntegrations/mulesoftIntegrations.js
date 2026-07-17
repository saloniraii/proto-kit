import { LightningElement } from 'lwc';

const TABS = [
    { id: 'home', label: 'Home' },
    { id: 'flows', label: 'Flows', hasCaret: true },
    { id: 'orchestrations', label: 'Orchestrations', hasCaret: true },
    { id: 'integrations', label: 'Integrations' },
    { id: 'monitor', label: 'Monitor' },
    { id: 'engagement-signals', label: 'Engagement Signals', hasCaret: true },
    { id: 'action-hub', label: 'Action Hub' },
    { id: 'flow-logs', label: 'Flow Logs' },
    { id: 'global-flow-resources', label: 'Global Flow Resources' },
    { id: 'test-lead', label: 'Test | Lead' },
];

const CONNECTORS = [
    { id: 'jira', name: 'Jira OAuth', letter: 'J', tone: 'blue' },
    { id: 'asana', name: 'Asana', letter: 'A', tone: 'red' },
    { id: 'zendesk', name: 'Zendesk', letter: 'Z', tone: 'charcoal' },
    { id: 'hubspot', name: 'HubSpot', letter: 'H', tone: 'orange' },
    { id: 'marketo', name: 'Adobe Marketo Engage', letter: 'M', tone: 'purple' },
    { id: 'openai', name: 'OpenAI', letter: 'O', tone: 'green' },
    { id: 'view-all', name: 'View All Connectors', letter: '', tone: 'muted' },
];

const CONNECTIONS = [
    { id: '1', name: 'AdminConnection', connector: 'Salesforce', createdBy: 'OrgFarm EPIC', createdDate: '4/10/2026, 16:44:47' },
    { id: '2', name: 'IntegrationConnection', connector: 'Salesforce', createdBy: 'OrgFarm EPIC', createdDate: '4/10/2026, 19:17:17' },
    { id: '3', name: 'Sid Connection', connector: 'Salesforce', createdBy: 'OrgFarm EPIC', createdDate: '4/14/2026, 15:31:45' },
    { id: '4', name: 'Partner Org Two Connection', connector: 'Salesforce', createdBy: 'OrgFarm EPIC', createdDate: '6/8/2026, 21:06:56' },
    { id: '5', name: 'test', connector: 'Salesforce', createdBy: 'OrgFarm EPIC', createdDate: '7/1/2026, 23:26:22' },
    { id: '6', name: 'PC july', connector: 'Salesforce', createdBy: 'OrgFarm EPIC', createdDate: '7/8/2026, 09:45:29' },
    { id: '7', name: 'Test PC', connector: 'Salesforce', createdBy: 'OrgFarm EPIC', createdDate: '7/8/2026, 11:56:52' },
    { id: '8', name: 'Partner Connect', connector: 'Salesforce', createdBy: 'OrgFarm EPIC', createdDate: '7/10/2026, 09:15:03' },
    { id: '9', name: 'CRM Bridge', connector: 'Salesforce', createdBy: 'OrgFarm EPIC', createdDate: '7/11/2026, 14:22:41' },
    { id: '10', name: 'Marketing Hub', connector: 'Salesforce', createdBy: 'OrgFarm EPIC', createdDate: '7/12/2026, 08:37:19' },
    { id: '11', name: 'Ops Automation', connector: 'Salesforce', createdBy: 'OrgFarm EPIC', createdDate: '7/12/2026, 17:04:58' },
];

export default class MulesoftIntegrations extends LightningElement {
    activeTab = 'integrations';

    get tabs() {
        return TABS.map((t) => ({
            ...t,
            cssClass:
                'ms-tab' + (t.id === this.activeTab ? ' ms-tab_active' : ''),
        }));
    }

    get connectors() {
        return CONNECTORS.map((c) => ({
            ...c,
            iconClass: `ms-tile__icon ms-tile__icon_${c.tone}`,
            isViewAll: c.id === 'view-all',
        }));
    }

    get connections() {
        return CONNECTIONS;
    }

    get itemCount() {
        return `${CONNECTIONS.length} items`;
    }

    handleTabClick(event) {
        const tabId = event.currentTarget?.dataset?.tabId;
        if (tabId) this.activeTab = tabId;
    }
}
