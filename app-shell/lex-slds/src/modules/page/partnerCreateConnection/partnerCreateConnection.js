import { LightningElement } from 'lwc';
import SalesforceConnectionModal from 'ui/salesforceConnectionModal';
import HubspotConnectionModal from 'ui/hubspotConnectionModal';
import FreshsalesConnectionModal from 'ui/freshsalesConnectionModal';
import BrowseConnectorsModal from 'ui/browseConnectorsModal';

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
    { id: 'salesforce', name: 'Salesforce', kind: 'cloud', tone: 'cloud' },
    { id: 'hubspot', name: 'HubSpot', kind: 'image', src: '/images/hubspot.png', tone: 'hubspot' },
    { id: 'freshsales', name: 'Freshsales', kind: 'image', src: '/images/freshsales.png', tone: 'freshsales' },
    { id: 'qbo-graphql', name: 'QuickBooks Online GraphQL', kind: 'plug', tone: 'qboGraphql' },
    { id: 'jira', name: 'Jira OAuth', kind: 'diamond', tone: 'jira' },
    { id: 'asana', name: 'Asana', kind: 'dots', tone: 'asana' },
    { id: 'zendesk', name: 'Zendesk', kind: 'wordmark', tone: 'zendesk' },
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
];

export default class PartnerCreateConnection extends LightningElement {
    activeTab = 'integrations';

    get tabs() {
        return TABS.map((t) => ({
            ...t,
            cssClass:
                'pcc-tab' + (t.id === this.activeTab ? ' pcc-tab_active' : ''),
        }));
    }

    get connectors() {
        return CONNECTORS.map((c) => ({
            ...c,
            iconClass: `pcc-tile__icon pcc-tile__icon_${c.tone}`,
            isCloud: c.kind === 'cloud',
            isImage: c.kind === 'image',
            isLetter: c.kind === 'letter',
            isPlug: c.kind === 'plug',
            isDiamond: c.kind === 'diamond',
            isDots: c.kind === 'dots',
            isWordmark: c.kind === 'wordmark',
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

    handleNewConnectionClick() {
        BrowseConnectorsModal.open({
            size: 'medium',
            label: 'Browse Connectors',
        });
    }

    handleTileClick(event) {
        const tileId = event.currentTarget?.dataset?.tileId;
        if (tileId === 'salesforce') {
            SalesforceConnectionModal.open({
                size: 'medium',
                label: 'Salesforce',
            });
        } else if (tileId === 'hubspot') {
            HubspotConnectionModal.open({
                size: 'medium',
                label: 'HubSpot',
            });
        } else if (tileId === 'freshsales') {
            FreshsalesConnectionModal.open({
                size: 'medium',
                label: 'Freshsales',
            });
        }
    }
}
