import { LightningElement, track } from 'lwc';
import { navigate } from '../../../router';

const CONNECTORS = [
    {
        id: 'salesforce',
        label: 'Salesforce',
        icon: 'standard:salesforce_cms',
        variant: 'salesforce',
    },
    {
        id: 'dynamics',
        label: 'Microsoft Dynamics 365 Business Central',
        icon: 'standard:generic_loading',
        variant: 'dynamics',
    },
    {
        id: 'hubspot',
        label: 'HubSpot',
        icon: 'standard:orders',
        variant: 'hubspot',
    },
    {
        id: 'pipedrive',
        label: 'Pipedrive',
        icon: 'standard:pricebook',
        variant: 'pipedrive',
    },
    {
        id: 'freshsales',
        label: 'Freshsales',
        icon: 'standard:lead',
        variant: 'freshsales',
    },
    {
        id: 'view-all',
        label: 'View All Connectors',
        icon: 'utility:apps',
        variant: 'view-all',
    },
];

const CONNECTIONS = [
    {
        id: 'admin-connection',
        name: 'AdminConnection',
        connector: 'Salesforce',
        createdBy: 'OrgFarm EPIC',
        createdDate: '4/10/2026, 16:44:47',
    },
    {
        id: 'integration-connection',
        name: 'IntegrationConnection',
        connector: 'Salesforce',
        createdBy: 'OrgFarm EPIC',
        createdDate: '4/10/2026, 19:17:17',
    },
    {
        id: 'sid-connection',
        name: 'Sid Connection',
        connector: 'Salesforce',
        createdBy: 'OrgFarm EPIC',
        createdDate: '4/14/2026, 15:31:45',
    },
    {
        id: 'partner-org-two',
        name: 'Partner Org Two Connection',
        connector: 'Salesforce',
        createdBy: 'OrgFarm EPIC',
        createdDate: '6/8/2026, 21:06:56',
    },
];

export default class PartnerConnectIntegrations extends LightningElement {
    @track selectedConnectorId;

    get connectors() {
        return CONNECTORS.map((c) => ({
            ...c,
            tileClass:
                c.id === this.selectedConnectorId
                    ? 'pci-tile pci-tile_selected'
                    : 'pci-tile',
        }));
    }

    get connections() {
        return CONNECTIONS;
    }

    get itemCountLabel() {
        return `${CONNECTIONS.length} items`;
    }

    handleConnectorClick(event) {
        const id = event.currentTarget.dataset.connectorId;
        this.selectedConnectorId = id;
    }

    handleNewConnection() {
        this.selectedConnectorId = null;
    }

    handleConnectionClick(event) {
        event.preventDefault();
    }

    handleAgentforceStart() {}

    handleBack() {
        navigate('/partner-connect');
    }
}
